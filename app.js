/* Security inspector, quickstart workbench, i18n controller, and application bootstrapper. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  function renderSecuritySection() {
    const data = App.getData();
    const layers = data && data.securityLayers;
    if (!layers || !layers.length) return;

    const state = App.state;
    const escapeHtml = App.escapeHtml;

    let activeLayer = layers.find(function (item) {
      return item.id === state.security;
    });
    if (!activeLayer) {
      activeLayer = layers[0];
      state.security = activeLayer.id;
    }

    const listEl = document.getElementById("security-list");
    if (listEl) {
      const existingButtons = Array.from(
        listEl.querySelectorAll("button[data-security]")
      );
      const matchesSchema =
        existingButtons.length === layers.length &&
        existingButtons.every(function (btn, idx) {
          return btn.getAttribute("data-security") === layers[idx].id;
        });

      if (!matchesSchema) {
        listEl.innerHTML = layers
          .map(function (item) {
            const itemCopy = item[state.lang] || item.en;
            const active = item.id === state.security;
            return (
              '<button type="button" class="security-row' +
              (active ? " is-active" : "") +
              '" role="tab" aria-selected="' +
              (active ? "true" : "false") +
              '" aria-controls="security-detail" data-security="' +
              escapeHtml(item.id) +
              '">' +
              escapeHtml(itemCopy.name) +
              "</button>"
            );
          })
          .join("");
      } else {
        existingButtons.forEach(function (btn, idx) {
          const item = layers[idx];
          const itemCopy = item[state.lang] || item.en;
          const active = item.id === state.security;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", active ? "true" : "false");
          if (btn.textContent !== itemCopy.name) {
            btn.textContent = itemCopy.name;
          }
        });
      }
    }

    const detailEl = document.getElementById("security-detail");
    if (detailEl) {
      const copy = activeLayer[state.lang] || activeLayer.en;
      const ui = App.getUi();
      detailEl.innerHTML =
        '<h3 class="security-detail-title">' +
        escapeHtml(copy.name) +
        "</h3>" +
        '<dl class="spec-list">' +
        '<div class="spec-row"><dt>' +
        escapeHtml(ui.threat || "Attack vector") +
        "</dt><dd>" +
        escapeHtml(copy.threat) +
        "</dd></div>" +
        '<div class="spec-row"><dt>' +
        escapeHtml(ui.defense || "Defense mechanism") +
        "</dt><dd>" +
        escapeHtml(copy.defense) +
        "</dd></div>" +
        '<div class="spec-row"><dt>' +
        escapeHtml(ui.kernelRef || "Kernel primitive") +
        "</dt><dd><code>" +
        escapeHtml(copy.kernelRef) +
        "</code></dd></div>" +
        "</dl>";
    }
  }

  function initSecuritySection() {
    const listEl = document.getElementById("security-list");
    if (!listEl) return;

    function selectSecurity(id) {
      if (!id) return;
      App.state.security = id;
      renderSecuritySection();
    }

    listEl.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-security]");
      if (btn) {
        selectSecurity(btn.getAttribute("data-security"));
      }
    });

    App.bindTablistKeyboard(
      listEl,
      "button[data-security]",
      function (btn) {
        const id = btn.getAttribute("data-security");
        selectSecurity(id);
        const focused = listEl.querySelector('button[data-security="' + id + '"]');
        if (focused) focused.focus();
      },
      "vertical"
    );
  }

  function renderQuickStart() {
    const data = App.getData();
    const qsMap = data && data.quickstart;
    if (!qsMap) return;

    const state = App.state;
    const activeId = qsMap[state.qs] ? state.qs : "install";
    state.qs = activeId;
    const item = qsMap[activeId];
    const copy = item[state.lang] || item.en;
    const variant = App.getActiveQuickStartVariant(item);
    const sdkMeta = App.getSdkMeta(state.sdkLang);

    const tabs = document.getElementById("qs-tabs");
    if (tabs) {
      tabs.querySelectorAll("button[data-qs]").forEach(function (btn) {
        const id = btn.getAttribute("data-qs");
        const active = id === activeId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        if (qsMap[id]) {
          const btnCopy = qsMap[id][state.lang] || qsMap[id].en;
          btn.textContent = btnCopy.tab;
        }
      });
    }

    const sdkBar = document.getElementById("qs-sdk-bar");
    if (sdkBar) {
      sdkBar.hidden = !variant.hasSdkVariants;
    }

    App.syncSdkTabs(document.getElementById("qs-sdk-tabs"));

    const repoLink = document.getElementById("qs-sdk-repo");
    if (repoLink && sdkMeta) {
      repoLink.href = sdkMeta.repo;
      repoLink.textContent = sdkMeta.repo.replace("https://github.com/stratabox/", "");
    }

    const langEl = document.getElementById("qs-lang");
    if (langEl) {
      langEl.textContent =
        activeId === "sdk" && variant.filename ? variant.filename : variant.lang || "bash";
    }

    const descEl = document.getElementById("qs-desc");
    if (descEl) {
      descEl.textContent = copy.summary || "";
    }

    const codeEl = document.getElementById("qs-code");
    if (codeEl) {
      codeEl.innerHTML = App.highlightCode(variant.code, variant.lang);
    }
  }

  function renderOfficialSdks() {
    const data = App.getData();
    const container = document.getElementById("sdk-list");
    const sdks = data && data.sdkLanguages;
    if (!container || !sdks) return;

    const escapeHtml = App.escapeHtml;
    const lang = App.state.lang;

    container.innerHTML = sdks
      .map(function (sdk) {
        const copy = sdk[lang] || sdk.en || {};
        const repoSlug = sdk.repo.replace("https://github.com/stratabox/", "");
        return (
          '<article class="sdk-item">' +
          '<div class="sdk-item-head">' +
          '<h4 class="sdk-name">' +
          escapeHtml(sdk.label) +
          "</h4>" +
          '<a class="sdk-repo-link" href="' +
          escapeHtml(sdk.repo) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(repoSlug) +
          "</a>" +
          "</div>" +
          '<code class="sdk-install-cmd">' +
          escapeHtml(sdk.installCmd) +
          "</code>" +
          '<p class="sdk-summary">' +
          escapeHtml(copy.summary || "") +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderCrates() {
    const data = App.getData();
    const listEl = document.getElementById("crate-list");
    const crates = data && data.crates;
    if (!listEl || !crates) return;

    const escapeHtml = App.escapeHtml;
    const lang = App.state.lang;

    listEl.innerHTML = crates
      .map(function (crate) {
        const copy = crate[lang] || crate.en;
        return (
          '<div class="crate-row">' +
          "<dt><code>" +
          escapeHtml(crate.name) +
          "</code></dt>" +
          "<dd>" +
          escapeHtml(copy.summary) +
          "</dd>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderBibtex() {
    const data = App.getData();
    const box = document.getElementById("bibtex-box");
    if (box && data && data.bibtex) {
      box.textContent = data.bibtex;
    }
  }

  function initQuickStartAndFooter() {
    const tabs = document.getElementById("qs-tabs");
    const qsSdkTabs = document.getElementById("qs-sdk-tabs");
    const qsCopyBtn = document.getElementById("qs-copy-btn");
    const bibCopyBtn = document.getElementById("bibtex-copy-btn");

    function selectQs(id) {
      const data = App.getData();
      if (!id || !data || !data.quickstart || !data.quickstart[id]) return;
      App.state.qs = id;
      renderQuickStart();
    }

    if (tabs) {
      tabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-qs]");
        if (btn) {
          selectQs(btn.getAttribute("data-qs"));
        }
      });
      App.bindTablistKeyboard(
        tabs,
        "button[data-qs]",
        function (btn) {
          selectQs(btn.getAttribute("data-qs"));
        },
        "horizontal"
      );
    }

    if (qsSdkTabs) {
      qsSdkTabs.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-sdk]");
        if (btn) {
          App.setSdkLanguage(btn.getAttribute("data-sdk"));
        }
      });
      App.bindTablistKeyboard(
        qsSdkTabs,
        "button[data-sdk]",
        function (btn) {
          App.setSdkLanguage(btn.getAttribute("data-sdk"));
        },
        "horizontal"
      );
    }

    App.bindCopyButton(
      qsCopyBtn,
      function () {
        const data = App.getData();
        const item = data && data.quickstart && data.quickstart[App.state.qs];
        return App.getActiveQuickStartVariant(item).code;
      },
      function () {
        return App.getUi().copy || "Copy";
      },
      function () {
        return App.getUi().copied || "Copied";
      }
    );

    App.bindCopyButton(
      bibCopyBtn,
      function () {
        const data = App.getData();
        return (data && data.bibtex) || "";
      },
      function () {
        return App.getI18n()["footer.copyBibtex"] || "Copy BibTeX";
      },
      function () {
        return App.getI18n()["footer.copied"] || App.getUi().copied || "Copied";
      }
    );
  }

  function applyLanguage(lang) {
    const state = App.state;
    state.lang = lang === "zh" ? "zh" : "en";
    App.writeStoredLang(state.lang);

    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title =
      state.lang === "zh"
        ? "StrataBox: 为智能体规模而生的弹性沙箱"
        : "StrataBox: Elastic Sandboxes Built for Agent Scale";

    const switcher = document.getElementById("lang-switch");
    if (switcher) {
      switcher.querySelectorAll("button[data-lang]").forEach(function (btn) {
        const active = btn.getAttribute("data-lang") === state.lang;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    const dict = App.getI18n();
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    const ui = App.getUi();
    App.resetCopyButtonLabel(document.getElementById("backend-copy-btn"), ui.copy || "Copy");
    App.resetCopyButtonLabel(document.getElementById("qs-copy-btn"), ui.copy || "Copy");
    App.resetCopyButtonLabel(
      document.getElementById("bibtex-copy-btn"),
      dict["footer.copyBibtex"] || "Copy BibTeX"
    );

    App.renderStrataBoxStage();
    App.renderBackendExplorer();
    App.renderPagingSimulator();
    App.renderBenchmarks();
    renderSecuritySection();
    App.renderRoutingPresets();
    App.renderRoutingOutput();
    renderQuickStart();
    renderOfficialSdks();
    renderCrates();
    renderBibtex();
  }

  function initLanguageSwitcher() {
    const switcher = document.getElementById("lang-switch");
    if (!switcher) return;

    switcher.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-lang]");
      if (!btn) return;
      const nextLang = btn.getAttribute("data-lang");
      if (nextLang && nextLang !== App.state.lang) {
        applyLanguage(nextLang);
      }
    });
  }

  Object.assign(App, {
    renderSecuritySection: renderSecuritySection,
    initSecuritySection: initSecuritySection,
    renderQuickStart: renderQuickStart,
    renderOfficialSdks: renderOfficialSdks,
    renderCrates: renderCrates,
    renderBibtex: renderBibtex,
    initQuickStartAndFooter: initQuickStartAndFooter,
    applyLanguage: applyLanguage,
    initLanguageSwitcher: initLanguageSwitcher,
  });

  function init() {
    if (!App.getData()) {
      return;
    }
    App.initHeaderAndDrawer();
    initLanguageSwitcher();
    App.initStrataBoxStage();
    App.initBackendExplorer();
    App.initPagingSimulator();
    App.initBenchmarks();
    initSecuritySection();
    App.initRoutingInspector();
    initQuickStartAndFooter();
    applyLanguage(App.state.lang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
