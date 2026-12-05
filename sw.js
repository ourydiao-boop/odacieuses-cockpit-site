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
const VERSION = "60e335d-202612052130";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-CFBZwI-H.js","/assets/Encaissements-D5D8bU3B.js","/assets/ModerationCommunaute-C2o-UKaL.js","/assets/PasswordInput-BQIcZYM1.js","/assets/PenseePartage-DGankbNL.js","/assets/ResendConfirmation--AH9JLSj.js","/assets/admin-Cw7IDAnH.js","/assets/ai-client-C0UOOFXp.js","/assets/ai.functions-BiR8iY0G.js","/assets/astuces-Piq1UN8C.js","/assets/auth-messages-PfEwDwlo.js","/assets/badge-ESdDrkNf.js","/assets/calendrier-Dr6grTBa.js","/assets/card-DuIitnlI.js","/assets/cgu-BOdQeEtR.js","/assets/charte-bOQ3Ib6d.js","/assets/check-DD-qmQ78.js","/assets/chevron-down-DSRDu_xR.js","/assets/chevron-left-GPzqPI3O.js","/assets/chevron-right-D9a8YeHc.js","/assets/communaute-CmLLm2-m.js","/assets/confidentialite-BQHCgo9t.js","/assets/connexion-HhzGaCtm.js","/assets/cookies-Mj_NZGay.js","/assets/copy-DiiUA1dG.js","/assets/crm-Bq46me4b.js","/assets/db-BjQX7lMy.js","/assets/dialog-sPZjsgnM.js","/assets/file-text-C9hth9EW.js","/assets/heart-BFGmUwCj.js","/assets/ia-KL2FOZiX.js","/assets/index-71Qz1Gfx.js","/assets/index-Blyugq71.js","/assets/index-BzN0yTT3.js","/assets/index-C-h3z8DA.js","/assets/index-CWVqZpRX.js","/assets/index-iwPENzEe.js","/assets/informations-legales-CoAcAfD5.js","/assets/input-Dg2HZObx.js","/assets/inscription-D18DNsYi.js","/assets/instagram-D3pmZvcl.js","/assets/label-DSX0Vt_N.js","/assets/login-C1logv72.js","/assets/mentions-legales-PjsDkcC-.js","/assets/message-circle-Dh33Mm4M.js","/assets/mot-de-passe-oublie-B-Vebtlq.js","/assets/motivation-DAog9LG0.js","/assets/onboarding-r0zMZyCr.js","/assets/pencil-eg3yVhLd.js","/assets/phone-HweygCqr.js","/assets/plan-9CZBpPSu.js","/assets/plus-BdkDDfkb.js","/assets/profil-Dj-nxUX2.js","/assets/reset-password-Du5Iv9e2.js","/assets/rocket-iHyoQjZ-.js","/assets/select-BwqazG8W.js","/assets/semaine-BOy6DeIp.js","/assets/styles-BPwfkFuq.css","/assets/switch-SVb1sBhD.js","/assets/tabs-CWkmI5wC.js","/assets/templates-D7iDpzNA.js","/assets/textarea-Ch-ApQK9.js","/assets/todo-DdqY_NVd.js","/assets/trash-2-C8s6-zNm.js","/assets/useMutation-BEeYEaMj.js","/assets/user-x-DCD2IDZn.js","/assets/video-BVWStbiG.js","/assets/wand-sparkles-DNXuW_2i.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
