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
const VERSION = "3b6ca6e-202612111433";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/Actions-CTvZ3jH3.js","/assets/CreerNav-DO-LSX6d.js","/assets/Encaissements-HBTmwpHU.js","/assets/Evenements-BKPu1Y2b.js","/assets/ModerationCommunaute-CSs43Bou.js","/assets/PenseePartage-BOMGIWzj.js","/assets/ResendConfirmation-CUAmfOk7.js","/assets/admin-C-gdVTV4.js","/assets/ai-client-C2U0dhHk.js","/assets/ai.functions-dU0sDxoE.js","/assets/astuces-BRU7AmpP.js","/assets/auth-messages-H6Qk8F-a.js","/assets/bienvenue-Djg8pvKX.js","/assets/calendar-plus-x3XMokCm.js","/assets/calendrier-CFq98YPE.js","/assets/cgu-CV4VFN2O.js","/assets/cgv-Bi6cSxBT.js","/assets/charte-BAYunDgV.js","/assets/chevron-left-QEOFlUM2.js","/assets/chevron-right-_zTohxFF.js","/assets/communaute-DQpa8YFM.js","/assets/confidentialite-RfNNhe93.js","/assets/connexion-SKo374GM.js","/assets/cookies-BWL64hVX.js","/assets/copy-DuWGEH3q.js","/assets/crm-sWhadhBx.js","/assets/db-CR-jhQ71.js","/assets/dropdown-menu-BNRQ3vsw.js","/assets/evenements-6yNwbMm7.js","/assets/heart-C9hiWOWu.js","/assets/ia-BVYLvDNA.js","/assets/index-CgR3fXlG.js","/assets/index-CqaV1btK.js","/assets/index-DNlvc2OA.js","/assets/index-DilAqCbm.js","/assets/informations-legales-BJcwolNA.js","/assets/inscription-BVKrczF2.js","/assets/instagram-juJUg0QA.js","/assets/label-FpGmGKhu.js","/assets/login-I49gzUbY.js","/assets/mentions-legales-Bb86JQeb.js","/assets/mot-de-passe-oublie-BQnc9zwH.js","/assets/motivation-DRwBPJN_.js","/assets/onboarding-C80o12fY.js","/assets/pencil-BEZbDKh6.js","/assets/phone-D23H51Fj.js","/assets/plan-Zd1dWaBD.js","/assets/plus-DKiNAcqA.js","/assets/profil-YynZ1vp1.js","/assets/reset-password-DlNtxYNN.js","/assets/rocket-DWM_sUIM.js","/assets/search-KxaOVLC3.js","/assets/select-CULAnWj5.js","/assets/styles-ehHYpaot.css","/assets/switch-C_dFuCcN.js","/assets/tabs-CgXBd0rV.js","/assets/templates-BQUXaG7e.js","/assets/todo-B0fRZGaA.js","/assets/turnstile-CmwDg42Q.js","/assets/video-qjfUqDlb.js","/assets/wand-sparkles-EG2KXkTN.js","/fonts/dm-sans-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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

// V2.0 : notifications push (Web Push). Le contenu est court et ne contient aucune donnée business.
self.addEventListener("push", (event) => {
  let d = { titre: "Les Odacieuses", corps: "", lien: "/" };
  try {
    d = { ...d, ...(event.data ? event.data.json() : {}) };
  } catch {
    /* charge utile illisible : notification générique */
  }
  event.waitUntil(
    self.registration.showNotification(d.titre, {
      body: d.corps,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { lien: typeof d.lien === "string" && d.lien.startsWith("/") ? d.lien : "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const lien = (event.notification.data && event.notification.data.lien) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fenetres) => {
      for (const f of fenetres) {
        if ("focus" in f) {
          f.navigate(lien);
          return f.focus();
        }
      }
      return self.clients.openWindow(lien);
    }),
  );
});
