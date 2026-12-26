// Ce que la page fait autour du jeu : l'installer sur l'écran d'accueil et rejoindre une partie avec un code.
window.ludo = (() => {
  const agent = navigator.userAgent;
  const isIPad = /iPad/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const isApple = isIPad || /iPhone|iPod/.test(agent);
  const isApp = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  let question = null;

  // Un navigateur un peu ancien propose l'installation à l'ouverture : on la garde pour le bouton du jeu.
  addEventListener("beforeinstallprompt", event => { event.preventDefault(); question = event; });
  addEventListener("appinstalled", () => { window.appInstalled = true; });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(error => console.warn(error));

  // Le champ touché dans le jeu : ludo.css y met la barre invisible où le téléphone écrit, pour que le clavier ne le cache pas.
  addEventListener("pointerdown", event => document.documentElement.style.setProperty("--touche", event.clientY + "px"), true);
  // Certains téléphones font glisser la page pour le clavier : elle revient à sa place après.
  addEventListener("focusout", () => setTimeout(() => scrollTo(0, 0), 250));

  const share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 6.5 12 3l4 3.5M8 10H6v11h12V10h-2"/></svg>';
  const add = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v17M5 13l7 7 7-7"/></svg>';

  /** Ouvre une fenêtre par-dessus le jeu. Chaque bouton est [texte, action, important] ; l'action renvoie "reste" pour ne pas fermer. */
  function open(title, body, buttons) {
    const back = document.createElement("div"), card = document.createElement("div"), heading = document.createElement("h2");
    back.className = "fenetre";
    card.className = "carte";
    card.setAttribute("role", "dialog");
    heading.textContent = title;
    card.append(heading);
    // Un guillemet ne reste pas seul en bout de ligne.
    card.insertAdjacentHTML("beforeend", body.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»"));
    for (const [text, action, important] of buttons) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      if (important) button.className = "or";
      button.onclick = async () => { if (await action() !== "reste") back.remove(); };
      card.append(button);
    }
    // Le jeu écoute toute la page : ce qui se passe ici ne le regarde pas.
    for (const type of ["keydown", "keyup", "keypress", "touchstart", "touchmove", "touchend", "mousedown", "mouseup", "wheel"])
      back.addEventListener(type, event => event.stopPropagation());
    back.append(card);
    document.body.append(back);
    return back;
  }

  const step = (sign, text, note) => `<li><span class="signe">${sign}</span><span><b>${text}</b>${note ? `<small>${note}</small>` : ""}</span></li>`;

  // --- Installer ---

  async function install() {
    if (navigator.install) {
      try { return await navigator.install(); }
      catch (error) { if (error.name === "AbortError") return; console.warn(error); }
    }
    if (question) {
      const mine = question;
      question = null;
      return mine.prompt();
    }
    showSteps();
  }

  // Aucun site ne peut s'installer seul sur un iPhone : on montre les gestes, avec les mêmes signes que le téléphone.
  function showSteps() {
    if (!isApple) {
      open("Installer Ludo", "<ol>" + step("⋮", "Ouvre le menu du navigateur", "Les trois points, en haut ou en bas.") + step(add, "Installer l'application", "Ou « Ajouter à l'écran d'accueil ».") + "</ol>", [["Compris", () => {}, true]]);
      return;
    }
    const isChrome = /CriOS/.test(agent), isSafari = /Version\/\d+/.test(agent) && /Safari/.test(agent) && !/FxiOS|EdgiOS|OPT|GSA/.test(agent);
    if (!isChrome && !isSafari) {
      open("Ouvre Ludo dans Safari", "<p>Copie le lien, ouvre Safari et colle-le dans l'adresse. Ensuite, touche encore « Installer l'app ».</p>", [["Copier le lien", copyAddress, true], ["Fermer", () => {}]]);
      return;
    }
    const version = Number((agent.match(/Version\/(\d+)/) || [])[1]);
    const isNew = isSafari && !isIPad && version >= 26;
    const first = isChrome || isIPad ? step(share, "Touche « Partager »", "En haut, à côté de l'adresse.")
      : isNew ? step("•••", "Touche les trois points, puis « Partager »", "En bas à droite. Si tu vois déjà le carré avec la flèche, touche-le.")
      : step(share, "Touche « Partager »", "En bas de l'écran.");
    const box = open("Mettre Ludo sur ton écran d'accueil", "<ol>" + first + step(add, "Sur l'écran d'accueil", "Descends un peu dans la liste.") + step("✓", "Touche « Ajouter »", "") + "</ol><p class='petit'>Dans l'app, connecte-toi pour retrouver tes points et tes amis.</p>", [["Compris", () => {}, true]]);
    if (isChrome || isIPad) return;
    box.classList.add("bas");
    box.insertAdjacentHTML("beforeend", `<span class="fleche ${isNew ? "droite" : "milieu"}">${arrow}</span>`);
  }

  const copyAddress = () => { navigator.clipboard.writeText(location.href.split(/[?#]/)[0]); };

  // --- Rejoindre une partie ---

  /** Demande le code reçu. "answer" reçoit le texte, ou un texte vide si le joueur renonce. */
  function askCode(answer) {
    const send = text => {
      const code = codeFrom(text);
      if (code) return answer(code);
      note.textContent = text.trim() ? "Je ne trouve pas de code là-dedans." : "Écris le code, ou colle le message de ton ami.";
      return "reste";
    };
    const paste = async () => {
      try { input.value = await navigator.clipboard.readText(); }
      catch (error) { note.textContent = "Garde le doigt sur le champ, puis touche « Coller »."; input.focus(); return "reste"; }
      return send(input.value);
    };
    const buttons = [["Rejoindre", () => send(input.value), true], ["Annuler", () => answer("")]];
    if (navigator.clipboard && navigator.clipboard.readText) buttons.unshift(["Coller et rejoindre", paste, true]);
    const box = open("Rejoindre une partie", "<p class='petit' id='note'>Copie le message de ton ami, puis colle-le ici.</p><input placeholder='Code ou lien reçu' autocomplete='off' autocapitalize='characters' spellcheck='false' aria-label='Code ou lien reçu'>", buttons);
    const input = box.querySelector("input"), note = box.querySelector("#note");
    if (buttons.length === 3) box.querySelectorAll("button")[1].className = "";
    input.onkeydown = event => { if (event.key === "Enter" && send(input.value) !== "reste") box.remove(); };
  }

  /** Le code écrit seul, dans le lien ou dans tout le message. */
  function codeFrom(text) {
    const link = text.match(/(?:\?partie=|ludogame:\/\/partie\/)([a-z0-9]{4,12})/i), alone = text.trim().match(/^[a-z0-9]{4,12}$/i);
    return (link ? link[1] : alone ? alone[0] : "").toUpperCase();
  }

  /** Sur iPhone, un lien s'ouvre toujours dans Safari, jamais dans l'app installée : on demande où jouer. */
  function chooseWhere() {
    const code = codeFrom(location.href);
    if (!code || !isApple || isApp) return Promise.resolve();
    return new Promise(play => open("Une partie t'attend !", "", [
      ["Jouer ici", () => play(), true],
      ["J'ai l'app Ludo", () => {
        navigator.clipboard.writeText(code);
        open("Ouvre l'app Ludo", "<ol>" + step("1", "Ouvre Ludo sur ton écran d'accueil", "") + step("2", "Touche « Rejoindre une partie »", "") + step("3", "Touche « Coller et rejoindre »", "Le code " + code + " est déjà copié.") + "</ol>", [["Jouer ici quand même", () => play()]]);
      }],
    ]));
  }

  // Vrai si cette photo va dans un jeu pour tous. Le filtre, 4 Mo, n'arrive que la première fois qu'on choisit une photo.
  const CHECK_TIME = 60000;
  function checkPhoto(canvas) {
    return new Promise((resolve, reject) => {
      const worker = new Worker("filtre/filtre.js");
      const end = (finish, value) => { clearTimeout(late); worker.terminate(); finish(value); };
      const late = setTimeout(() => end(reject, "Filtre trop lent"), CHECK_TIME);
      worker.onerror = event => end(reject, "Filtre : " + event.message);
      worker.onmessage = ({ data }) => data.error ? end(reject, data.error) : end(resolve, data.good);
      worker.postMessage(canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height));
    });
  }

  return { isApp, install, askCode, chooseWhere, codeFrom, checkPhoto };
})();
