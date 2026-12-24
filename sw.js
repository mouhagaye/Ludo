// Demande toujours la page au site : le joueur a la dernière version dès sa sortie.
// Si internet est trop lent ou absent, la dernière page gardée ouvre le jeu. Android l'exige aussi pour proposer l'installation.
const PAGE = "ludo-page", PATIENCE = 5000;
addEventListener("install", () => skipWaiting());
addEventListener("activate", event => event.waitUntil(clients.claim()));

const offline = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ludo</title>
<body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:#0F3D2E;color:#fff;font:600 20px system-ui,sans-serif;text-align:center">
Pas d'internet.<button onclick="location.reload()" style="border:0;border-radius:14px;padding:16px 32px;background:#FCD116;color:#1E2B12;font:inherit">Réessayer</button>`;

addEventListener("fetch", event => {
  const request = event.request, url = new URL(request.url);
  // Les morceaux du jeu ne changent jamais de contenu : la page s'en occupe elle-même.
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/Build/")) return;
  event.respondWith(answer(event, request, url));
});

async function answer(event, request, url) {
  const store = await caches.open(PAGE).catch(() => null);
  // Un lien d'invitation (?partie=...) ouvre la même page.
  const name = url.origin + url.pathname;
  const kept = store && await store.match(name).catch(() => null);
  // Un GIF ne change jamais : une fois arrivé, il ne redemande rien à internet.
  if (kept && url.pathname.endsWith(".gif")) return kept;
  // L'adresse et pas la demande elle-même : sinon Chrome peut rendre sa vieille copie de la page.
  const fresh = fetch(url.href, { cache: "no-cache" }).then(async response => {
    if (response.ok && !response.redirected && store) await store.put(name, response.clone()).catch(() => {});
    return response;
  });
  event.waitUntil(fresh.catch(() => {}));
  try {
    if (!kept) return await fresh;
    return await Promise.race([fresh.then(r => r.ok ? r : kept), new Promise(resolve => setTimeout(() => resolve(kept), PATIENCE))]);
  } catch (error) {
    if (kept) return kept;
    if (request.mode === "navigate") return new Response(offline, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    throw error;
  }
}
