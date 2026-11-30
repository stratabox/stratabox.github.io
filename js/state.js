/* Application state, storage persistence, clipboard helpers, and keyboard navigation. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  const STORAGE_LANG_KEY = "stratabox-lang";
  const STORAGE_SDK_LANG_KEY = "stratabox-sdk-lang";
  const VALID_SDK_LANGS = new Set(["python", "rust", "go", "ts"]);
  const BACKEND_CODES = {
    fn: { id: "fncall", name: "FnCall", canonical: "fn" },
    ctr: { id: "container", name: "Container", canonical: "ctr" },
    uvm: { id: "microvm", name: "MicroVm", canonical: "uvm" },
    mvm: { id: "microvm", name: "MicroVm", canonical: "uvm" },
    vm: { id: "fullvm", name: "FullVm", canonical: "vm" },
  };

  const reducedMotionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function getData() {
    return window.STRATABOX_DATA || null;
  }

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function readStoredLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      return saved === "zh" ? "zh" : "en";
    } catch (_err) {
      return "en";
    }
  }

  function writeStoredLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (_err) {
      /* Ignore storage quota or private mode errors. */
    }
  }

  function readStoredSdkLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_SDK_LANG_KEY);
      return saved && VALID_SDK_LANGS.has(saved) ? saved : "python";
    } catch (_err) {
      return "python";
    }
  }

  function writeStoredSdkLang(sdkLang) {
    try {
      window.localStorage.setItem(STORAGE_SDK_LANG_KEY, sdkLang);
    } catch (_err) {
      /* Ignore storage quota or private mode errors. */
    }
  }

  const state = {
    lang: readStoredLang(),
    sdkLang: readStoredSdkLang(),
    layer: "top",
    backend: "fncall",
    paging: "cold",
    bench: "cluster",
    security: "ebpf",
    sandboxId: "stratabox-edge02-ctr-9f4a21",
    qs: "install",
    compactChart: false,
    compactDiagram: false,
  };

  function getSdkMeta(sdkId) {
    const data = getData();
    const list = (data && data.sdkLanguages) || [];
    return (
      list.find(function (item) {
        return item.id === sdkId;
      }) ||
      list[0] ||
      null
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getUi() {
    const data = getData();
    if (!data || !data.ui) return {};
    return data.ui[state.lang] || data.ui.en || {};
  }

  function getI18n() {
    const data = getData();
    if (!data || !data.i18n) return {};
    return data.i18n[state.lang] || data.i18n.en || {};
  }

  const copyTimers = new WeakMap();

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error("copy command failed"));
        }
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  function copyTextToClipboard(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function" &&
      window.isSecureContext
    ) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return fallbackCopyText(text);
  }

  function bindCopyButton(button, getText, getDefaultLabel, getCopiedLabel) {
    if (!button) return;
    button.addEventListener("click", function () {
      const text = getText();
      if (!text) return;

      copyTextToClipboard(text).then(
        function () {
          const prevTimer = copyTimers.get(button);
          if (prevTimer) {
            window.clearTimeout(prevTimer);
          }
          button.textContent = getCopiedLabel();
          button.classList.add("is-copied");

          const timer = window.setTimeout(function () {
            button.textContent = getDefaultLabel();
            button.classList.remove("is-copied");
            copyTimers.delete(button);
          }, 1800);
          copyTimers.set(button, timer);
        },
        function () {
          /* Leave button unchanged if clipboard access is blocked. */
        }
      );
    });
  }

  function resetCopyButtonLabel(button, label) {
    if (!button) return;
    const prevTimer = copyTimers.get(button);
    if (prevTimer) {
      window.clearTimeout(prevTimer);
      copyTimers.delete(button);
    }
    button.classList.remove("is-copied");
    button.textContent = label;
  }

  function bindTablistKeyboard(container, selector, onSelect, orientation) {
    if (!container) return;
    const vertical = orientation === "vertical";

    container.addEventListener("keydown", function (event) {
      const tabs = Array.from(container.querySelectorAll(selector));
      if (!tabs.length) return;
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      let nextIndex = -1;
      if (
        (!vertical && event.key === "ArrowRight") ||
        (vertical && event.key === "ArrowDown")
      ) {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (
        (!vertical && event.key === "ArrowLeft") ||
        (vertical && event.key === "ArrowUp")
      ) {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== -1) {
        event.preventDefault();
        const target = tabs[nextIndex];
        target.focus();
        onSelect(target);
      }
    });
  }

  function syncSdkTabs(container) {
    if (!container) return;
    container.querySelectorAll("button[data-sdk]").forEach(function (btn) {
      const id = btn.getAttribute("data-sdk");
      const active = id === state.sdkLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function getActiveBackendSnippet(entry) {
    if (!entry) return { filename: "", lang: "python", code: "" };
    if (entry.snippets) {
      return (
        entry.snippets[state.sdkLang] ||
        entry.snippets.python || { filename: "", lang: "python", code: "" }
      );
    }
    return {
      filename: entry.filename || "",
      lang: "python",
      code: entry.code || "",
    };
  }

  function getActiveQuickStartVariant(item) {
    if (!item) return { lang: "bash", code: "", filename: "", hasSdkVariants: false };
    if (item.sdkVariants) {
      const variant = item.sdkVariants[state.sdkLang] || item.sdkVariants.python;
      return {
        lang: (variant && variant.lang) || "bash",
        code: (variant && variant.code) || "",
        filename: (variant && variant.filename) || "",
        hasSdkVariants: true,
      };
    }
    return {
      lang: item.lang || "bash",
      code: item.code || "",
      filename: "",
      hasSdkVariants: false,
    };
  }

  function setSdkLanguage(sdkId) {
    if (!sdkId || !VALID_SDK_LANGS.has(sdkId)) return;
    state.sdkLang = sdkId;
    writeStoredSdkLang(sdkId);
    if (App.renderBackendExplorer) App.renderBackendExplorer();
    if (App.renderQuickStart) App.renderQuickStart();
  }

  Object.assign(App, {
    VALID_SDK_LANGS: VALID_SDK_LANGS,
    BACKEND_CODES: BACKEND_CODES,
    getData: getData,
    prefersReducedMotion: prefersReducedMotion,
    writeStoredLang: writeStoredLang,
    writeStoredSdkLang: writeStoredSdkLang,
    state: state,
    getSdkMeta: getSdkMeta,
    escapeHtml: escapeHtml,
    getUi: getUi,
    getI18n: getI18n,
    copyTextToClipboard: copyTextToClipboard,
    bindCopyButton: bindCopyButton,
    resetCopyButtonLabel: resetCopyButtonLabel,
    bindTablistKeyboard: bindTablistKeyboard,
    syncSdkTabs: syncSdkTabs,
    getActiveBackendSnippet: getActiveBackendSnippet,
    getActiveQuickStartVariant: getActiveQuickStartVariant,
    setSdkLanguage: setSdkLanguage,
  });
})();
