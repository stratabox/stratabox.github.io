/* Assembles window.STRATABOX_DATA from modular scripts under data/. */
(function () {
  "use strict";

  const parts = window.STRATABOX_DATA_PARTS || {};

  window.STRATABOX_DATA = {
    colors: parts.colors,
    sdkLanguages: parts.sdkLanguages,
    i18n: parts.i18n,
    ui: parts.ui,
    strataboxLayers: parts.strataboxLayers,
    layers: parts.strataboxLayers,
    backends: parts.backends,
    backendMatrix: parts.backendMatrix,
    pagingModes: parts.pagingModes,
    paging: parts.pagingModes,
    storagePillars: parts.storagePillars,
    benchmarks: Object.assign({}, parts.clusterBenchmarks, parts.benchmarks),
    securityLayers: parts.securityLayers,
    security: parts.securityLayers,
    routingPresets: parts.routingPresets,
    quickstart: parts.quickstart,
    crates: parts.crates,
    bibtex: parts.bibtex,
  };

  delete window.STRATABOX_DATA_PARTS;
})();
