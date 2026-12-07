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
const VERSION = "21c331a-202612071315";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-BI-gFv_A.js","/assets/Encaissements-dS9QJeaw.js","/assets/Evenements-DkYyD1B0.js","/assets/Fondatrice-Cqo9eNJa.js","/assets/ModerationCommunaute-CusO5Oak.js","/assets/PasswordInput-DpLVtoQt.js","/assets/PenseePartage-BIzYZXS7.js","/assets/Premium-CBMllFkd.js","/assets/ResendConfirmation-D9EG_S2G.js","/assets/admin-B5luuMiq.js","/assets/ai-client-RiOmEGDK.js","/assets/ai.functions-DUtzUv4t.js","/assets/astuces-JhmpLUfv.js","/assets/auth-messages-DiGR5lfu.js","/assets/badge-CPV-17uo.js","/assets/calendar-plus-B3l_OZzs.js","/assets/calendrier-BJO6JBQA.js","/assets/card-BwQoFHau.js","/assets/cgu-BJvE3EOy.js","/assets/cgv-BML3t30f.js","/assets/charte-Beju__Ww.js","/assets/check-DCqKUYMS.js","/assets/checkbox-yrQpr0CI.js","/assets/chevron-down-BfPkIUHd.js","/assets/chevron-left-CSDHPu80.js","/assets/chevron-right-DYNBRN_-.js","/assets/communaute-DRkJ5sl2.js","/assets/confidentialite-C17-wDtm.js","/assets/connexion-DE88oDt2.js","/assets/cookies-D4vyW77C.js","/assets/copy-ChhdWCoe.js","/assets/crm-D-xhiUUx.js","/assets/db-B3BypUNA.js","/assets/dialog-CZSS8KMw.js","/assets/download-i-qq08IM.js","/assets/droits-BnyN4UdN.js","/assets/evenements-Hr_Bw23t.js","/assets/file-text-BZHKfEu9.js","/assets/heart-DLo8sbYM.js","/assets/ia-DBPThgT0.js","/assets/index-2fCNduiM.js","/assets/index-BPyIqYgd.js","/assets/index-D9wRlYVk.js","/assets/index-Dc0bausw.js","/assets/index-Dx1SHMi6.js","/assets/index-Vw-8Nmv0.js","/assets/index-ad-uAjZx.js","/assets/informations-legales-BPveMbV7.js","/assets/input-DotOEAyn.js","/assets/inscription-CXiIOKSF.js","/assets/instagram-CcUMsJRP.js","/assets/label-DS2N80vg.js","/assets/login-DAUwqTpX.js","/assets/mentions-legales-5AZ1mlDL.js","/assets/mot-de-passe-oublie-BIVXfrYa.js","/assets/motivation-DOBxMK4-.js","/assets/onboarding-Ds09KY-n.js","/assets/pencil-Dz5OwPOr.js","/assets/phone-HyPXMUD-.js","/assets/plan-DMjL-ReO.js","/assets/plus-BSZTEKdA.js","/assets/profil-BYPEiR8p.js","/assets/reset-password-BWINDfPL.js","/assets/rocket-CZ2pDx3W.js","/assets/select-BTi6-5El.js","/assets/semaine-BOy6DeIp.js","/assets/styles-C-34W_Ea.css","/assets/switch-BeXh1luc.js","/assets/tabs-CPZdZql4.js","/assets/templates-C3cefHP-.js","/assets/textarea-BLYSGKXE.js","/assets/todo-DRjbjui5.js","/assets/trash-2-DowdNgB7.js","/assets/turnstile-DJ4TOWgT.js","/assets/useMutation-D4dGMs4P.js","/assets/user-x-COPhT3oV.js","/assets/video-CrufIMx2.js","/assets/wand-sparkles-d8p2r4DE.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
