// Live masthead values on every page except the homepage, which sets its own:
// star and repo counts from /api/stars, and the Hermes version from the release
// file, because /api/stars can serve a cached older release.
(function () {
  function getJson(url) {
    return fetch(url).then(function (r) { return r.ok && r.json(); });
  }
  function set(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  getJson('/data/latest-release.json')
    .then(function (d) {
      if (d && d.version) set('meta-version', 'hermes·' + d.version);
    })
    .catch(function () {});

  getJson('/api/stars')
    .then(function (d) {
      if (d && d.atlas && d.atlas.stars) set('meta-atlas', '★ ' + d.atlas.stars + ' · star this repo');
      if (d && d.totals && d.totals.count) set('meta-count', d.totals.count + '·repos');
    })
    .catch(function () {});
})();
