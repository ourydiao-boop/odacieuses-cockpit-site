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
const VERSION = "970163a-202612061646";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-D-a2FkWU.js","/assets/Encaissements-DAApEfEs.js","/assets/ModerationCommunaute-B1Zuud18.js","/assets/PasswordInput-BbstRRMw.js","/assets/PenseePartage-o54iaNCm.js","/assets/ResendConfirmation-C3wR2bPR.js","/assets/admin-WmItfjHK.js","/assets/ai-client-PVXohBlV.js","/assets/ai.functions-BC5cAW3b.js","/assets/astuces-DQO7HtbH.js","/assets/auth-messages-BlaKtRkO.js","/assets/badge-Chlvz0Vv.js","/assets/calendrier-0W2Xsom4.js","/assets/card-B7h_ijTD.js","/assets/cgu-BRDwvdei.js","/assets/charte-DFeioAdf.js","/assets/check-CfAse3zY.js","/assets/chevron-down-Dn-J1kr3.js","/assets/chevron-left-BjlMrNgD.js","/assets/chevron-right-DtTS11Lp.js","/assets/communaute-eMvFHohq.js","/assets/confidentialite-Da03aZ_2.js","/assets/connexion-BWAgwibf.js","/assets/cookies-CxVxIH11.js","/assets/copy-6ZRCHSBW.js","/assets/crm-DstgB-gR.js","/assets/db-B6NRytms.js","/assets/dialog-DNmlsH66.js","/assets/file-text-DedZUqqM.js","/assets/heart-BNxGNdnQ.js","/assets/ia-Dc2dKO39.js","/assets/index-Bb52goW9.js","/assets/index-Bd2c0Ccp.js","/assets/index-Bmh6aPBq.js","/assets/index-CfOZ05S3.js","/assets/index-PTttKWzn.js","/assets/index-eUXTsh8g.js","/assets/informations-legales-DOVE1RgF.js","/assets/input-CmGP9cW8.js","/assets/inscription-CQ-fLkGw.js","/assets/instagram-Dohc3C_W.js","/assets/label-Cy6Pwv72.js","/assets/login-D4HX7wbS.js","/assets/mentions-legales-CfDg6IAT.js","/assets/message-circle-CBfawYVk.js","/assets/mot-de-passe-oublie-Dmx9asJU.js","/assets/motivation-ByMnXb0J.js","/assets/onboarding-BL818a2L.js","/assets/pencil-CHySf5La.js","/assets/phone-Db5x54uh.js","/assets/plan-DH_fHAOf.js","/assets/plus-Df9uEyNy.js","/assets/profil-YV8dIwbg.js","/assets/reset-password-CEVPnCWh.js","/assets/rocket-CeQO1SXO.js","/assets/select-D3tFGo3d.js","/assets/semaine-BOy6DeIp.js","/assets/styles-BPwfkFuq.css","/assets/switch-CUQD8Esf.js","/assets/tabs-CkvNYdZO.js","/assets/templates-BjQ7CtRj.js","/assets/textarea-DN7UNAAZ.js","/assets/todo--P4gxAPR.js","/assets/trash-2-CTLbCLTD.js","/assets/turnstile-BpFshYjw.js","/assets/useMutation-LlscCtVP.js","/assets/user-x-BlgYIQjc.js","/assets/video-Couh6aJH.js","/assets/wand-sparkles-DLjdWnFW.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
