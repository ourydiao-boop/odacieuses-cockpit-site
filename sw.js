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
const VERSION = "0bf4164-202612031346";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-DpS9muwt.js","/assets/Encaissements-osnJ3Snp.js","/assets/PasswordInput-BXHGl3XS.js","/assets/PenseePartage-CbAi624v.js","/assets/ResendConfirmation-C7wVue8c.js","/assets/admin-C_FCF6PD.js","/assets/admin-WScHSLnK.js","/assets/ai-client-CjGmJ07M.js","/assets/ai.functions-fZqNdmZ_.js","/assets/astuces-BvBb--oa.js","/assets/auth-messages-DsbHoUN8.js","/assets/badge-CNOnkmIF.js","/assets/calendrier-C_yndTBI.js","/assets/card-2Cn5OwwJ.js","/assets/check-Dmlcj966.js","/assets/chevron-down-BetBb8E2.js","/assets/chevron-right-CuYLOMn2.js","/assets/communaute-rEyBb3OG.js","/assets/connexion-DXjDsbRS.js","/assets/copy-Bk-6vVY3.js","/assets/crm-DhXfn6Bx.js","/assets/db-CQkpjV-g.js","/assets/dialog-z4FG0R-H.js","/assets/heart-B5PNag58.js","/assets/ia-CnTMt1gj.js","/assets/index-BMCada9F.js","/assets/index-CBUjliRo.js","/assets/index-DCyr8-rH.js","/assets/index-DNyU6Z6m.js","/assets/input-D8NqCbnh.js","/assets/inscription-DxQxTwlI.js","/assets/instagram-DFYSgVHE.js","/assets/label-P4ZXvSwO.js","/assets/login-BP4ye_zM.js","/assets/message-circle-C-F9XG45.js","/assets/mot-de-passe-oublie-BYBM8LWO.js","/assets/motivation-CweYRm3V.js","/assets/onboarding-E2oDECpO.js","/assets/pencil-bhFBQWrm.js","/assets/phone-D5DQz5PL.js","/assets/plan-C-ML-9oZ.js","/assets/plus-Blvp1HdI.js","/assets/profil-B2toaXXT.js","/assets/reset-password-1f_o9Kdz.js","/assets/rocket-DAe-2j2c.js","/assets/select-CBcV-AS5.js","/assets/semaine-BOy6DeIp.js","/assets/styles-C221_llp.css","/assets/switch-OgQ-Qr2y.js","/assets/tabs-DiZREjfV.js","/assets/templates-DdeFsdtZ.js","/assets/textarea-BWVfp_lF.js","/assets/todo-DgIVk5Q4.js","/assets/trash-2-DCyHwSu_.js","/assets/useMutation-DsFj--Xw.js","/assets/video-BP5IV1GZ.js","/assets/wand-sparkles-19wStaRp.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
