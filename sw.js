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
const VERSION = "2cd9a13-202612081103";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-CnO4Th5r.js","/assets/Encaissements-CskdCOzh.js","/assets/Evenements-BH87KrE8.js","/assets/Fondatrice-DZVA6FLj.js","/assets/ModerationCommunaute-IirdcH73.js","/assets/PasswordInput-wsQijhHc.js","/assets/PenseePartage-Dx3g_ttI.js","/assets/Premium-C7GDJvkq.js","/assets/ResendConfirmation-C0B7pxcb.js","/assets/admin-CSsp6ZDw.js","/assets/ai-client-CXZXwVew.js","/assets/ai.functions-DgoMUOWD.js","/assets/astuces-wBv6aAAB.js","/assets/auth-messages-CFB01ODE.js","/assets/badge-B8mlLeHM.js","/assets/calendar-plus-BaDD9GJb.js","/assets/calendrier-CF9h_7qU.js","/assets/card-D2L5JVaz.js","/assets/cgu-0AkQMWFG.js","/assets/cgv-261O6qgR.js","/assets/charte-qtLeKQ4z.js","/assets/check-DJAXDyuQ.js","/assets/checkbox-DpRVxtRn.js","/assets/chevron-down-BYt7XHba.js","/assets/chevron-left-CRg3YOgX.js","/assets/chevron-right-BNMYt_v9.js","/assets/communaute-C3P4Q-Tp.js","/assets/confidentialite-BdYcYXY6.js","/assets/connexion-DVUSsh7Q.js","/assets/cookies-BFr0dkrC.js","/assets/copy-f41DUul4.js","/assets/crm-Bi1Ke6TG.js","/assets/db-BjK6OWuO.js","/assets/dialog-CgyY3MB7.js","/assets/download-DfiaELsK.js","/assets/droits-DfY3mVog.js","/assets/evenements-D-werbmv.js","/assets/file-text-DWMZKpzX.js","/assets/heart-BAX_d4cO.js","/assets/ia-DfAj2Ci_.js","/assets/index-5nqqy6Wx.js","/assets/index-B--3wRy3.js","/assets/index-BNdkapNB.js","/assets/index-CJjOFWga.js","/assets/index-D18KmrSD.js","/assets/index-Dfr20Vp-.js","/assets/index-M5-1Il4F.js","/assets/informations-legales-QUv0M6Ep.js","/assets/input-B3SdQLgt.js","/assets/inscription-LTAV2eUg.js","/assets/instagram-m2x6Fqqe.js","/assets/label-DqtSUKV5.js","/assets/login-DQpWAwy6.js","/assets/mentions-legales-iO0CJebF.js","/assets/mot-de-passe-oublie-CpwsDeSj.js","/assets/motivation-dvmn3Owm.js","/assets/onboarding-CuDhBSoj.js","/assets/pencil-BfQL11sH.js","/assets/phone-RoA03RFV.js","/assets/plan-_SK8Bk6b.js","/assets/plus-CroyrPSA.js","/assets/profil-D-z2SOe8.js","/assets/reset-password-C2ABUg8q.js","/assets/rocket-Bg0CmEfN.js","/assets/select-BsbeYvGJ.js","/assets/semaine-BOy6DeIp.js","/assets/styles-CS1lt5z_.css","/assets/switch-P6_zx0Ne.js","/assets/tabs-BqplqVsg.js","/assets/templates-1kDBPvRR.js","/assets/textarea-DscsZjxT.js","/assets/todo-DKoaUnYq.js","/assets/trash-2-x8tOvkCz.js","/assets/turnstile-D5nza7MO.js","/assets/useMutation-C8NyjVZM.js","/assets/user-x-C9cazFxY.js","/assets/video-EKt9jJee.js","/assets/wand-sparkles-DfTDpf0K.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
