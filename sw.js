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
const VERSION = "b4271cb-202612031308";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-l8ZTGFG-.js","/assets/Encaissements-Btv0YZHN.js","/assets/PasswordInput-BrmooITB.js","/assets/PenseePartage-B7M1mBoE.js","/assets/ResendConfirmation-DjgHgPPd.js","/assets/admin-BlrJJgCp.js","/assets/admin-CPlRrhsd.js","/assets/ai-client-BwUwURHz.js","/assets/ai.functions-CQjH8bfc.js","/assets/astuces-BCdTG5Y6.js","/assets/auth-messages-D-8_5KcO.js","/assets/badge-CCQnfZNd.js","/assets/calendrier-CYmV3kvG.js","/assets/card-Ch0HkDhm.js","/assets/check-B6FWaYjg.js","/assets/chevron-down-BUpYKRf9.js","/assets/chevron-right-DEWHKdw6.js","/assets/communaute-Bc0e0Axj.js","/assets/connexion-DAJjyc18.js","/assets/copy-777upm8_.js","/assets/crm-BPPFnxJr.js","/assets/db-KJ4ftJZm.js","/assets/dialog-DHTgf8iw.js","/assets/heart-BA6DDsYz.js","/assets/ia-CrzN5lDr.js","/assets/index-BHYju-7q.js","/assets/index-Dnxcr6ZT.js","/assets/index-GTcIU1bb.js","/assets/index-Xs7R-o5P.js","/assets/input-CzQxos7r.js","/assets/inscription-CE46UAKl.js","/assets/instagram-D8XNQC2_.js","/assets/label-hVKHcKK0.js","/assets/login-DHtVbD_G.js","/assets/message-circle-DJR611IE.js","/assets/mot-de-passe-oublie-w57Pthv8.js","/assets/motivation-BjdFiuf_.js","/assets/onboarding-BubxdYSp.js","/assets/pencil-D1oPEDvv.js","/assets/phone-BNk78-2M.js","/assets/plan-B_q85s2b.js","/assets/plus-FY0L0MyA.js","/assets/profil-BgHOGImF.js","/assets/reset-password-C2U0-Rdh.js","/assets/rocket-2564a8Nh.js","/assets/select-pd_Zq1WK.js","/assets/semaine-BOy6DeIp.js","/assets/styles-DsUce7Fr.css","/assets/switch-CkHqADXZ.js","/assets/tabs-DHsM86B8.js","/assets/templates-ixtBPctT.js","/assets/textarea-D5_AQ5Xo.js","/assets/todo-Dk7cT2Cy.js","/assets/trash-2-YsftCQOI.js","/assets/useMutation-BobaTHKK.js","/assets/video-BgB_QMGV.js","/assets/wand-sparkles-lGDNoYFz.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
