/* Benchmark bar charts, tabular results, and O(1) SandboxId routing inspector. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  function isCompactViewport() {
    const chartEl = document.getElementById("bench-chart");
    if (chartEl && chartEl.clientWidth > 0) {
      return chartEl.clientWidth < 560;
    }
    return window.innerWidth < 640;
  }

  function buildBenchChartMarkup(bench, copy, compact) {
    const escapeHtml = App.escapeHtml;
    const state = App.state;
    const bars = bench.bars || [];
    const maxVal = bars.reduce(function (acc, item) {
      const candidate = Math.max(Number(item.value) || 0, Number(item.baseline) || 0);
      return candidate > acc ? candidate : acc;
    }, 1);
    const useLog = bench.scale === "log";
    const logMax = useLog ? Math.log10(Math.max(10, maxVal)) : 1;

    function computeBarRatio(val) {
      const num = Number(val) || 0;
      if (useLog) {
        return num <= 1 ? 0 : Math.max(0, Math.min(1, Math.log10(num) / logMax));
      }
      return Math.max(0, Math.min(1, num / maxVal));
    }

    function resolveBarValueText(bar) {
      if (state.lang === "zh" && bar.valueTextZh) {
        return bar.valueTextZh;
      }
      return bar.valueText || String(bar.value);
    }

    const headHtml =
      '<div class="bench-chart-head" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px;margin-bottom:14px;">' +
      '<span style="font-size:var(--text-body);font-weight:700;color:var(--ink);">' +
      escapeHtml(copy.title || "") +
      "</span>" +
      '<span style="font-size:var(--text-sm);color:var(--ink-muted);">' +
      escapeHtml(copy.unit || "") +
      "</span>" +
      "</div>";

    if (compact) {
      const viewW = 356;
      const trackW = 356;
      const rowH = 58;
      const topPad = 6;
      const viewH = topPad + bars.length * rowH + 6;

      const rowsHtml = bars
        .map(function (bar, index) {
          const y = topPad + index * rowH;
          const label = state.lang === "zh" ? bar.labelZh : bar.labelEn;
          const ratio = computeBarRatio(bar.value);
          const barW = Math.max(8, Math.round(ratio * trackW));

          return (
            '<g class="bench-row">' +
            '<text x="0" y="' +
            (y + 16) +
            '" fill="#111A2E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">' +
            escapeHtml(label) +
            "</text>" +
            '<text x="' +
            viewW +
            '" y="' +
            (y + 16) +
            '" text-anchor="end" fill="#111A2E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" style="font-variant-numeric: tabular-nums">' +
            escapeHtml(resolveBarValueText(bar)) +
            "</text>" +
            '<rect x="0" y="' +
            (y + 25) +
            '" width="' +
            trackW +
            '" height="18" rx="4" fill="#EDF2F8"/>' +
            '<rect class="bench-bar-rect" x="0" y="' +
            (y + 25) +
            '" width="' +
            barW +
            '" height="18" rx="4" fill="' +
            escapeHtml(bar.accent || "#2E427C") +
            '"/>' +
            "</g>"
          );
        })
        .join("");

      return (
        headHtml +
        '<svg class="bench-chart-svg" viewBox="0 0 ' +
        viewW +
        " " +
        viewH +
        '" fill="none" aria-hidden="true">' +
        rowsHtml +
        "</svg>"
      );
    }

    /* Horizontal bar layout for wide viewports. */
    const viewW = 760;
    const trackX = 228;
    const trackW = 330;
    const rowH = 50;
    const topPad = 10;
    const viewH = topPad + bars.length * rowH + 10;

    const axisHtml =
      '<line x1="' +
      trackX +
      '" y1="' +
      (topPad - 2) +
      '" x2="' +
      trackX +
      '" y2="' +
      (viewH - 6) +
      '" stroke="#CBD5E1" stroke-width="1.25"/>';

    const rowsHtml = bars
      .map(function (bar, index) {
        const y = topPad + index * rowH;
        const barY = y + 8;
        const textY = y + 25;
        const label = state.lang === "zh" ? bar.labelZh : bar.labelEn;
        const ratio = computeBarRatio(bar.value);
        const barW = Math.max(10, Math.round(ratio * trackW));
        const valX = trackX + barW + 12;
        const divider =
          index > 0
            ? '<line x1="0" y1="' +
              (y - 2) +
              '" x2="' +
              viewW +
              '" y2="' +
              (y - 2) +
              '" stroke="#EDF2F8" stroke-width="1"/>'
            : "";

        return (
          '<g class="bench-row">' +
          divider +
          '<text x="0" y="' +
          textY +
          '" fill="#111A2E" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="600">' +
          escapeHtml(label) +
          "</text>" +
          '<rect class="bench-bar-rect" x="' +
          trackX +
          '" y="' +
          barY +
          '" width="' +
          barW +
          '" height="24" rx="4" fill="' +
          escapeHtml(bar.accent || "#2E427C") +
          '"/>' +
          '<text x="' +
          valX +
          '" y="' +
          textY +
          '" fill="#111A2E" paint-order="stroke" stroke="#FFFFFF" stroke-width="4" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" style="font-variant-numeric: tabular-nums">' +
          escapeHtml(resolveBarValueText(bar)) +
          "</text>" +
          "</g>"
        );
      })
      .join("");

    return (
      headHtml +
      '<svg class="bench-chart-svg" viewBox="0 0 ' +
      viewW +
      " " +
      viewH +
      '" fill="none" aria-hidden="true">' +
      rowsHtml +
      axisHtml +
      "</svg>"
    );
  }

  function renderBenchmarks() {
    const data = App.getData();
    const benches = data && data.benchmarks;
    if (!benches) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const activeId = benches[state.bench] ? state.bench : "cluster";
    state.bench = activeId;
    const bench = benches[activeId];
    const copy = bench[state.lang] || bench.en;
    state.compactChart = isCompactViewport();

    const tabs = document.getElementById("bench-tabs");
    if (tabs) {
      tabs.querySelectorAll("button[data-bench]").forEach(function (btn) {
        const id = btn.getAttribute("data-bench");
        const active = id === activeId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        if (benches[id]) {
          const btnCopy = benches[id][state.lang] || benches[id].en;
          btn.textContent = btnCopy.tab;
        }
      });
    }

    const chartEl = document.getElementById("bench-chart");
    if (chartEl) {
      chartEl.setAttribute("aria-label", copy.title || "Empirical benchmark chart");
      chartEl.innerHTML = buildBenchChartMarkup(bench, copy, state.compactChart);
    }

    const takeawayEl = document.getElementById("bench-takeaway");
    if (takeawayEl) {
      takeawayEl.textContent = copy.takeaway || "";
    }

    const tableEl = document.getElementById("bench-table");
    if (tableEl) {
      const headers = copy.headers || [];
      const rows = copy.rows || [];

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
            return (
              "<tr>" +
              row
                .map(function (cell) {
                  return "<td>" + escapeHtml(cell) + "</td>";
                })
                .join("") +
              "</tr>"
            );
          })
          .join("") +
        "</tbody>";

      tableEl.innerHTML = theadHtml + tbodyHtml;
    }

    const hostNoteEl =
      document.getElementById("bench-host-note") ||
      document.querySelector(".bench-host-note");
    if (hostNoteEl) {
      hostNoteEl.textContent =
        copy.hostNote || App.getI18n()["benchmarks.hostNote"] || "";
    }
  }

  function initBenchmarks() {
    const tabs = document.getElementById("bench-tabs");

    function selectBench(id) {
      const data = App.getData();
      if (!id || !data || !data.benchmarks || !data.benchmarks[id]) return;
      App.state.bench = id;
      renderBenchmarks();
    }

    if (tabs) {
      tabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-bench]");
        if (btn) {
          selectBench(btn.getAttribute("data-bench"));
        }
      });
      App.bindTablistKeyboard(
        tabs,
        "button[data-bench]",
        function (btn) {
          selectBench(btn.getAttribute("data-bench"));
        },
        "horizontal"
      );
    }

    let resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(function () {
        const nextCompact = isCompactViewport();
        if (nextCompact !== App.state.compactChart) {
          App.state.compactChart = nextCompact;
          renderBenchmarks();
        }
        const nextCompactDiagram = App.isCompactDiagram();
        if (nextCompactDiagram !== App.state.compactDiagram) {
          App.state.compactDiagram = nextCompactDiagram;
          if (App.renderBackendExplorer) App.renderBackendExplorer();
        }
      }, 120);
    });
  }

  function parseSandboxId(raw) {
    const trimmed = String(raw || "").trim();
    const prefix = "stratabox-";

    if (!trimmed.startsWith(prefix)) {
      return { ok: false, reason: "missing_prefix", raw: trimmed };
    }

    const rest = trimmed.slice(prefix.length);
    const lastHyphen = rest.lastIndexOf("-");
    if (lastHyphen === -1) {
      return { ok: false, reason: "malformed", raw: trimmed };
    }

    const beforeUid = rest.slice(0, lastHyphen);
    const uid = rest.slice(lastHyphen + 1);
    if (!uid || !/^[A-Za-z0-9_]+$/.test(uid)) {
      return { ok: false, reason: "invalid_uid", raw: trimmed };
    }

    const codeHyphen = beforeUid.lastIndexOf("-");
    if (codeHyphen === -1) {
      return { ok: false, reason: "malformed", raw: trimmed };
    }

    const edgeId = beforeUid.slice(0, codeHyphen);
    const backendCode = beforeUid.slice(codeHyphen + 1);

    if (!edgeId || !/^[A-Za-z0-9_.-]+$/.test(edgeId)) {
      return { ok: false, reason: "invalid_edge", raw: trimmed };
    }

    const backendInfo = App.BACKEND_CODES[backendCode];
    if (!backendInfo) {
      return {
        ok: false,
        reason: "unknown_backend",
        backendCode: backendCode,
        raw: trimmed,
      };
    }

    return {
      ok: true,
      prefix: "stratabox",
      edgeId: edgeId,
      backendCode: backendCode,
      backendName: backendInfo.name,
      backendId: backendInfo.id,
      canonicalCode: backendInfo.canonical,
      uid: uid,
    };
  }

  function renderRoutingPresets() {
    const data = App.getData();
    const container = document.getElementById("routing-presets");
    const presets = data && data.routingPresets;
    if (!container || !presets) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const current = String(state.sandboxId || "").trim();

    container.innerHTML = presets
      .map(function (preset) {
        const backendEntry = data.backends && data.backends[preset.backend];
        const label =
          (backendEntry &&
            ((backendEntry[state.lang] && backendEntry[state.lang].tab) ||
              (backendEntry.en && backendEntry.en.tab))) ||
          preset.backend;
        const desc = preset[state.lang] || preset.en || "";
        const active = preset.id === current;
        return (
          '<button type="button" class="seg-btn' +
          (active ? " is-active" : "") +
          '" data-preset="' +
          escapeHtml(preset.id) +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '" title="' +
          escapeHtml(desc) +
          '">' +
          escapeHtml(label) +
          "</button>"
        );
      })
      .join("");
  }

  function renderRoutingOutput() {
    const output = document.getElementById("routing-output");
    const input = document.getElementById("sandbox-id-input");
    if (!output) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const ui = App.getUi();
    const parsed = parseSandboxId(state.sandboxId);

    if (input) {
      input.setAttribute("aria-invalid", parsed.ok ? "false" : "true");
      input.classList.toggle("is-invalid", !parsed.ok);
    }

    const presetsEl = document.getElementById("routing-presets");
    if (presetsEl) {
      const current = String(state.sandboxId || "").trim();
      presetsEl.querySelectorAll("button[data-preset]").forEach(function (btn) {
        const active = btn.getAttribute("data-preset") === current;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    if (!parsed.ok) {
      let detailMsg =
        ui.invalidId || "Expected format: stratabox-<edge_id>-<fn|ctr|uvm|vm>-<uid>.";
      if (parsed.reason === "unknown_backend" && parsed.backendCode) {
        detailMsg =
          state.lang === "zh"
            ? '未知后端编码 "' +
              parsed.backendCode +
              '"。有效编码为 fn、ctr、uvm（兼容 mvm）、vm。' +
              " " +
              detailMsg
            : 'Unknown backend code "' +
              parsed.backendCode +
              '". Valid codes: fn, ctr, uvm (or mvm), vm. ' +
              detailMsg;
      }

      output.classList.add("is-invalid");
      output.innerHTML = '<p class="routing-error">' + escapeHtml(detailMsg) + "</p>";
      return;
    }

    output.classList.remove("is-invalid");

    const codeDisplay =
      parsed.backendCode === "mvm"
        ? "mvm -> uvm (" + parsed.backendName + ")"
        : parsed.backendCode + " (" + parsed.backendName + ")";

    const targetText =
      state.lang === "zh"
        ? escapeHtml(ui.directRoute || "O(1) 直连代理目标") +
          ": Edge 节点 <code>" +
          escapeHtml(parsed.edgeId) +
          "</code> -> " +
          escapeHtml(parsed.backendName) +
          " 运行时（0 次数据库查询，" +
          escapeHtml(ui.parseOk || "O(1) 零堆分配解析成功") +
          "）"
        : escapeHtml(ui.directRoute || "O(1) direct proxy target") +
          ": Edge node <code>" +
          escapeHtml(parsed.edgeId) +
          "</code> -> " +
          escapeHtml(parsed.backendName) +
          " runtime (0 DB lookups, " +
          escapeHtml(ui.parseOk || "Zero-allocation O(1) match") +
          ")";

    output.innerHTML =
      '<div class="routing-segments">' +
      '<div class="routing-seg routing-seg-prefix">' +
      '<span class="routing-seg-label">' +
      escapeHtml(ui.prefix || "Prefix") +
      "</span>" +
      '<code class="routing-seg-value">' +
      escapeHtml(parsed.prefix) +
      "</code>" +
      "</div>" +
      '<div class="routing-seg routing-seg-edge">' +
      '<span class="routing-seg-label">' +
      escapeHtml(ui.edgeNode || "Home edge node") +
      "</span>" +
      '<code class="routing-seg-value">' +
      escapeHtml(parsed.edgeId) +
      "</code>" +
      "</div>" +
      '<div class="routing-seg routing-seg-backend">' +
      '<span class="routing-seg-label">' +
      escapeHtml(ui.backendCode || "Backend code") +
      "</span>" +
      '<code class="routing-seg-value">' +
      escapeHtml(codeDisplay) +
      "</code>" +
      "</div>" +
      '<div class="routing-seg routing-seg-uid">' +
      '<span class="routing-seg-label">' +
      escapeHtml(ui.uid || "Sandbox UID") +
      "</span>" +
      '<code class="routing-seg-value">' +
      escapeHtml(parsed.uid) +
      "</code>" +
      "</div>" +
      "</div>" +
      '<p class="routing-target">' +
      targetText +
      "</p>";
  }

  function initRoutingInspector() {
    const presetsEl = document.getElementById("routing-presets");
    const input = document.getElementById("sandbox-id-input");

    if (input && input.value.trim()) {
      App.state.sandboxId = input.value.trim();
    }

    if (presetsEl) {
      presetsEl.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-preset]");
        if (!btn) return;
        const presetId = btn.getAttribute("data-preset");
        if (!presetId) return;
        App.state.sandboxId = presetId;
        if (input) {
          input.value = presetId;
        }
        renderRoutingOutput();
      });
    }

    if (input) {
      input.addEventListener("input", function () {
        App.state.sandboxId = input.value;
        renderRoutingOutput();
      });
    }
  }

  Object.assign(App, {
    isCompactViewport: isCompactViewport,
    buildBenchChartMarkup: buildBenchChartMarkup,
    renderBenchmarks: renderBenchmarks,
    initBenchmarks: initBenchmarks,
    parseSandboxId: parseSandboxId,
    renderRoutingPresets: renderRoutingPresets,
    renderRoutingOutput: renderRoutingOutput,
    initRoutingInspector: initRoutingInspector,
  });
})();
