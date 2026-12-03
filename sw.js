/* Service worker du Cockpit des Odacieuses (DEPLOY-01).
 * Généré à la publication par scripts/pwa/construire-sw.mjs (version et liste des fichiers insérées).
 *
 * Règles :
 *  - Seuls les fichiers de l'application (même origine, GET) passent par le cache : code, styles, polices, icônes.
 *  - Aucune requête vers Supabase (données, comptes, fichiers, IA) n'est interceptée ni mise en cache :
 *    aucune donnée personnelle n'est stockée par ce service worker, quel que soit le compte connecté.
 *  - Pages : réseau d'abord (toujours la dernière version en ligne), coquille en cache seulement hors connexion.
 *  - Fichiers versionnés (/assets/…) : cache d'abord (leur nom change à chaque version).
 *  - Mise à jour : la nouvelle version s'active tout de suite ; l'application propose de recharger.
 * Désactivation : voir docs/pwa.md (fichier sw.js « kill switch »).
 */
const VERSION = "86ce803-202612030949";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-BGYOdNNw.js","/assets/Encaissements-C2lsk6c9.js","/assets/PasswordInput-eoJbmHcQ.js","/assets/PenseePartage-6Fsytpyp.js","/assets/ResendConfirmation-CFEipggN.js","/assets/admin-ComDeB7P.js","/assets/admin-vRr9VoL7.js","/assets/ai-client-DefMzzPJ.js","/assets/ai.functions-mDFV9B_C.js","/assets/astuces-CoozNB-c.js","/assets/auth-messages-BMYltC42.js","/assets/badge-Dbbb6Ct3.js","/assets/calendrier-D0dE6pCe.js","/assets/card-DhhOT5Je.js","/assets/check-DvJzZ9hZ.js","/assets/chevron-down-CODu87Wb.js","/assets/chevron-right-C2OQOyKo.js","/assets/communaute-B8oR8wYH.js","/assets/connexion-CJ6NYVpn.js","/assets/copy-BdhHRAaE.js","/assets/crm-CP3rWEvl.js","/assets/db-91Q1p0dA.js","/assets/dialog-C42VF66H.js","/assets/heart-Cxw3VawQ.js","/assets/ia-BmUie39S.js","/assets/index-BkBsg8Df.js","/assets/index-BzC07q-g.js","/assets/index-CzgGd5Wa.js","/assets/index-DpKVb6IJ.js","/assets/input-CEepjv_s.js","/assets/inscription-iDME9S5t.js","/assets/instagram-BLbHfDMM.js","/assets/label-Bsldd7_2.js","/assets/login-Ldiib-3T.js","/assets/message-circle-Di8XvHFJ.js","/assets/mot-de-passe-oublie-C-NpuufO.js","/assets/motivation-DPdm3Vjx.js","/assets/onboarding-9UGu43Mv.js","/assets/pencil-Cz8rsJgL.js","/assets/phone-DQcPQJ7J.js","/assets/plan-BRnIjoh9.js","/assets/plus-B-3-Tsvp.js","/assets/profil-3a-iH4jx.js","/assets/reset-password-BDSUzpWs.js","/assets/rocket-Sk3LBnum.js","/assets/select-C-4NRiCe.js","/assets/semaine-BOy6DeIp.js","/assets/styles-DsUce7Fr.css","/assets/switch-BYxccYXR.js","/assets/tabs-1J7ynJWP.js","/assets/templates-oW1sr2CE.js","/assets/textarea-azRnCofF.js","/assets/todo-h9785z2o.js","/assets/trash-2-zIZoAjmw.js","/assets/useMutation-D7fskIlp.js","/assets/video-CDvXyTCU.js","/assets/wand-sparkles-BMHvcQcX.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
const STATIQUES = /^\/(assets|fonts|icons)\//;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("cockpit-") && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "VERSION") event.source?.postMessage({ version: VERSION });
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase et tout service tiers : jamais interceptés

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() =>
        caches.match("/_shell.html", { cacheName: CACHE }).then((r) => r || Response.error()),
      ),
    );
    return;
  }

  if (STATIQUES.test(url.pathname) || url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      caches.match(req, { cacheName: CACHE }).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && res.type === "basic") {
              const copie = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copie));
            }
            return res;
          }),
      ),
    );
  }
});
