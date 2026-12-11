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
const VERSION = "cb148bb-202612111632";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/Actions-zLpBJO17.js","/assets/CreerNav-BqiyhZVL.js","/assets/Encaissements-DWLvJY1a.js","/assets/Evenements-C9o3m5oL.js","/assets/ModerationCommunaute-ZxT5FIX6.js","/assets/PenseePartage-DxcBkalF.js","/assets/ResendConfirmation-CVK5mw_T.js","/assets/admin-DwJxJp06.js","/assets/ai-client-DtONDy__.js","/assets/ai.functions-B2kZ5fjZ.js","/assets/astuces-BDRm8u5n.js","/assets/auth-messages-B1kOm66V.js","/assets/bienvenue-dvdthK1-.js","/assets/calendar-plus-B_N9d-wh.js","/assets/calendrier-kjMCaF5C.js","/assets/cgu-Lk8OErE9.js","/assets/cgv-z2URvSgh.js","/assets/charte-D66pPgZ4.js","/assets/chevron-left-D7agfwKX.js","/assets/chevron-right-DNHV0lU2.js","/assets/communaute-DgMuBQKG.js","/assets/confidentialite-jjx74Egc.js","/assets/connexion-NZ4DeJwS.js","/assets/cookies-DSEXb1e1.js","/assets/copy-RBlf3KQj.js","/assets/crm-C3jsZIIT.js","/assets/db-Cjb8eXW1.js","/assets/dropdown-menu-BNwgol9n.js","/assets/evenements-CYSx2dJg.js","/assets/heart-DE7Wv6nz.js","/assets/ia-DFzGyLVL.js","/assets/index-BM8v1m8n.js","/assets/index-BZTm3b1R.js","/assets/index-CrD9cSZu.js","/assets/index-fin6zv3Y.js","/assets/informations-legales-BXioaWQ8.js","/assets/inscription-B8KEgktM.js","/assets/instagram-YDMhDpeD.js","/assets/label-C3-3ym6B.js","/assets/login-CTnldVd0.js","/assets/mentions-legales-Cd3NlMjj.js","/assets/mot-de-passe-oublie-BZ_6iaXS.js","/assets/motivation-Cfmkjtd1.js","/assets/onboarding-Ll14T4KP.js","/assets/pencil-2bhPOej_.js","/assets/phone-bdn1lAld.js","/assets/plan-BuXAZJoo.js","/assets/plus-Bht0HM6d.js","/assets/profil-CKtOm4o6.js","/assets/reset-password-z7YZzumr.js","/assets/rocket-DzVDq1eO.js","/assets/search-DvoKc1yc.js","/assets/select-NTL0vRWj.js","/assets/styles-Jx0D5pWj.css","/assets/switch-DIIYI6uj.js","/assets/tabs-CiAFbM2s.js","/assets/templates-CYAlnW9Y.js","/assets/todo-61KFxgkq.js","/assets/turnstile-COU4_Aer.js","/assets/video-hTUc7fuq.js","/assets/wand-sparkles-DdVbBDp_.js","/fonts/dm-sans-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
