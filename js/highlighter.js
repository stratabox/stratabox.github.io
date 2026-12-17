/* Single-pass syntax highlighter for Python, Rust, Go, TypeScript, and Bash. */
(function () {
  "use strict";

  const App = (window.StrataBoxApp = window.StrataBoxApp || {});

  const PYTHON_TOKEN_RE =
    /(#[^\n]*)|((?:\b[fFbBrRuU]{1,2})?(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|\b(from|import|async|await|with|as|def|return|None|True|False|if|else|elif|for|in|class|try|except|finally|raise|pass|and|or|not)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()/g;

  const RUST_TOKEN_RE =
    /(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*")|(#\[[^\]]+\])|\b(use|async|fn|let|mut|await|return|if|else|for|in|match|pub|struct|enum|impl|true|false|Ok|Err|Some|None)\b|\b([A-Za-z_][A-Za-z0-9_]*!)|\b(\d+(?:_\d+)*(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b([a-z_][A-Za-z0-9_]*)(?=\s*\()/g;

  const GO_TOKEN_RE =
    /(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|`[^`]*`)|\b(package|import|func|defer|if|else|for|range|return|var|const|type|struct|map|nil|true|false|err|string|bool|int|uint32|uint64)\b|\b(\d+(?:_\d+)*(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()/g;

  const TS_TOKEN_RE =
    /(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|async|await|using|const|let|var|function|return|new|if|else|for|of|in|true|false|null|undefined)\b|\b(\d+(?:_\d+)*(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b([a-z_$][A-Za-z0-9_$]*)(?=\s*\()/g;

  const BASH_TOKEN_RE =
    /(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(--[A-Za-z0-9][A-Za-z0-9_-]*)|(\s)(-[a-zA-Z]+)(?=\s|$)|\b(curl|sh|export|make|cargo|pip|go|npm|hf|python3|stratabox-daemon|stratabox|cluster|control|edge|layer|bench|build|install|add|get|doctor|ssh|fork|snapshot|publish-dir|import-oci|upload-large-folder)\b|\b(\d+(?:\.\d+)?)\b/g;

  function highlightCode(source, lang) {
    const escapeHtml = App.escapeHtml;
    const code = String(source || "");
    const mode = String(lang || "python").toLowerCase();
    const isBash = mode === "bash" || mode === "sh";
    const isRust = mode === "rust" || mode === "rs";
    const isGo = mode === "go";
    const isTs = mode === "ts" || mode === "typescript" || mode === "js";

    const regex = isBash
      ? BASH_TOKEN_RE
      : isRust
        ? RUST_TOKEN_RE
        : isGo
          ? GO_TOKEN_RE
          : isTs
            ? TS_TOKEN_RE
            : PYTHON_TOKEN_RE;
    regex.lastIndex = 0;

    let out = "";
    let lastIndex = 0;
    let match = regex.exec(code);

    while (match !== null) {
      if (match.index > lastIndex) {
        out += escapeHtml(code.slice(lastIndex, match.index));
      }

      if (isBash) {
        if (match[1]) {
          out += '<span class="tok-com">' + escapeHtml(match[1]) + "</span>";
        } else if (match[2]) {
          out += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
        } else if (match[3]) {
          out += '<span class="tok-flag">' + escapeHtml(match[3]) + "</span>";
        } else if (match[5]) {
          out +=
            escapeHtml(match[4]) +
            '<span class="tok-flag">' +
            escapeHtml(match[5]) +
            "</span>";
        } else if (match[6]) {
          out += '<span class="tok-kw">' + escapeHtml(match[6]) + "</span>";
        } else if (match[7]) {
          out += '<span class="tok-num">' + escapeHtml(match[7]) + "</span>";
        } else {
          out += escapeHtml(match[0]);
        }
      } else if (isRust) {
        if (match[1]) {
          out += '<span class="tok-com">' + escapeHtml(match[1]) + "</span>";
        } else if (match[2]) {
          out += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
        } else if (match[3]) {
          out += '<span class="tok-flag">' + escapeHtml(match[3]) + "</span>";
        } else if (match[4]) {
          out += '<span class="tok-kw">' + escapeHtml(match[4]) + "</span>";
        } else if (match[5]) {
          out += '<span class="tok-macro">' + escapeHtml(match[5]) + "</span>";
        } else if (match[6]) {
          out += '<span class="tok-num">' + escapeHtml(match[6]) + "</span>";
        } else if (match[7]) {
          out += '<span class="tok-type">' + escapeHtml(match[7]) + "</span>";
        } else if (match[8]) {
          out += '<span class="tok-fn">' + escapeHtml(match[8]) + "</span>";
        } else {
          out += escapeHtml(match[0]);
        }
      } else if (isGo) {
        if (match[1]) {
          out += '<span class="tok-com">' + escapeHtml(match[1]) + "</span>";
        } else if (match[2]) {
          out += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
        } else if (match[3]) {
          out += '<span class="tok-kw">' + escapeHtml(match[3]) + "</span>";
        } else if (match[4]) {
          out += '<span class="tok-num">' + escapeHtml(match[4]) + "</span>";
        } else if (match[5]) {
          out += '<span class="tok-fn">' + escapeHtml(match[5]) + "</span>";
        } else {
          out += escapeHtml(match[0]);
        }
      } else if (isTs) {
        if (match[1]) {
          out += '<span class="tok-com">' + escapeHtml(match[1]) + "</span>";
        } else if (match[2]) {
          out += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
        } else if (match[3]) {
          out += '<span class="tok-kw">' + escapeHtml(match[3]) + "</span>";
        } else if (match[4]) {
          out += '<span class="tok-num">' + escapeHtml(match[4]) + "</span>";
        } else if (match[5]) {
          out += '<span class="tok-type">' + escapeHtml(match[5]) + "</span>";
        } else if (match[6]) {
          out += '<span class="tok-fn">' + escapeHtml(match[6]) + "</span>";
        } else {
          out += escapeHtml(match[0]);
        }
      } else if (match[1]) {
        out += '<span class="tok-com">' + escapeHtml(match[1]) + "</span>";
      } else if (match[2]) {
        out += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
      } else if (match[3]) {
        out += '<span class="tok-kw">' + escapeHtml(match[3]) + "</span>";
      } else if (match[4]) {
        out += '<span class="tok-num">' + escapeHtml(match[4]) + "</span>";
      } else if (match[5]) {
        out += '<span class="tok-fn">' + escapeHtml(match[5]) + "</span>";
      } else {
        out += escapeHtml(match[0]);
      }

      lastIndex = regex.lastIndex;
      match = regex.exec(code);
    }

    if (lastIndex < code.length) {
      out += escapeHtml(code.slice(lastIndex));
    }

    return out;
  }

  App.highlightCode = highlightCode;
})();
