/* Hero three-layer stage controller and backend SVG diagram renderer. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  function visualCharUnits(ch) {
    return ch.charCodeAt(0) > 255 ? 1.85 : 1;
  }

  function wrapSvgLines(text, maxUnits, maxLines) {
    const str = String(text || "").trim();
    if (!str) return [""];
    const limit = maxLines || 2;
    const hasSpaces = /\s/.test(str);

    if (hasSpaces) {
      const words = str.split(/\s+/);
      const lines = [];
      let current = "";
      let currentUnits = 0;

      for (let i = 0; i < words.length; i += 1) {
        const word = words[i];
        let wordUnits = 0;
        for (let j = 0; j < word.length; j += 1) {
          wordUnits += visualCharUnits(word[j]);
        }

        if (!current) {
          current = word;
          currentUnits = wordUnits;
        } else if (currentUnits + 1 + wordUnits <= maxUnits || lines.length >= limit - 1) {
          current += " " + word;
          currentUnits += 1 + wordUnits;
        } else {
          lines.push(current);
          current = word;
          currentUnits = wordUnits;
        }
      }
      if (current) lines.push(current);
      return lines;
    }

    /* Continuous CJK phrase without spaces: wrap by visual width units. */
    const lines = [];
    let current = "";
    let currentUnits = 0;
    for (let i = 0; i < str.length; i += 1) {
      const ch = str[i];
      const u = visualCharUnits(ch);
      if (current && currentUnits + u > maxUnits && lines.length < limit - 1) {
        lines.push(current);
        current = ch;
        currentUnits = u;
      } else {
        current += ch;
        currentUnits += u;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderStrataBoxStage() {
    const data = App.getData();
    if (!data || !data.strataboxLayers) return;

    const layers = data.strataboxLayers;
    const state = App.state;
    const escapeHtml = App.escapeHtml;
    const stage = document.getElementById("hero-stage");
    const svg = document.getElementById("stratabox-stage-svg");
    const tabList = document.getElementById("stratabox-layer-tabs");
    const detail = document.getElementById("stratabox-stage-detail");

    const activeKey = layers[state.layer] ? state.layer : "top";
    state.layer = activeKey;
    const layerEntry = layers[activeKey];
    const copy = layerEntry[state.lang] || layerEntry.en;
    const ui = App.getUi();

    if (stage) {
      stage.setAttribute("data-active-layer", activeKey);
    }

    if (svg) {
      svg.setAttribute("data-active-layer", activeKey);
      const groups = svg.querySelectorAll("[data-layer]");
      groups.forEach(function (group) {
        const key = group.getAttribute("data-layer");
        const selected = key === activeKey;
        group.classList.toggle("is-selected", selected);
        group.setAttribute("aria-pressed", selected ? "true" : "false");
        if (layers[key]) {
          const labelCopy = layers[key][state.lang] || layers[key].en;
          group.setAttribute("aria-label", labelCopy.tab);
        }
      });
    }

    if (tabList) {
      const buttons = tabList.querySelectorAll("button[data-layer]");
      buttons.forEach(function (btn) {
        const key = btn.getAttribute("data-layer");
        const selected = key === activeKey;
        btn.classList.toggle("is-active", selected);
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        if (layers[key]) {
          const labelCopy = layers[key][state.lang] || layers[key].en;
          btn.textContent = labelCopy.tab;
        }
      });
    }

    if (detail && copy) {
      detail.setAttribute("data-layer", activeKey);
      detail.setAttribute("data-active-layer", activeKey);
      const specsHtml = (copy.specs || [])
        .map(function (spec) {
          return (
            '<div class="spec-row">' +
            "<dt>" +
            escapeHtml(spec.label) +
            "</dt>" +
            "<dd>" +
            escapeHtml(spec.value) +
            "</dd>" +
            "</div>"
          );
        })
        .join("");

      const flowAria = ui.flowLabel
        ? ' aria-label="' + escapeHtml(ui.flowLabel + ": " + copy.flowStep) + '"'
        : "";
      detail.innerHTML =
        '<h3 class="stage-detail-title">' +
        escapeHtml(copy.title) +
        "</h3>" +
        '<p class="stage-detail-copy">' +
        escapeHtml(copy.summary) +
        "</p>" +
        '<p class="stage-flow"' +
        flowAria +
        ">" +
        escapeHtml(copy.flowStep) +
        "</p>" +
        '<dl class="stage-specs">' +
        specsHtml +
        "</dl>";
    }
  }

  function initStrataBoxStage() {
    const svg = document.getElementById("stratabox-stage-svg");
    const tabList = document.getElementById("stratabox-layer-tabs");

    function selectLayer(key) {
      const data = App.getData();
      if (!key || !data || !data.strataboxLayers || !data.strataboxLayers[key]) return;
      App.state.layer = key;
      renderStrataBoxStage();
    }

    if (tabList) {
      tabList.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-layer]");
        if (btn) {
          selectLayer(btn.getAttribute("data-layer"));
        }
      });
      App.bindTablistKeyboard(
        tabList,
        "button[data-layer]",
        function (btn) {
          selectLayer(btn.getAttribute("data-layer"));
        },
        "horizontal"
      );
    }

    if (svg) {
      svg.addEventListener("click", function (event) {
        const group = event.target.closest("[data-layer]");
        if (group) {
          selectLayer(group.getAttribute("data-layer"));
        }
      });

      svg.addEventListener("keydown", function (event) {
        const group = event.target.closest("[data-layer]");
        if (!group) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectLayer(group.getAttribute("data-layer"));
        }
      });
    }
  }

  function isCompactDiagram() {
    const el = document.getElementById("backend-diagram");
    if (el && el.clientWidth > 0) {
      return el.clientWidth < 480;
    }
    return window.innerWidth < 640;
  }

  function buildBackendDiagramSvg(backendId, backend, copy, ui, compact) {
    const data = App.getData();
    const escapeHtml = App.escapeHtml;
    const colors = (data && data.colors) || {
      top: "#FF9F1D",
      mid: "#4090A5",
      bot: "#2E427C",
    };
    const accent = backend.accent || colors.bot;
    const diag = copy.diagram || {};

    const hostLines = wrapSvgLines(diag.host || "stratabox SDK", 16, 2);
    const chanLines = wrapSvgLines(diag.channel || "", 16, 2);
    const guestLines = wrapSvgLines(diag.guest || "", 16, 2);
    const storeLines = wrapSvgLines(diag.storage || "", 16, 2);

    function renderLines(lines, cx, startY, fontSize) {
      const size = fontSize || 14;
      if (lines.length === 1) {
        return (
          '<text x="' +
          cx +
          '" y="' +
          (startY + 9) +
          '" text-anchor="middle" fill="#111A2E" font-family="Plus Jakarta Sans, sans-serif" font-size="' +
          size +
          '" font-weight="700">' +
          escapeHtml(lines[0]) +
          "</text>"
        );
      }
      return (
        '<text x="' +
        cx +
        '" y="' +
        startY +
        '" text-anchor="middle" fill="#111A2E" font-family="Plus Jakarta Sans, sans-serif" font-size="' +
        (size - 0.5) +
        '" font-weight="700">' +
        '<tspan x="' +
        cx +
        '" dy="0">' +
        escapeHtml(lines[0]) +
        "</tspan>" +
        '<tspan x="' +
        cx +
        '" dy="17">' +
        escapeHtml(lines[1]) +
        "</tspan>" +
        "</text>"
      );
    }

    const textInkMap = {
      fncall: "#A34A06",
      container: "#1D6478",
      microvm: "#2E427C",
      fullvm: "#2E427C",
    };
    const textAccent = textInkMap[backendId] || "#2E427C";
    const chanDash =
      backendId === "container" || backendId === "microvm"
        ? ' stroke-dasharray="4 3"'
        : "";
    const ariaLabel =
      (copy.tab || backendId) +
      ": " +
      (diag.host || "") +
      " to " +
      (diag.channel || "") +
      " to " +
      (diag.guest || "") +
      " to " +
      (diag.storage || "");

    if (compact) {
      /* Compact 2x2 grid layout for narrow viewports. */
      let guestFrameMobile = "";
      if (backendId === "fncall") {
        guestFrameMobile =
          '<rect x="6" y="130" width="154" height="106" rx="11" fill="none" stroke="' +
          accent +
          '" stroke-width="1.5" stroke-opacity="0.45"/>';
      } else if (backendId === "container") {
        guestFrameMobile =
          '<rect x="4" y="128" width="158" height="110" rx="12" fill="none" stroke="' +
          accent +
          '" stroke-width="1.75" stroke-dasharray="5 4"/>';
      } else {
        guestFrameMobile =
          '<rect x="4" y="128" width="158" height="110" rx="12" fill="' +
          accent +
          '" fill-opacity="0.06" stroke="' +
          accent +
          '" stroke-width="2"/>';
      }

      return (
        '<svg class="backend-diagram-svg" viewBox="0 0 344 246" fill="none" role="img" aria-label="' +
        escapeHtml(ariaLabel) +
        '">' +
        '<rect x="8" y="8" width="150" height="98" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"/>' +
        '<rect x="8" y="8" width="150" height="5" rx="2.5" fill="' +
        colors.top +
        '"/>' +
        '<text x="83" y="34" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600">' +
        escapeHtml(ui.diagramHost || "Host control") +
        "</text>" +
        renderLines(hostLines, 83, 58, 13.5) +
        '<text x="83" y="94" text-anchor="middle" fill="#47556E" font-family="JetBrains Mono, monospace" font-size="12">Py / Rust / Go / TS</text>' +
        '<line x1="158" y1="57" x2="178" y2="57" stroke="' +
        accent +
        '" stroke-width="1.75"/>' +
        '<polygon points="177,52.5 184,57 177,61.5" fill="' +
        accent +
        '"/>' +
        '<rect x="186" y="8" width="150" height="98" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"' +
        chanDash +
        "/>" +
        '<rect x="186" y="8" width="150" height="5" rx="2.5" fill="' +
        colors.mid +
        '"/>' +
        '<text x="261" y="34" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600">' +
        escapeHtml(ui.diagramChannel || "Channel") +
        "</text>" +
        renderLines(chanLines, 261, 58, 13.5) +
        '<line x1="226" y1="91" x2="296" y2="91" stroke="' +
        colors.mid +
        '" stroke-width="1.5" stroke-linecap="round"' +
        chanDash +
        "/>" +
        '<circle cx="226" cy="91" r="3" fill="' +
        colors.mid +
        '"/>' +
        '<circle cx="296" cy="91" r="3" fill="' +
        colors.mid +
        '"/>' +
        '<path d="M 261 106 V 119 H 83 V 128" stroke="' +
        accent +
        '" stroke-width="1.75" fill="none" stroke-linejoin="round"/>' +
        '<polygon points="78.5,127 83,134 87.5,127" fill="' +
        accent +
        '"/>' +
        guestFrameMobile +
        '<rect x="8" y="134" width="150" height="98" rx="9" fill="#FFFFFF" stroke="' +
        accent +
        '" stroke-width="1.75"/>' +
        '<rect x="8" y="134" width="150" height="5" rx="2.5" fill="' +
        accent +
        '"/>' +
        '<text x="83" y="160" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600">' +
        escapeHtml(ui.diagramGuest || "Isolated guest") +
        "</text>" +
        renderLines(guestLines, 83, 184, 13.5) +
        '<text x="83" y="220" text-anchor="middle" fill="' +
        textAccent +
        '" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="600">' +
        escapeHtml(copy.tab || backendId) +
        "</text>" +
        '<line x1="158" y1="183" x2="178" y2="183" stroke="' +
        colors.mid +
        '" stroke-width="1.75"/>' +
        '<polygon points="177,178.5 184,183 177,187.5" fill="' +
        colors.mid +
        '"/>' +
        '<rect x="186" y="134" width="150" height="98" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"/>' +
        '<rect x="186" y="134" width="150" height="5" rx="2.5" fill="' +
        colors.bot +
        '"/>' +
        '<text x="261" y="160" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600">' +
        escapeHtml(ui.diagramStorage || "Storage stack") +
        "</text>" +
        renderLines(storeLines, 261, 184, 13.5) +
        '<rect x="231" y="211" width="60" height="3" rx="1.5" fill="' +
        colors.top +
        '"/>' +
        '<rect x="231" y="216.5" width="60" height="3" rx="1.5" fill="' +
        colors.mid +
        '"/>' +
        '<rect x="231" y="222" width="60" height="3" rx="1.5" fill="' +
        colors.bot +
        '"/>' +
        "</svg>"
      );
    }

    /* Isolation boundary frame around node 3 in the 4-stage pipeline. */
    let guestFrame = "";
    if (backendId === "fncall") {
      guestFrame =
        '<rect x="330" y="18" width="144" height="120" rx="11" fill="none" stroke="' +
        accent +
        '" stroke-width="1.5" stroke-opacity="0.45"/>';
    } else if (backendId === "container") {
      guestFrame =
        '<rect x="328" y="16" width="148" height="124" rx="12" fill="none" stroke="' +
        accent +
        '" stroke-width="1.75" stroke-dasharray="5 4"/>';
    } else {
      guestFrame =
        '<rect x="326" y="14" width="152" height="128" rx="12" fill="' +
        accent +
        '" fill-opacity="0.06" stroke="' +
        accent +
        '" stroke-width="2"/>';
    }

    return (
      '<svg class="backend-diagram-svg" viewBox="0 0 640 156" fill="none" role="img" aria-label="' +
      escapeHtml(ariaLabel) +
      '">' +
      '<rect x="4" y="22" width="140" height="112" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"/>' +
      '<rect x="4" y="22" width="140" height="5" rx="2.5" fill="' +
      colors.top +
      '"/>' +
      '<text x="74" y="50" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">' +
      escapeHtml(ui.diagramHost || "Host control") +
      "</text>" +
      renderLines(hostLines, 74, 77, 14) +
      '<text x="74" y="120" text-anchor="middle" fill="#47556E" font-family="JetBrains Mono, monospace" font-size="12">Py / Rust / Go / TS</text>' +
      '<line x1="144" y1="78" x2="162" y2="78" stroke="' +
      accent +
      '" stroke-width="1.75"/>' +
      '<polygon points="161,73.5 168,78 161,82.5" fill="' +
      accent +
      '"/>' +
      '<rect x="168" y="22" width="140" height="112" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"' +
      chanDash +
      "/>" +
      '<rect x="168" y="22" width="140" height="5" rx="2.5" fill="' +
      colors.mid +
      '"/>' +
      '<text x="238" y="50" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">' +
      escapeHtml(ui.diagramChannel || "Channel") +
      "</text>" +
      renderLines(chanLines, 238, 77, 14) +
      '<line x1="204" y1="116" x2="272" y2="116" stroke="' +
      colors.mid +
      '" stroke-width="1.5" stroke-linecap="round"' +
      chanDash +
      "/>" +
      '<circle cx="204" cy="116" r="3" fill="' +
      colors.mid +
      '"/>' +
      '<circle cx="272" cy="116" r="3" fill="' +
      colors.mid +
      '"/>' +
      '<line x1="308" y1="78" x2="326" y2="78" stroke="' +
      accent +
      '" stroke-width="1.75"/>' +
      '<polygon points="325,73.5 332,78 325,82.5" fill="' +
      accent +
      '"/>' +
      guestFrame +
      '<rect x="332" y="22" width="140" height="112" rx="9" fill="#FFFFFF" stroke="' +
      accent +
      '" stroke-width="1.75"/>' +
      '<rect x="332" y="22" width="140" height="5" rx="2.5" fill="' +
      accent +
      '"/>' +
      '<text x="402" y="50" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">' +
      escapeHtml(ui.diagramGuest || "Isolated guest") +
      "</text>" +
      renderLines(guestLines, 402, 77, 14) +
      '<text x="402" y="120" text-anchor="middle" fill="' +
      textAccent +
      '" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">' +
      escapeHtml(copy.tab || backendId) +
      "</text>" +
      '<line x1="472" y1="78" x2="490" y2="78" stroke="' +
      colors.mid +
      '" stroke-width="1.75"/>' +
      '<polygon points="489,73.5 496,78 489,82.5" fill="' +
      colors.mid +
      '"/>' +
      '<rect x="496" y="22" width="140" height="112" rx="9" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"/>' +
      '<rect x="496" y="22" width="140" height="5" rx="2.5" fill="' +
      colors.bot +
      '"/>' +
      '<text x="566" y="50" text-anchor="middle" fill="#47556E" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">' +
      escapeHtml(ui.diagramStorage || "Storage stack") +
      "</text>" +
      renderLines(storeLines, 566, 77, 14) +
      '<rect x="536" y="111" width="60" height="3" rx="1.5" fill="' +
      colors.top +
      '"/>' +
      '<rect x="536" y="116.5" width="60" height="3" rx="1.5" fill="' +
      colors.mid +
      '"/>' +
      '<rect x="536" y="122" width="60" height="3" rx="1.5" fill="' +
      colors.bot +
      '"/>' +
      "</svg>"
    );
  }

  Object.assign(App, {
    visualCharUnits: visualCharUnits,
    wrapSvgLines: wrapSvgLines,
    renderStrataBoxStage: renderStrataBoxStage,
    initStrataBoxStage: initStrataBoxStage,
    isCompactDiagram: isCompactDiagram,
    buildBackendDiagramSvg: buildBackendDiagramSvg,
  });
})();
