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
const VERSION = "fabf73f-202612071505";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-DpA1Yvje.js","/assets/Encaissements-Bz3pggP-.js","/assets/Evenements-BLanRAvN.js","/assets/Fondatrice-DMI8v0Dh.js","/assets/ModerationCommunaute-CQsSdXch.js","/assets/PasswordInput-ClA9RLqo.js","/assets/PenseePartage-916Zo4-W.js","/assets/Premium-vBr1rX3W.js","/assets/ResendConfirmation-DUODZ-Ty.js","/assets/admin-BN6TeRsl.js","/assets/ai-client-C9FKNWIE.js","/assets/ai.functions-DswiMJ9-.js","/assets/astuces-Bujq88pi.js","/assets/auth-messages-CaWdCcFb.js","/assets/badge-Ch6ozONy.js","/assets/calendar-plus-DOWArMR1.js","/assets/calendrier-DVftqTTY.js","/assets/card-iAQqa6P_.js","/assets/cgu-Dao7r1vc.js","/assets/cgv-sOWKQlQy.js","/assets/charte-CH_uAQU9.js","/assets/check-DgSmEHMI.js","/assets/checkbox-DS0rr8Go.js","/assets/chevron-down-B_8z50RN.js","/assets/chevron-left-DGGDOSVc.js","/assets/chevron-right-DR4WuTnB.js","/assets/communaute-ATf76Qmx.js","/assets/confidentialite-kiEr0TNP.js","/assets/connexion-Dk25sLRr.js","/assets/cookies-BEza8Ib9.js","/assets/copy-Bi5zw11k.js","/assets/crm-BMheBIBS.js","/assets/db-y0Q9q1lq.js","/assets/dialog-B43RxWNZ.js","/assets/download-BKRm6BjC.js","/assets/droits-vf_weVnr.js","/assets/evenements-BJ-m-ydb.js","/assets/file-text-NzeWBjvy.js","/assets/heart-CMe_IEna.js","/assets/ia-Cpuq82cl.js","/assets/index-B-4F17x3.js","/assets/index-BM9VTzzq.js","/assets/index-C-hpsfXY.js","/assets/index-Cmh_yljK.js","/assets/index-DAs6WaGm.js","/assets/index-Koes6qLS.js","/assets/index-kQUOQTLs.js","/assets/informations-legales-DS6ujQX-.js","/assets/input-CCVwP-Sw.js","/assets/inscription-Bryrgjfc.js","/assets/instagram-JiEJGiZB.js","/assets/label-wBJdr-os.js","/assets/login-CDQDVhud.js","/assets/mentions-legales-BXh4nH3T.js","/assets/mot-de-passe-oublie-Cs770Xkj.js","/assets/motivation-BfIPhGbR.js","/assets/onboarding-B0K2z4Sw.js","/assets/pencil-CgB2DusK.js","/assets/phone-K6Yjq4OF.js","/assets/plan-DU0GQInz.js","/assets/plus-BEwOs64z.js","/assets/profil-D5LsKY-O.js","/assets/reset-password-B7f4l0fj.js","/assets/rocket-DCiwPwHr.js","/assets/select-CJeQ0cA9.js","/assets/semaine-BOy6DeIp.js","/assets/styles-C-34W_Ea.css","/assets/switch-DDFyyJOU.js","/assets/tabs-B5kgJlXd.js","/assets/templates-CdfkNkyj.js","/assets/textarea-CIOORomw.js","/assets/todo-W0pca9-3.js","/assets/trash-2-BD2IiDBx.js","/assets/turnstile-NRM4kQrX.js","/assets/useMutation-tqK20_Yq.js","/assets/user-x-WiCfnNE3.js","/assets/video-D3tJEobS.js","/assets/wand-sparkles-eapWcXAb.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
