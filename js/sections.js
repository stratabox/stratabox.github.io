/* Header navigation, four-backend explorer, and 256 KiB paging simulator. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  function initHeaderAndDrawer() {
    const header = document.getElementById("site-header");
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");

    function updateHeaderScroll() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 16);
    }

    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    if (!menuBtn || !drawer) return;

    function setDrawerOpen(open, restoreFocus) {
      drawer.hidden = !open;
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.classList.toggle("is-open", open);
      if (header) {
        header.classList.toggle("is-drawer-open", open);
      }
      if (!open && restoreFocus) {
        menuBtn.focus();
      }
    }

    menuBtn.addEventListener("click", function () {
      const isOpen = !drawer.hidden;
      setDrawerOpen(!isOpen, false);
    });

    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setDrawerOpen(false, false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !drawer.hidden) {
        event.preventDefault();
        setDrawerOpen(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (!drawer.hidden && header && !header.contains(event.target)) {
        setDrawerOpen(false, false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && !drawer.hidden) {
        setDrawerOpen(false, false);
      }
    });
  }

  function renderBackendMatrix() {
    const data = App.getData();
    const table = document.getElementById("backend-table");
    const matrix = data && data.backendMatrix;
    if (!table || !matrix) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const headers = matrix.headers[state.lang] || matrix.headers.en || [];
    const rows = matrix.rows || [];

    const theadHtml =
      "<thead><tr>" +
      headers
        .map(function (h) {
          return '<th scope="col">' + escapeHtml(h) + "</th>";
        })
        .join("") +
      "</tr></thead>";

    const tbodyHtml =
      "<tbody>" +
      rows
        .map(function (row) {
          const cells = row[state.lang] || row.en || [];
          const activeClass = row.id === state.backend ? ' class="is-highlight"' : "";
          return (
            "<tr" +
            activeClass +
            ">" +
            cells
              .map(function (cell) {
                return "<td>" + escapeHtml(cell) + "</td>";
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody>";

    table.innerHTML = theadHtml + tbodyHtml;
  }

  function renderBackendExplorer() {
    const data = App.getData();
    const backends = data && data.backends;
    if (!backends) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const activeId = backends[state.backend] ? state.backend : "fncall";
    state.backend = activeId;
    const entry = backends[activeId];
    const copy = entry[state.lang] || entry.en;
    const ui = App.getUi();
    const snippet = App.getActiveBackendSnippet(entry);
    const sdkMeta = App.getSdkMeta(state.sdkLang);

    const tabs = document.getElementById("backend-tabs");
    if (tabs) {
      tabs.querySelectorAll("button[data-backend]").forEach(function (btn) {
        const id = btn.getAttribute("data-backend");
        const active = id === activeId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        if (backends[id]) {
          const btnCopy = backends[id][state.lang] || backends[id].en;
          btn.textContent = btnCopy.tab;
        }
      });
    }

    App.syncSdkTabs(document.getElementById("backend-sdk-tabs"));

    const explorer = document.getElementById("backend-explorer");
    if (explorer) {
      explorer.setAttribute("data-active-backend", activeId);
    }

    const diagramEl = document.getElementById("backend-diagram");
    if (diagramEl) {
      state.compactDiagram = App.isCompactDiagram();
      diagramEl.innerHTML = App.buildBackendDiagramSvg(
        activeId,
        entry,
        copy,
        ui,
        state.compactDiagram
      );
    }

    const specsEl = document.getElementById("backend-specs");
    if (specsEl) {
      const rows = [
        [ui.boundary || "Isolation boundary", copy.boundary],
        [ui.storage || "Storage", copy.storage],
        [ui.control || "Control channel", copy.control],
        [ui.latency || "Startup latency", copy.latency],
        [ui.reclaim || "Memory reclamation", copy.reclaim],
        [ui.workloads || "Target workloads", copy.workloads],
      ];
      specsEl.innerHTML = rows
        .map(function (pair) {
          return (
            '<div class="spec-row">' +
            "<dt>" +
            escapeHtml(pair[0]) +
            "</dt>" +
            "<dd>" +
            escapeHtml(pair[1]) +
            "</dd>" +
            "</div>"
          );
        })
        .join("");
    }

    const codeTitle = document.getElementById("backend-code-title");
    if (codeTitle) {
      codeTitle.textContent = snippet.filename || activeId + ".py";
    }

    const installEl = document.getElementById("backend-sdk-install");
    if (installEl && sdkMeta) {
      installEl.textContent = sdkMeta.installCmd || "";
    }

    const codeEl = document.getElementById("backend-code");
    if (codeEl) {
      codeEl.innerHTML = App.highlightCode(snippet.code, snippet.lang);
    }

    renderBackendMatrix();
  }

  function initBackendExplorer() {
    const tabs = document.getElementById("backend-tabs");
    const sdkTabs = document.getElementById("backend-sdk-tabs");
    const copyBtn = document.getElementById("backend-copy-btn");

    function selectBackend(id) {
      const data = App.getData();
      if (!id || !data || !data.backends || !data.backends[id]) return;
      App.state.backend = id;
      renderBackendExplorer();
    }

    if (tabs) {
      tabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-backend]");
        if (btn) {
          selectBackend(btn.getAttribute("data-backend"));
        }
      });
      App.bindTablistKeyboard(
        tabs,
        "button[data-backend]",
        function (btn) {
          selectBackend(btn.getAttribute("data-backend"));
        },
        "horizontal"
      );
    }

    if (sdkTabs) {
      sdkTabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-sdk]");
        if (btn) {
          App.setSdkLanguage(btn.getAttribute("data-sdk"));
        }
      });
      App.bindTablistKeyboard(
        sdkTabs,
        "button[data-sdk]",
        function (btn) {
          App.setSdkLanguage(btn.getAttribute("data-sdk"));
        },
        "horizontal"
      );
    }

    App.bindCopyButton(
      copyBtn,
      function () {
        const data = App.getData();
        const entry = data && data.backends && data.backends[App.state.backend];
        return App.getActiveBackendSnippet(entry).code;
      },
      function () {
        return App.getUi().copy || "Copy";
      },
      function () {
        return App.getUi().copied || "Copied";
      }
    );
  }

  function renderStoragePillars() {
    const data = App.getData();
    const container = document.getElementById("storage-pillars");
    const pillars = data && data.storagePillars;
    if (!container || !pillars) return;

    const escapeHtml = App.escapeHtml;
    const lang = App.state.lang;

    container.innerHTML = pillars
      .map(function (pillar) {
        const copy = pillar[lang] || pillar.en;
        return (
          '<article class="pillar-item">' +
          '<h4 class="pillar-title">' +
          escapeHtml(copy.title) +
          "</h4>" +
          '<p class="pillar-body">' +
          escapeHtml(copy.body) +
          "</p>" +
          '<p class="pillar-detail">' +
          escapeHtml(copy.detail) +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderPagingSimulator() {
    const data = App.getData();
    const modes = data && data.pagingModes;
    if (!modes) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const activeMode = modes[state.paging] ? state.paging : "cold";
    state.paging = activeMode;
    const modeData = modes[activeMode];
    const copy = modeData[state.lang] || modeData.en;
    const ui = App.getUi();

    const tabs = document.getElementById("paging-tabs");
    if (tabs) {
      tabs.querySelectorAll("button[data-mode]").forEach(function (btn) {
        const mode = btn.getAttribute("data-mode");
        const active = mode === activeMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        if (modes[mode]) {
          const btnCopy = modes[mode][state.lang] || modes[mode].en;
          btn.textContent = btnCopy.tab;
        }
      });
    }

    const stage = document.getElementById("paging-stage");
    if (stage) {
      stage.setAttribute("data-paging-mode", activeMode);
    }

    const grid = document.getElementById("paging-grid");
    if (grid) {
      const activeSet = new Set(modeData.activeIndices || [3, 12, 27, 41, 52]);
      const reduceMotion = App.prefersReducedMotion();
      let cellsHtml = "";

      for (let i = 0; i < 64; i += 1) {
        const isWorkingSet = activeSet.has(i);
        let stateClass = "is-idle";
        let stateLabel = ui.chunksUntouched || "Skipped remote block";

        if (activeMode === "eager") {
          if (isWorkingSet) {
            stateClass = "is-fetched";
            stateLabel = ui.chunksFetched || "Working set chunk";
          } else {
            stateClass = "is-wasted";
            stateLabel = ui.chunksWasted || "Unpacked but unread";
          }
        } else if (activeMode === "cold") {
          if (isWorkingSet) {
            stateClass = "is-fetched";
            stateLabel = ui.chunksFetched || "Fetched on demand";
          } else {
            stateClass = "is-idle";
            stateLabel = ui.chunksUntouched || "Skipped remote block";
          }
        } else if (activeMode === "warm") {
          if (isWorkingSet) {
            stateClass = "is-cached";
            stateLabel = ui.chunksCached || "Node L2 cache hit";
          } else {
            stateClass = "is-idle";
            stateLabel = ui.chunksUntouched || "Skipped remote block";
          }
        }

        const delayMs = reduceMotion ? 0 : (i % 16) * 8;
        const chunkNum = String(i).padStart(2, "0");
        cellsHtml +=
          '<span class="chunk-cell ' +
          stateClass +
          '" style="--cell-delay:' +
          delayMs +
          'ms" title="Chunk #' +
          chunkNum +
          " (256 KiB): " +
          escapeHtml(stateLabel) +
          '"></span>';
      }

      grid.innerHTML = cellsHtml;

      let legendEl = document.getElementById("paging-legend");
      if (!legendEl && grid.parentNode) {
        legendEl = document.createElement("div");
        legendEl.id = "paging-legend";
        legendEl.className = "paging-legend";
        grid.insertAdjacentElement("afterend", legendEl);
      }
      if (legendEl) {
        if (activeMode === "eager") {
          legendEl.innerHTML =
            '<span class="legend-item"><span class="legend-swatch is-fetched"></span>' +
            escapeHtml(
              state.lang === "zh" ? "5 块实际读取（7.8%）" : "5 read working set (7.8%)"
            ) +
            "</span>" +
            '<span class="legend-item"><span class="legend-swatch is-wasted"></span>' +
            escapeHtml(
              state.lang === "zh" ? "59 块解压后未读" : "59 unpacked but unread"
            ) +
            "</span>";
        } else if (activeMode === "cold") {
          legendEl.innerHTML =
            '<span class="legend-item"><span class="legend-swatch is-fetched"></span>' +
            escapeHtml(
              state.lang === "zh" ? "5 块按需拉取（7.8%）" : "5 fetched on demand (7.8%)"
            ) +
            "</span>" +
            '<span class="legend-item"><span class="legend-swatch is-idle"></span>' +
            escapeHtml(
              state.lang === "zh" ? "59 块跳过未拉取" : "59 skipped remote blocks"
            ) +
            "</span>";
        } else {
          legendEl.innerHTML =
            '<span class="legend-item"><span class="legend-swatch is-cached"></span>' +
            escapeHtml(
              state.lang === "zh" ? "5 块命中节点 L2 缓存" : "5 node L2 cache hits (7.8%)"
            ) +
            "</span>" +
            '<span class="legend-item"><span class="legend-swatch is-idle"></span>' +
            escapeHtml(
              state.lang === "zh" ? "59 块跳过未拉取" : "59 skipped remote blocks"
            ) +
            "</span>";
        }
      }
    }

    const statNote = document.getElementById("paging-stat-note");
    if (statNote) {
      statNote.textContent = copy.statNote || "";
    }

    const metricsEl = document.getElementById("paging-metrics");
    if (metricsEl) {
      function splitMetricDelta(label, text) {
        const str = String(text || "");
        if (str.indexOf("·") !== -1) {
          return [label, str];
        }
        const m = str.match(/^(.+?)\s*(\([^)]+\))$/);
        if (m) {
          return [label + " " + m[2], m[1]];
        }
        return [label, str];
      }

      const metrics = [
        splitMetricDelta(ui.chunksTransferred || "Chunks transferred", copy.chunksText),
        splitMetricDelta(ui.statRemoteIo || "Metadata stat() remote I/O", copy.statIoText),
        splitMetricDelta(ui.writeAmp || "Local write amplification", copy.writeAmpText),
        splitMetricDelta(ui.verifiedDensity || "Verified 10-Edge density", copy.densityText),
      ];

      metricsEl.innerHTML = metrics
        .map(function (row) {
          return (
            '<div class="metric-row">' +
            '<span class="metric-label">' +
            escapeHtml(row[0]) +
            "</span>" +
            '<span class="metric-value">' +
            escapeHtml(row[1]) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    const summaryEl = document.getElementById("paging-summary");
    if (summaryEl) {
      summaryEl.textContent = copy.summary || "";
    }

    renderStoragePillars();
  }

  function initPagingSimulator() {
    const tabs = document.getElementById("paging-tabs");

    function selectMode(mode) {
      const data = App.getData();
      if (!mode || !data || !data.pagingModes || !data.pagingModes[mode]) return;
      App.state.paging = mode;
      renderPagingSimulator();
    }

    if (tabs) {
      tabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-mode]");
        if (btn) {
          selectMode(btn.getAttribute("data-mode"));
        }
      });
      App.bindTablistKeyboard(
        tabs,
        "button[data-mode]",
        function (btn) {
          selectMode(btn.getAttribute("data-mode"));
        },
        "horizontal"
      );
    }
  }

  Object.assign(App, {
    initHeaderAndDrawer: initHeaderAndDrawer,
    renderBackendMatrix: renderBackendMatrix,
    renderBackendExplorer: renderBackendExplorer,
    initBackendExplorer: initBackendExplorer,
    renderStoragePillars: renderStoragePillars,
    renderPagingSimulator: renderPagingSimulator,
    initPagingSimulator: initPagingSimulator,
  });
})();
