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
const VERSION = "48b1dc8-202612061731";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-D_2nE1_f.js","/assets/Encaissements-DWW_CNeV.js","/assets/ModerationCommunaute-C2b9mLw1.js","/assets/PasswordInput-BujBavoz.js","/assets/PenseePartage-Fs3IqOgY.js","/assets/ResendConfirmation-BnquZ7CI.js","/assets/admin-Cami8T2C.js","/assets/ai-client-JFklYOz8.js","/assets/ai.functions-boWaH3lq.js","/assets/astuces-D_Tug8wi.js","/assets/auth-messages-Cu4ae7Tw.js","/assets/badge-Bln-BgrN.js","/assets/calendrier-CX-7SVQR.js","/assets/card-Dh0P5yoQ.js","/assets/cgu-DNWhT6Oc.js","/assets/charte-CIxTAcQt.js","/assets/check-nwzJNQvl.js","/assets/chevron-down-BTN_G6Zx.js","/assets/chevron-left-PGUYqbJL.js","/assets/chevron-right-DD9dBgoQ.js","/assets/communaute-6eNVT1Cp.js","/assets/confidentialite-B8W6bmzu.js","/assets/connexion-CUwkekRS.js","/assets/cookies-DeQWpxo2.js","/assets/copy-CM5VE3Wt.js","/assets/crm-BkSmw3VS.js","/assets/db-5hcoD5kl.js","/assets/dialog-CR0Oe4mN.js","/assets/file-text-DCD9ptXf.js","/assets/heart-s0tkuIua.js","/assets/ia-DRfhzP68.js","/assets/index-Bg5ndCfQ.js","/assets/index-C5i183VM.js","/assets/index-CNUVoSuW.js","/assets/index-Cm4ZinP6.js","/assets/index-D68HOqcR.js","/assets/index-DBugM4wA.js","/assets/informations-legales-ta8qYdQt.js","/assets/input-n2Ld75j6.js","/assets/inscription-Bj6OUzkf.js","/assets/instagram-VGt0uN5r.js","/assets/label-CnOf6zpj.js","/assets/login-74_19_6J.js","/assets/mentions-legales-Dm9oHV3f.js","/assets/message-circle-evLq8ByI.js","/assets/mot-de-passe-oublie-Bs4UnO9V.js","/assets/motivation-C2RaZOl3.js","/assets/onboarding-BseDmYnP.js","/assets/pencil-BvsiXm3b.js","/assets/phone-PuhvGzwC.js","/assets/plan-BITNt5jm.js","/assets/plus-Dk9NJxnf.js","/assets/profil-D24lDsZ6.js","/assets/reset-password-Bp1putN6.js","/assets/rocket-DFNpDkFM.js","/assets/select-BKf6aQpA.js","/assets/semaine-BOy6DeIp.js","/assets/styles-BPwfkFuq.css","/assets/switch-_mGxsc1y.js","/assets/tabs-NCuMA_uD.js","/assets/templates-DwINkM-l.js","/assets/textarea-_k2ejtKm.js","/assets/todo-C_RrpTBm.js","/assets/trash-2-Ba3EJXVS.js","/assets/turnstile-CN0bsW_a.js","/assets/useMutation-D8y8LMgw.js","/assets/user-x-DM5quxLB.js","/assets/video--phEc_11.js","/assets/wand-sparkles-D2gbLUjb.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
