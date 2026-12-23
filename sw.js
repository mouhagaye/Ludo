// Demande toujours au site si un fichier a changé : le joueur a la dernière version dès sa sortie.
// Android l'exige aussi pour proposer l'installation.
addEventListener("install", () => skipWaiting());
addEventListener("activate", event => event.waitUntil(clients.claim()));

const offline = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ludo</title>
<body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:#0F3D2E;color:#fff;font:600 20px system-ui,sans-serif;text-align:center">
Pas d'internet.<button onclick="location.reload()" style="border:0;border-radius:14px;padding:16px 32px;background:#FCD116;color:#1E2B12;font:inherit">Réessayer</button>`;

addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  let answer = fetch(request, { cache: "no-cache" });
  if (request.mode === "navigate") answer = answer.catch(() => new Response(offline, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
  event.respondWith(answer);
});
