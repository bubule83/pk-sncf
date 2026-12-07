/* compagnon-bridge.js : échange d'infos entre les applications COMPAGNON
 * Fonctionne uniquement entre pages du MÊME site (même origine, ex. bubule83.github.io) et sur le MÊME téléphone.
 * Rien ne passe par un serveur. À copier dans chaque application, puis : <script src="compagnon-bridge.js"></script>
 *
 * Lire les infos publiées par COMPAGNON (si « Échange d'infos » y est activé) :
 *   var d = CompagnonBridge.lire();          // null si absent ou plus à jour (> 15 s)
 *   // d.position = { ligne, pk, pkTexte, distanceVoie, estime, lat, lon, precision }
 *   // d.repertoire = [ { n: 'Nom', t: '06 00 00 00 00' } ]
 *   // d.annonces = { actives, alerte }
 *   CompagnonBridge.surChangement(function (d) { ... });   // appelé à chaque mise à jour
 *
 * Publier les infos de ton application (COMPAGNON peut les importer) :
 *   CompagnonBridge.publier('rptx', { repertoire: [ { n: 'Dupont', t: '0600000000' } ] });
 */
(function (w) {
  var K = 'compagnon:shared', P = 'compagnon:app:', ch = null;
  try { if (w.BroadcastChannel) ch = new BroadcastChannel('compagnon'); } catch (e) {}
  function lire(maxAgeMs) {
    try {
      var d = JSON.parse(localStorage.getItem(K) || 'null');
      if (!d || Date.now() - d.t > (maxAgeMs || 15000)) return null;
      return d;
    } catch (e) { return null; }
  }
  function surChangement(cb) {
    w.addEventListener('storage', function (e) { if (e.key === K) cb(lire()); });
    if (ch) ch.addEventListener('message', function (e) { if (e.data && e.data.source === 'COMPAGNON') cb(e.data); });
  }
  function publier(app, obj) {
    var d = {}; for (var k in obj) d[k] = obj[k];
    d.app = app; d.t = Date.now();
    try { localStorage.setItem(P + app, JSON.stringify(d)); } catch (e) {}
    try { if (ch) ch.postMessage(d); } catch (e) {}
  }
  w.CompagnonBridge = { lire: lire, surChangement: surChangement, publier: publier };
})(window);
