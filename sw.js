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
const VERSION = "e494f89-202612051828";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-BR8ZfcI6.js","/assets/Encaissements-17ix8YYl.js","/assets/PasswordInput-3BkhA2vA.js","/assets/PenseePartage-uYu3VoJu.js","/assets/ResendConfirmation-CX8nPye1.js","/assets/admin-CSoOquTr.js","/assets/admin-CsOstjsC.js","/assets/ai-client-DrZcGZcC.js","/assets/ai.functions-W71Au_Xb.js","/assets/astuces-Dcf1vMDK.js","/assets/auth-messages-D3VQoGlS.js","/assets/badge-TzyI2e_E.js","/assets/calendrier-DtM0qaGG.js","/assets/card-CUStuHRC.js","/assets/check-Cu0-Tu1s.js","/assets/chevron-down-CLtfx3KX.js","/assets/chevron-right-qcBX3pfI.js","/assets/communaute-B8L-3QOc.js","/assets/connexion-uwPf5E3a.js","/assets/copy-DNqxgqfT.js","/assets/crm-5rX8aDya.js","/assets/db-Dbb2lrY0.js","/assets/dialog-BQJ3_DoF.js","/assets/heart-CALlDELP.js","/assets/ia-DX_cQfr0.js","/assets/index-Co8F2dKw.js","/assets/index-CtrYutQl.js","/assets/index-DTm1-Sx-.js","/assets/index-tpguKr48.js","/assets/input-2WG3HIMx.js","/assets/inscription-4kx1d5Ue.js","/assets/instagram-C_3ZaJeJ.js","/assets/label-DIzsgf_B.js","/assets/login-p3SjcciI.js","/assets/message-circle-BhcvZLDL.js","/assets/mot-de-passe-oublie-DDCsiZCm.js","/assets/motivation-CErkeItr.js","/assets/onboarding-C1VSdscp.js","/assets/pencil-BwXYrVTF.js","/assets/phone-DAFHd9Sq.js","/assets/plan-CpX05jHm.js","/assets/plus-CZanK5xs.js","/assets/profil-HQZ-K2Yu.js","/assets/reset-password-BHAob_Hc.js","/assets/rocket-BKp0wObV.js","/assets/select-DyMYcMKf.js","/assets/semaine-BOy6DeIp.js","/assets/styles-C221_llp.css","/assets/switch-DzEJo-q0.js","/assets/tabs-CVOf-dmU.js","/assets/templates-RmD0l0rv.js","/assets/textarea-DVUdrTVs.js","/assets/todo-Bf5TZEgn.js","/assets/trash-2-DUh1tntJ.js","/assets/useMutation-BCx4-bNn.js","/assets/video-CLf-A-0v.js","/assets/wand-sparkles-C6bhr-Xq.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
