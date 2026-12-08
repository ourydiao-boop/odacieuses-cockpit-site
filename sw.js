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
const VERSION = "dda4b30-202612081427";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/Actions-PRyBMpIW.js","/assets/CreerNav-D2oqRz5T.js","/assets/Encaissements-CL-uJvzw.js","/assets/Evenements-CYgrDTKT.js","/assets/ModerationCommunaute-k84PBaL7.js","/assets/PenseePartage-CppDe515.js","/assets/ResendConfirmation-Dms8xzy6.js","/assets/admin-DoszRwlt.js","/assets/ai-client-BCwqOo-1.js","/assets/ai.functions-umoeacSP.js","/assets/astuces-m8mNcD1W.js","/assets/auth-messages-B2w60cvM.js","/assets/bienvenue-B2oSkWeR.js","/assets/calendar-plus-CQpo12vx.js","/assets/calendrier-CyaQ4N1t.js","/assets/cgu-ChjB3Xld.js","/assets/cgv-CvPbEiYf.js","/assets/charte-DW_4dvu3.js","/assets/chevron-left-BMNZBLOJ.js","/assets/chevron-right-ef9DxHb3.js","/assets/communaute-iZ_naNVR.js","/assets/confidentialite-BYLUN3FA.js","/assets/connexion-ax2EJGeN.js","/assets/cookies-SdBVIo9K.js","/assets/copy-Ds5SoWkn.js","/assets/crm-Bhxcy6yG.js","/assets/db-L3cT9pYs.js","/assets/dropdown-menu-BZqeVSHy.js","/assets/evenements-B9iSfZV5.js","/assets/heart-Blsi7n4M.js","/assets/ia-jsjP-7w9.js","/assets/index-D5C37-co.js","/assets/index-D6Eqxiui.js","/assets/index-DCY26GaX.js","/assets/index-DSsf7S9U.js","/assets/informations-legales-CK4LIP7N.js","/assets/inscription-Dg2r3Oo0.js","/assets/instagram-UKIZdR2G.js","/assets/label-wC0lH5JG.js","/assets/login-B4uEcxWB.js","/assets/mentions-legales-DP2s0THT.js","/assets/mot-de-passe-oublie-B2X1-rwq.js","/assets/motivation-9-tYspRv.js","/assets/onboarding-CKXXA2Qx.js","/assets/pencil-0QeqRogh.js","/assets/phone-C9maONPo.js","/assets/plan-CSCh_aPf.js","/assets/plus-aCJ8cY5n.js","/assets/profil-Bv4A87u9.js","/assets/reset-password-C7HJJsFm.js","/assets/rocket-BJ39scba.js","/assets/search-Cij19yda.js","/assets/select-DLPULIyl.js","/assets/styles-BzQ-uUcc.css","/assets/switch-CgQ_VeXH.js","/assets/tabs-BuOb2i-n.js","/assets/templates-DYXhXqrS.js","/assets/todo-BOmVMWkd.js","/assets/turnstile-DjoHrqzT.js","/assets/video-zqUUs_qb.js","/assets/wand-sparkles-DIHrx23F.js","/fonts/dm-sans-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
