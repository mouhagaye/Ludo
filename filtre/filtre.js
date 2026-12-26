// Regarde une photo sur l'appareil, sans l'envoyer nulle part, et dit si elle va dans un jeu pour tous.
// Le modèle vient de NSFWJS (licence MIT). Il se trompe environ une fois sur dix.
importScripts("tf.min.js");

const SIDE = 224;
// L'ordre des réponses du modèle.
const DRAWN_NUDITY = 1, NUDITY = 3, SEXY = 4;
const NUDITY_LIMIT = 0.4, SEXY_LIMIT = 0.75;

// La carte graphique va bien plus vite ; sans elle, le processeur suffit.
const model = tf.setBackend("webgl").catch(() => false).then(ok => ok || tf.setBackend("cpu")).then(() => tf.loadLayersModel(new URL("model.json", location.href).href));

onmessage = async event => {
  try {
    const ready = await model;
    const answer = tf.tidy(() => ready.predict(tf.browser.fromPixels(event.data).toFloat().div(255).resizeBilinear([SIDE, SIDE], true).expandDims()));
    const chances = await answer.data();
    answer.dispose();
    postMessage({ good: chances[NUDITY] + chances[DRAWN_NUDITY] < NUDITY_LIMIT && chances[SEXY] < SEXY_LIMIT, chances: [...chances] });
  } catch (error) {
    postMessage({ error: String(error) });
  }
};
