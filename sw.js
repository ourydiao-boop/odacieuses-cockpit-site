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
const VERSION = "fb3b90e-202612061800";
const CACHE = `cockpit-${VERSION}`;
const PRECACHE = ["/_shell.html","/assets/CreerNav-D1nTYO1d.js","/assets/Encaissements-D343ep1a.js","/assets/Evenements-CIuuEzaH.js","/assets/Fondatrice-Bhfli3j_.js","/assets/ModerationCommunaute-B7xF8iWa.js","/assets/PasswordInput-CtKDjPaR.js","/assets/PenseePartage-AvTGOSqT.js","/assets/Premium-CpWATSlL.js","/assets/ResendConfirmation-Cs7jR69M.js","/assets/admin-CoCBf2uR.js","/assets/ai-client-I_1sirss.js","/assets/ai.functions-CYAetmHS.js","/assets/astuces-CDqnckFJ.js","/assets/auth-messages-BBAltQVJ.js","/assets/badge-DkxbJ8sV.js","/assets/calendar-plus-BW7Dlx9s.js","/assets/calendrier-DppRLY6J.js","/assets/card-CfDc0Qve.js","/assets/cgu-BrgHokqv.js","/assets/cgv-fqsr48Kv.js","/assets/charte-D1fuNB6O.js","/assets/check-DMIeFwiY.js","/assets/checkbox-B8r6ScKL.js","/assets/chevron-down-DWCxK2EE.js","/assets/chevron-left-PjdTuNil.js","/assets/chevron-right-C70mQjUm.js","/assets/communaute-Bd5y8jjj.js","/assets/confidentialite-Bf3vVZs0.js","/assets/connexion--VDsT7Qh.js","/assets/cookies-DvvKQ9kf.js","/assets/copy-C8saQAyi.js","/assets/crm-C8qASbKL.js","/assets/db-DWa5Rg_y.js","/assets/dialog-rUqBnULs.js","/assets/download-OtoR9X1E.js","/assets/droits-Du5264JM.js","/assets/evenements-icRyXHHu.js","/assets/file-text-C0EUL4Ue.js","/assets/heart-q5iEo-jz.js","/assets/ia-DZFy8uKN.js","/assets/index-BB76qFFU.js","/assets/index-BuK3z_hI.js","/assets/index-C7-yWUeF.js","/assets/index-D6l4vy9t.js","/assets/index-bAEmwe5q.js","/assets/index-ljEYV6du.js","/assets/index-ozKMIJo7.js","/assets/informations-legales-dKdc6uGO.js","/assets/input-CpEEDSUX.js","/assets/inscription-D3USH0TA.js","/assets/instagram--DSGejw3.js","/assets/label-DEkMs9jC.js","/assets/login-DP0ksRXM.js","/assets/mentions-legales-DdkpFvXi.js","/assets/mot-de-passe-oublie-BFgO6q8f.js","/assets/motivation-C6v9tX-V.js","/assets/onboarding-Bc-ysnMY.js","/assets/pencil-Fzk3OrQy.js","/assets/phone-X22LRE5K.js","/assets/plan-4owO8UzC.js","/assets/plus-DY4hXJC7.js","/assets/profil-DkI1lpB3.js","/assets/reset-password-C8b8_RYB.js","/assets/rocket-C44V56K7.js","/assets/select-35W_SLeW.js","/assets/semaine-BOy6DeIp.js","/assets/styles-C-34W_Ea.css","/assets/switch-siB80NRO.js","/assets/tabs-BTxFTvxg.js","/assets/templates-C2iEV1Jg.js","/assets/textarea-D1ny-4zr.js","/assets/todo-QGEQQzQe.js","/assets/trash-2-DPILPA-c.js","/assets/turnstile-XkAQDlJG.js","/assets/useMutation-BcRXz4vZ.js","/assets/user-x-O8xqyDym.js","/assets/video-DOS2nMyT.js","/assets/wand-sparkles-BIYDNOSS.js","/fonts/fraunces-latin-italic.woff","/fonts/fraunces-latin.woff","/fonts/inter-latin.woff","/icons/icon-192.png","/icons/icon-512.png","/apple-touch-icon.png","/manifest.webmanifest"];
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
