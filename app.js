// Il segreto di Sulmona — logica dell'avventura
// Nessun dato lascia il telefono: progressi e nome restano nella memoria locale del browser.

const $ = (s) => document.querySelector(s);
const MODELLO_URL = "";                 // i file del modello sono nella cartella principale
const SOGLIA = 0.6;                      // sicurezza minima del riconoscimento
const TEMPO_PIANO_B = 20000;             // dopo 15 s senza riconoscimento parte il piano B

// ---------- Stato e salvataggio ----------
const VUOTO = { nome: "", fatte: [], colori: {}, guida: "sulmino" };
const GUIDE = {
  sulmino: { nome: "Sulmino", img: "sulmino.jpg", pitch: 1.5 },
  dafne:   { nome: "Dafne",   img: "dafne.jpg",   pitch: 1.75 }
};
const guida = () => GUIDE[stato.guida] || GUIDE.sulmino;
const T = (s) => s.replace(/Sulmino/g, guida().nome);
// Dafne può essere stata caricata con nomi diversi: si usa il primo file che esiste
const NOMI_DAFNE = ["dafne.jpg", "Daphne.png", "daphne.png", "Dafne.png", "dafne.png", "Daphne.jpg", "daphne.jpg", "Dafne.jpg", "dafne.jpeg", "Daphne.jpeg", "daphne.jpeg", "Dafne.jpeg"];
(function trovaDafne(i = 0) {
  if (i >= NOMI_DAFNE.length) return;
  const p = new Image();
  p.onload = () => {
    GUIDE.dafne.img = NOMI_DAFNE[i];
    document.querySelectorAll(".foto-dafne").forEach((x) => x.src = NOMI_DAFNE[i]);
    applicaGuida();
  };
  p.onerror = () => trovaDafne(i + 1);
  p.src = NOMI_DAFNE[i];
})();
function applicaGuida() {
  document.querySelectorAll(".foto-guida").forEach((i) => { i.src = guida().img; i.alt = guida().nome; });
  document.querySelectorAll(".nome-guida").forEach((b) => b.textContent = guida().nome);
}
let stato = carica();
function carica() {
  try { return Object.assign({}, VUOTO, JSON.parse(localStorage.getItem("sulmona") || "{}")); }
  catch (e) { return { ...VUOTO }; }
}
function salva() { try { localStorage.setItem("sulmona", JSON.stringify(stato)); } catch (e) {} }
let idx = 0, rivedi = false;
const tappaCorrente = () => TAPPE[idx];

// ---------- Navigazione ----------
function mostra(id) {
  document.querySelectorAll(".schermata").forEach((s) => s.classList.remove("attiva"));
  $("#" + id).classList.add("attiva");
  $("#barra").classList.toggle("nascosto", ["s-copertina", "s-nome", "s-camera"].includes(id));
  window.scrollTo(0, 0);
}
function aggiornaBarra() {
  const n = stato.fatte.length;
  $("#contatore").textContent = n + "/7";
  $("#luna").style.setProperty("--fase", Math.round((n / 7) * 100) + "%");
  $("#confetti-barra").innerHTML = TAPPE.map((t, i) => {
    const c = stato.colori[t.id] || t.confetto.colore;
    return `<span class="mini-confetto" style="${i < n ? "background:" + c : ""}"></span>`;
  }).join("");
}

// ---------- Voce (sintesi vocale del browser) ----------
let audioOn = true, voceIt = null;
function trovaVoce() {
  const v = speechSynthesis.getVoices();
  voceIt = v.find((x) => x.lang === "it-IT" && /Alice|Federica|Elsa|Google/.test(x.name)) || v.find((x) => x.lang.startsWith("it")) || null;
}
if ("speechSynthesis" in window) { trovaVoce(); speechSynthesis.onvoiceschanged = trovaVoce; }
// Se esiste il file audio/<nome>.mp3 lo suona, altrimenti usa la voce sintetica.
// Le battute della guida hanno il nome della guida davanti: sulmino_t1_intro.mp3, dafne_t1_intro.mp3
const AUDIO_DIR = "audio/";
let audioCorrente = null;
const mancanti = new Set();
function fermaVoce() {
  if (audioCorrente) { audioCorrente.pause(); audioCorrente = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function sintesi(testo, chi) {
  return new Promise((ok) => {
    if (!("speechSynthesis" in window)) return ok();
    const u = new SpeechSynthesisUtterance(testo);
    const v = chi === "sulmino" ? { ...VOCI.sulmino, pitch: guida().pitch } : (VOCI[chi] || VOCI.sulmino);
    u.lang = "it-IT"; if (voceIt) u.voice = voceIt;
    u.pitch = v.pitch; u.rate = v.rate * (tappaCorrente()?.quieto ? 0.9 : 1);
    u.volume = tappaCorrente()?.quieto ? 0.7 : 1;
    u.onend = u.onerror = ok;
    speechSynthesis.speak(u);
  });
}
function parla(testo, chi = "sulmino", chiave = null) {
  fermaVoce();
  if (!audioOn) return Promise.resolve();
  testo = T(testo);
  if (!chiave) return sintesi(testo, chi);
  const file = AUDIO_DIR + (chi === "sulmino" ? stato.guida + "_" : "") + chiave + ".mp3";
  if (mancanti.has(file)) return sintesi(testo, chi);
  return new Promise((ok) => {
    const a = new Audio(file);
    audioCorrente = a;
    let finito = false;
    const fine = () => { if (!finito) { finito = true; ok(); } };
    const ripiego = () => { if (finito) return; finito = true; mancanti.add(file); if (audioCorrente === a) audioCorrente = null; sintesi(testo, chi).then(ok); };
    a.onended = fine;
    a.onerror = ripiego;
    const p = a.play();
    if (p && p.catch) p.catch(ripiego);
  });
}
const nT = () => idx + 1;
$("#btn-audio").onclick = () => {
  audioOn = !audioOn; $("#btn-audio").textContent = audioOn ? "🔊" : "🔇";
  if (!audioOn) fermaVoce();
};

// ---------- Suoni del gioco ----------
let ac = null;
function nota(freq, durata = 0.35, tipo = "sine") {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.value = freq; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + durata);
    o.start(); o.stop(ac.currentTime + durata);
  } catch (e) {}
}
const suonoGiusto = () => { nota(660, .15); setTimeout(() => nota(880, .25), 120); };
const suonoSbagliato = () => nota(200, .3, "triangle");

// ---------- Copertina e nome ----------
if (stato.nome && stato.fatte.length) $("#btn-riprendi").classList.remove("nascosto");
$("#btn-inizia").onclick = () => { stato = { ...VUOTO, colori: {} }; salva(); mostra("s-guida"); };
document.querySelectorAll(".carta-guida").forEach((b) => b.onclick = () => {
  stato.guida = b.dataset.g; salva(); applicaGuida();
  mostra("s-nome"); parla("Ciao! Io sono Sulmino. Come ti chiami?", "sulmino", "apertura_nome"); $("#input-nome").focus();
});
$("#btn-riprendi").onclick = () => vaiMappa();
$("#input-nome").oninput = () => $("#err-nome").classList.add("nascosto");
$("#btn-nome").onclick = () => {
  const n = $("#input-nome").value.trim();
  if (!n) { $("#err-nome").classList.remove("nascosto"); return; }
  stato.nome = n; salva(); vaiMappa();
};

// ---------- Mappa ----------
const POS = [[80, 545], [220, 470], [100, 385], [235, 305], [105, 225], [235, 150], [130, 55]];
const START = [240, 610];
function disegnaMappa() {
  const n = stato.fatte.length;
  const punti = [START, ...POS];
  let segmenti = "", etichette = "";
  for (let i = 1; i < punti.length; i++) {
    const [x0, y0] = punti[i - 1], [x1, y1] = punti[i];
    const d = `M${x0} ${y0} C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`;
    const bus = TAPPE[i - 1].arrivo.mezzo !== "a piedi";
    const fatto = i - 1 < n;
    segmenti += `<path d="${d}" fill="none" stroke="${fatto ? "#E2B33C" : "#C9AE82"}" stroke-width="9" stroke-linecap="round" ${bus ? 'stroke-dasharray="2 14"' : ""}/>`;
    if (!bus) segmenti += `<path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  }
  const nodi = TAPPE.map((t, i) => {
    const [x, y] = POS[i];
    const fatta = i < n, attiva = i === n;
    const fill = fatta ? (stato.colori[t.id] || t.confetto.colore) : attiva ? "#E2B33C" : "#D8CCB8";
    const testo = fatta ? "✓" : t.num;
    const lato = x < 170 ? "start" : "end", dx = x < 170 ? 30 : -30;
    return `<g class="nodo ${attiva ? "attivo" : ""} ${fatta ? "fatta" : ""} ${!fatta && !attiva ? "bloccata" : ""}" data-i="${i}" role="button" tabindex="0" aria-label="Tappa ${t.num} ${t.latino}">
      <circle cx="${x}" cy="${y}" r="34" fill="transparent"/>
      <circle class="disco" cx="${x}" cy="${y}" r="21" fill="${fill}" stroke="#fff" stroke-width="4"/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Cinzel" font-size="16" font-weight="700" fill="#1B2340">${testo}</text>
      <text x="${x + dx}" y="${y - 2}" text-anchor="${lato}" font-family="Cinzel" font-size="15" font-weight="700" fill="${attiva ? "#C75C7A" : "#1B2340"}">${t.latino}</text>
      <text x="${x + dx}" y="${y + 15}" text-anchor="${lato}" font-family="Fredoka" font-size="12" fill="#6B5E55">${t.luogo.length > 24 ? t.luogo.slice(0, 23) + "…" : t.luogo}</text></g>`;
  }).join("");
  const [sx, sy] = START;
  $("#mappa").innerHTML = `<svg viewBox="0 0 320 640" role="img" aria-label="Mappa delle sette tappe">
    <rect x="0" y="0" width="320" height="640" rx="22" fill="#F3E4C8"/>
    ${segmenti}${etichette}
    <g><rect x="${sx - 14}" y="${sy - 14}" width="28" height="28" rx="6" fill="#1B2340"/>
      <text x="${sx}" y="${sy + 5}" text-anchor="middle" font-family="Fredoka" font-size="14" font-weight="600" fill="#fff">P</text>
      <text x="${sx - 24}" y="${sy - 2}" text-anchor="end" font-family="Cinzel" font-size="14" font-weight="700" fill="#1B2340">Partenza</text>
      <text x="${sx - 24}" y="${sy + 14}" text-anchor="end" font-family="Fredoka" font-size="12" fill="#6B5E55">Villa Comunale</text></g>
    ${nodi}</svg>`;
  $("#mappa").querySelectorAll(".nodo").forEach((g) => {
    const tocca = () => toccaTappa(+g.dataset.i);
    g.onclick = tocca; g.onkeydown = (e) => { if (e.key === "Enter") tocca(); };
  });
}
function toccaTappa(i) {
  const n = stato.fatte.length;
  if (i === n) { idx = i; rivedi = false; return apriTappa(); }
  if (i < n) { idx = i; rivedi = true; return checkpointOk(); }
  const msg = "Piano piano, Esploratore! Prima dobbiamo trovare il confetto della tappa che brilla.";
  $("#mappa-aiuto").textContent = msg; parla(msg, "sulmino", "mappa_bloccata");
}
function vaiMappa() {
  applicaGuida();
aggiornaBarra();
  if (stato.fatte.length >= 7) return mostra("s-attestato"), disegnaAttestato();
  disegnaMappa();
  idx = stato.fatte.length; rivedi = false;
  const t = tappaCorrente();
  $("#mappa-aiuto").textContent = `Prossima tappa: ${t.luogo}. Quando sei arrivato, tocca la tappa che brilla!`;
  mostra("s-mappa");
}
$("#btn-vai").onclick = () => toccaTappa(stato.fatte.length);

// ---------- Introduzione tappa ----------
function apriTappa() {
  const t = tappaCorrente();
  $("#intro-num").textContent = t.num;
  $("#intro-latino").textContent = t.latino;
  $("#intro-ita").textContent = t.ita;
  $("#intro-testo").textContent = T(t.intro);
  $("#avviso-quieto").classList.toggle("nascosto", !t.quieto);
  mostra("s-intro");
  parla(t.intro, "sulmino", `t${nT()}_intro`);
}
$("#btn-inquadra").onclick = () => avviaCamera();
$("#btn-salta-b").onclick = () => pianoB();

// ---------- Checkpoint con fotocamera + Teachable Machine ----------
let flusso = null, modello = null, ciclo = null, timer = null, punteggio = 0;
const PROVA = /[?&#]prova/.test(location.href);
let erroreModello = "";
async function caricaModello() {
  if (modello !== null) return modello;
  if (!window.tmImage || !window.tf) { erroreModello = "librerie di riconoscimento non scaricate"; return (modello = false); }
  const prova = async () => {
    const m = await tmImage.load(MODELLO_URL + "model.json", MODELLO_URL + "metadata.json");
    const c = document.createElement("canvas"); c.width = c.height = 224;
    await m.predict(c);            // prova subito: se la scheda grafica del telefono non va, ce ne accorgiamo qui
    return m;
  };
  try { modello = await prova(); }
  catch (e) {
    erroreModello = "grafica: " + ((e && e.message) || e);
    try { await tf.setBackend("cpu"); modello = await prova(); erroreModello = ""; }
    catch (e2) { erroreModello += " | cpu: " + ((e2 && e2.message) || e2); modello = false; }
  }
  return modello;
}
let caricamento = null;
const preparaModello = () => (caricamento = caricamento || caricaModello());
window.addEventListener("load", () => setTimeout(preparaModello, 500));
async function avviaCamera() {
  fermaVoce();
  mostra("s-camera");
  $("#stato-camera").textContent = "Accendo la lente magica…";
  $("#barra-ric-fill").style.width = "0";
  try {
    flusso = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    const v = $("#video"); v.srcObject = flusso; await v.play();
  } catch (e) { fermaCamera(); return pianoB(); }
  const m = await preparaModello();
  const t = tappaCorrente();
  $("#stato-camera").textContent = m ? "Inquadra " + t.luogo : (PROVA ? "Modello non caricato: " + erroreModello : "Guarda bene il monumento…");
  punteggio = 0;
  timer = setTimeout(() => { fermaCamera(); pianoB(); }, m ? TEMPO_PIANO_B : 6000);
  if (!m) return;
  const loop = async () => {
    if (!flusso) return;
    const pred = await modello.predict($("#video"));
    const p = pred.find((x) => x.className === t.id);
    const prob = p ? p.probability : 0;
    punteggio = prob > SOGLIA ? punteggio + 1 : Math.max(0, punteggio - 0.3);
    $("#stato-camera").textContent = "Inquadra " + t.luogo + " · " + Math.round(prob * 100) + "%" + (PROVA ? " (" + tf.getBackend() + ")" : "");
    $("#barra-ric-fill").style.width = Math.min(100, punteggio * 100 / 6) + "%";
    if (punteggio >= 6) { fermaCamera(); return checkpointOk(); }
    ciclo = requestAnimationFrame(loop);
  };
  loop();
}
function fermaCamera() {
  clearTimeout(timer); cancelAnimationFrame(ciclo);
  if (flusso) flusso.getTracks().forEach((x) => x.stop());
  flusso = null;
}
$("#btn-lente").onclick = () => { fermaCamera(); pianoB(); };

// ---------- Piano B ----------
function pianoB() {
  const t = tappaCorrente(), pb = t.pianoB;
  mostra("s-pianob");
  $("#pb-domanda").textContent = pb.domanda;
  $("#pb-esito").textContent = "";
  const ordine = mescola(pb.opzioni.map((o, i) => i));
  $("#pb-opzioni").innerHTML = ordine.map((i) => `<button class="opzione" data-i="${i}">${pb.opzioni[i]}</button>`).join("");
  parla("Mmm, la mia lente magica è appannata! Aiutami tu. " + pb.domanda, "sulmino", `t${nT()}_pianob`);
  $("#pb-opzioni").querySelectorAll("button").forEach((b) => b.onclick = () => {
    if (+b.dataset.i === pb.giusta) {
      b.classList.add("giusta"); suonoGiusto();
      $("#pb-esito").textContent = pb.bravo;
      parla(pb.bravo, "sulmino", `t${nT()}_bravo`).then(() => setTimeout(checkpointOk, 400));
    } else {
      b.classList.add("sbagliata"); suonoSbagliato();
      $("#pb-esito").textContent = "Non proprio… guarda meglio e riprova!";
    }
  });
}

// ---------- Scena con il personaggio ----------
let riga = 0;
function checkpointOk() {
  const t = tappaCorrente();
  riga = 0;
  $("#scena-img").src = t.img;
  $("#checkpoint-ok").textContent = rivedi ? "Rivedi: " + t.latino : (t.quieto ? t.latino : "Checkpoint raggiunto!");
  mostra("s-scena");
  if (!t.quieto && !rivedi) suonoGiusto();
  mostraRiga();
}
function mostraRiga() {
  const t = tappaCorrente(), [chi, testo] = t.scena[riga];
  $("#scena-nome").textContent = chi === "sulmino" ? guida().nome : VOCI[chi].nome;
  $("#scena-img").src = chi === "sulmino" ? guida().img : t.img;
  $("#scena-testo").textContent = T(testo);
  $("#btn-avanti").textContent = riga < t.scena.length - 1 ? "Avanti" : (rivedi ? "Torna alla mappa" : t.gioco.tipo === "finale" ? "Apri il sacchetto" : "Gioca!");
  parla(testo, chi, `t${nT()}_scena_${riga + 1}`);
}
$("#btn-ripeti").onclick = () => mostraRiga();
$("#btn-avanti").onclick = () => {
  const t = tappaCorrente();
  if (riga < t.scena.length - 1) { riga++; return mostraRiga(); }
  fermaVoce();
  if (rivedi) return vaiMappa();
  t.gioco.tipo === "finale" ? apriFinale() : avviaGioco(t);
};

// ---------- Giochi ----------
let passoGioco = null;
function avviaGioco(t) {
  passoGioco = null;
  $("#gioco-titolo").textContent = t.gioco.titolo;
  mostra("s-gioco");
  ({ quiz: giocoQuiz, dettaglio: giocoDettaglio, duetto: giocoDuetto, anello: giocoAnello, memory: giocoMemory, colori: giocoColori })[t.gioco.tipo](t.gioco, () => vinto(t));
}
const mescola = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const G = () => $("#gioco");

function giocoQuiz(g, fine) {
  let i = 0;
  const giro = () => {
    const q = { ...g.domande[i] };
    if (stato.guida === "dafne" && /Dafne/.test(q.d)) q.nota = "Io mi chiamo come lei! " + q.nota;
    G().innerHTML = `<p class="progresso">Domanda ${i + 1} di ${g.domande.length}</p><h3>${q.d}</h3>
      <div class="opzioni">${mescola(q.o.map((o, k) => k)).map((k) => `<button class="opzione" data-k="${k}">${q.o[k]}</button>`).join("")}</div>
      <p class="esito"></p>`;
    parla(q.d, "ovidio", `t${nT()}_quiz_${i + 1}`);
    G().querySelectorAll(".opzione").forEach((b) => b.onclick = () => {
      if (+b.dataset.k === q.g) {
        b.classList.add("giusta"); suonoGiusto();
        G().querySelector(".esito").textContent = q.nota;
        G().querySelectorAll(".opzione").forEach((x) => x.disabled = true);
        parla(q.nota, "sulmino", `t${nT()}_nota_${i + 1}`).then(() => setTimeout(() => (++i < g.domande.length ? giro() : fine()), 500));
      } else { b.classList.add("sbagliata"); suonoSbagliato(); G().querySelector(".esito").textContent = "Quasi! Riprova."; }
    });
  };
  passoGioco = (d) => { const n = i + d; if (n < 0) return false; if (n >= g.domande.length) return false; i = n; giro(); return true; };
  giro();
}

function giocoDettaglio(g, fine) {
  let i = 0;
  G().innerHTML = `<p class="progresso" id="det-p"></p><h3 id="det-d"></h3><div class="foto-gioco"><img src="${g.foto}" alt="Il portale della cattedrale"></div><p class="esito" id="det-e"></p>`;
  const foto = G().querySelector(".foto-gioco");
  const giro = () => {
    $("#det-p").textContent = `Dettaglio ${i + 1} di ${g.obiettivi.length}`;
    $("#det-d").textContent = g.obiettivi[i].d; $("#det-e").textContent = "";
    parla(g.obiettivi[i].d, "panfilo", `t${nT()}_dettaglio_${i + 1}`);
  };
  foto.onclick = (e) => {
    if (i >= g.obiettivi.length) return;
    const r = foto.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const ok = g.obiettivi[i].zone.some((z) => Math.hypot((x - z.x), (y - z.y) * r.height / r.width) < z.r);
    const s = document.createElement("div");
    s.className = "segno " + (ok ? "ok" : "no"); s.style.left = x * 100 + "%"; s.style.top = y * 100 + "%";
    foto.appendChild(s);
    if (ok) { suonoGiusto(); i++; i < g.obiettivi.length ? setTimeout(giro, 700) : setTimeout(fine, 900); }
    else { suonoSbagliato(); $("#det-e").textContent = "Non qui… cerca ancora!"; setTimeout(() => s.remove(), 700); }
  };
  passoGioco = (d) => { const n = i + d; if (n < 0 || n >= g.obiettivi.length) return false; i = n; foto.querySelectorAll(".segno").forEach((x) => x.remove()); giro(); return true; };
  giro();
}

function giocoDuetto(g, fine) {
  const canne = [["#E2B33C", 262, 150], ["#C75C7A", 330, 190], ["#5A8FC4", 392, 170], ["#3F9A5B", 494, 130]];
  let livello = 0, seq = [], pos = 0, bloccato = true;
  G().innerHTML = `<img class="organi-img" src="organi.jpg" alt="I due organi"><p class="progresso" id="du-p"></p><p class="esito" id="du-e"></p>
    <div class="canne">${canne.map((c, k) => `<button class="canna" data-k="${k}" style="background:${c[0]};color:${c[0]};height:${c[2]}px" aria-label="Canna ${k + 1}"></button>`).join("")}</div>`;
  const btn = [...G().querySelectorAll(".canna")];
  const accendi = (k) => { btn[k].classList.add("accesa"); nota(canne[k][1], .4, "triangle"); setTimeout(() => btn[k].classList.remove("accesa"), 380); };
  const suona = async () => {
    if (!$("#du-e")) return;
    bloccato = true; $("#du-e").textContent = "Ascolta e guarda…";
    await new Promise((r) => setTimeout(r, 700));
    for (const k of seq) { if (!$("#du-e")) return; accendi(k); await new Promise((r) => setTimeout(r, 620)); }
    if (!$("#du-e")) return;
    bloccato = false; pos = 0; $("#du-e").textContent = "Ora tocca a te!";
  };
  const nuovo = () => {
    seq = Array.from({ length: g.livelli[livello] }, () => Math.floor(Math.random() * 4));
    $("#du-p").textContent = `Livello ${livello + 1} di ${g.livelli.length}: ${g.livelli[livello]} note`;
    suona();
  };
  btn.forEach((b) => b.onclick = () => {
    if (bloccato) return;
    const k = +b.dataset.k; accendi(k);
    if (k !== seq[pos]) { suonoSbagliato(); $("#du-e").textContent = "Ops! Riascoltiamo."; return setTimeout(suona, 600); }
    if (++pos === seq.length) {
      bloccato = true;
      if (++livello < g.livelli.length) { $("#du-e").textContent = "Bravissimo!"; setTimeout(nuovo, 900); }
      else { $("#du-e").textContent = "Che concerto!"; setTimeout(fine, 1000); }
    }
  });
  nuovo();
}

function giocoAnello(g, fine) {
  let colpi = 0, x = 0, dir = 1, vel = 0.9, largh = 26, centro = 60, anim = null;
  G().innerHTML = `<p class="progresso" id="an-p"></p><div id="pista"><div id="zona"></div><div id="lancia">🏇</div></div>
    <p class="esito" id="an-e">Tocca quando il cavallo è dentro la zona dorata!</p><button class="btn enorme" id="an-b">Lancia!</button>`;
  const prepara = () => {
    $("#an-p").textContent = `Anelli infilati: ${colpi} di ${g.colpi}`;
    largh = 26 - colpi * 6; centro = 30 + Math.random() * 40; vel = 0.9 + colpi * 0.35;
    $("#zona").style.left = centro - largh / 2 + "%"; $("#zona").style.width = largh + "%";
  };
  const muovi = () => {
    if (!$("#lancia")) return;
    x += dir * vel; if (x > 100 || x < 0) { dir *= -1; x = Math.max(0, Math.min(100, x)); }
    $("#lancia").style.left = x + "%"; anim = requestAnimationFrame(muovi);
  };
  $("#an-b").onclick = () => {
    if (Math.abs(x - centro) <= largh / 2) {
      colpi++; suonoGiusto(); $("#an-e").textContent = "Anello infilato!";
      if (colpi >= g.colpi) { cancelAnimationFrame(anim); $("#an-b").disabled = true; return setTimeout(fine, 900); }
    } else { suonoSbagliato(); $("#an-e").textContent = "Mancato! Riprova."; }
    prepara();
  };
  prepara(); muovi();
}

function giocoMemory(g, fine) {
  const carte = mescola([...g.carte, ...g.carte]);
  let aperte = [], trovate = 0, mosse = 0;
  G().innerHTML = `<p class="progresso" id="me-p">Trova le 6 coppie</p><div class="griglia">${carte.map((c, k) =>
    `<button class="carta coperta" data-k="${k}" aria-label="Carta coperta"><b>${c[0]}</b><span>${c[1]}</span></button>`).join("")}</div>`;
  G().querySelectorAll(".carta").forEach((b) => b.onclick = () => {
    if (!b.classList.contains("coperta") || aperte.length === 2) return;
    b.classList.replace("coperta", "scoperta"); aperte.push(b); nota(520, .12);
    if (aperte.length < 2) return;
    mosse++;
    const [a, c] = aperte;
    if (carte[a.dataset.k][1] === carte[c.dataset.k][1]) {
      a.classList.add("trovata"); c.classList.add("trovata"); aperte = []; trovate++; suonoGiusto();
      $("#me-p").textContent = `Coppie trovate: ${trovate} di 6`;
      if (trovate === 6) setTimeout(fine, 900);
    } else setTimeout(() => { a.classList.replace("scoperta", "coperta"); c.classList.replace("scoperta", "coperta"); aperte = []; }, 900);
  });
}

function giocoColori(g, fine) {
  const sx = mescola(g.coppie.map((c, k) => k)), dx = mescola(g.coppie.map((c, k) => k));
  let scelto = null, fatte = 0;
  G().innerHTML = `<p class="progresso" id="co-p">Tocca un confetto, poi la sua festa</p><div class="colonne">
    <div>${sx.map((k) => `<button class="tessera conf" data-k="${k}"><span class="pallino" style="background:${g.coppie[k][1]}"></span>${g.coppie[k][0]}</button>`).join("")}</div>
    <div>${dx.map((k) => `<button class="tessera festa" data-k="${k}">${g.coppie[k][2]}</button>`).join("")}</div></div><p class="esito" id="co-e"></p>`;
  G().querySelectorAll(".conf").forEach((b) => b.onclick = () => {
    if (b.classList.contains("fatta")) return;
    G().querySelectorAll(".conf").forEach((x) => x.classList.remove("scelta"));
    b.classList.add("scelta"); scelto = b;
  });
  G().querySelectorAll(".festa").forEach((b) => b.onclick = () => {
    if (!scelto || b.classList.contains("fatta")) return $("#co-e").textContent = !scelto ? "Prima scegli un confetto!" : "";
    if (scelto.dataset.k === b.dataset.k) {
      scelto.classList.replace("scelta", "fatta"); b.classList.add("fatta"); scelto = null; suonoGiusto();
      $("#co-p").textContent = `Abbinati: ${++fatte} di 6`; $("#co-e").textContent = "";
      if (fatte === 6) { $("#co-e").textContent = g.curiosita; parla(g.curiosita, "confettiere", `t${nT()}_curiosita`).then(() => setTimeout(fine, 600)); }
    } else { suonoSbagliato(); $("#co-e").textContent = "Non è la sua festa… riprova!"; }
  });
}

// ---------- Confetto vinto ----------
function vinto(t) {
  stato.fatte.push(t.id); salva(); applicaGuida();
aggiornaBarra();
  $("#premio-latino").textContent = t.num + " · " + t.latino;
  $("#premio-titolo").textContent = "Hai trovato il confetto " + t.confetto.nome + "!";
  $("#confetto-grande").style.background = t.confetto.colore;
  $("#premio-testo").textContent = T(t.uscita);
  const doppio = !!t.confetto.colore2;
  $("#scelta-colore").classList.toggle("nascosto", !doppio);
  $("#btn-mappa").classList.toggle("nascosto", doppio);
  if (doppio) $("#scelta-colore").querySelectorAll("button").forEach((b) => b.onclick = () => {
    $("#scelta-colore").querySelectorAll("button").forEach((x) => x.classList.remove("scelto"));
    b.classList.add("scelto"); stato.colori[t.id] = b.dataset.c; salva(); applicaGuida();
aggiornaBarra();
    $("#confetto-grande").style.background = b.dataset.c; $("#btn-mappa").classList.remove("nascosto");
  });
  mostra("s-premio");
  suonoGiusto();
  parla(t.uscita, "sulmino", `t${nT()}_uscita`);
}
$("#btn-mappa").onclick = () => { fermaVoce(); vaiMappa(); };

// ---------- Finale ----------
function apriFinale() {
  mostra("s-finale");
  $("#confetti-finali").innerHTML = ""; $("#segreto").classList.add("nascosto");
  $("#luna-grande").classList.remove("piena"); $("#sacchetto-grande").classList.remove("nascosto");
  $("#finale-aiuto").classList.remove("nascosto");
}
$("#sacchetto-grande").onclick = async () => {
  $("#sacchetto-grande").classList.add("nascosto"); $("#finale-aiuto").classList.add("nascosto");
  const t7 = TAPPE[6];
  if (!stato.fatte.includes(t7.id)) { stato.fatte.push(t7.id); salva(); aggiornaBarra(); }
  for (const [i, t] of TAPPE.entries()) {
    const c = stato.colori[t.id] || t.confetto.colore;
    $("#confetti-finali").insertAdjacentHTML("beforeend", `<div class="riga-finale"><span class="pallino" style="background:${c}"></span>${t.latino}</div>`);
    nota(392 + i * 40, .5);
    await parla(t.latino, "ovidio", `finale_latino_${i + 1}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  $("#luna-grande").classList.add("piena");
  $("#segreto").classList.remove("nascosto");
  await parla("Ora il sacchetto può svelarti il mio segreto. Nelle Metamorfosi ho scritto: Omnia mutantur, nihil interit. Vuol dire: tutto si trasforma, nulla va perduto. Il seme diventa albero, la mandorla diventa confetto, il bambino diventa grande. E tutto ciò che hai visto oggi ora vive anche dentro di te.", "ovidio", "finale_segreto");
};
$("#btn-attestato").onclick = () => { fermaVoce(); mostra("s-attestato"); disegnaAttestato(); parla("Grazie, Esploratore! Senza di te la luna di Sulmona si sarebbe spenta. Torna a trovarmi quando vuoi!", "sulmino", "finale_grazie"); };

// ---------- Attestato ----------
function disegnaAttestato() {
  const c = $("#tela"), x = c.getContext("2d"), W = c.width, H = c.height;
  x.fillStyle = "#FBF3E6"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#E2B33C"; x.lineWidth = 14; x.strokeRect(40, 40, W - 80, H - 80);
  x.lineWidth = 3; x.strokeRect(70, 70, W - 140, H - 140);
  x.textAlign = "center"; x.fillStyle = "#1B2340";
  x.font = "700 40px Cinzel"; x.fillText("ATTESTATO", W / 2, 190);
  x.font = "400 34px Fredoka"; x.fillStyle = "#6B5E55"; x.fillText("Sulmona certifica che", W / 2, 280);
  x.font = "700 86px Cinzel"; x.fillStyle = "#C75C7A"; x.fillText(stato.nome || "Esploratore", W / 2, 400);
  x.font = "400 34px Fredoka"; x.fillStyle = "#6B5E55"; x.fillText("è un vero", W / 2, 480);
  x.font = "700 56px Cinzel"; x.fillStyle = "#1B2340"; x.fillText("Esploratore del Tempo", W / 2, 560);
  TAPPE.forEach((t, i) => {
    const cx = 190 + i * 117, cy = 680;
    x.fillStyle = stato.colori[t.id] || t.confetto.colore;
    x.beginPath(); x.ellipse(cx, cy, 44, 30, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#0002"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#1B2340"; x.font = "700 20px Cinzel"; x.fillText(t.num, cx, cy + 70);
  });
  x.font = "700 46px Cinzel"; x.fillStyle = "#A87B14"; x.fillText("Omnia mutantur,", W / 2, 880); x.fillText("nihil interit", W / 2, 940);
  x.font = "400 30px Fredoka"; x.fillStyle = "#6B5E55"; x.fillText("Tutto si trasforma, nulla va perduto.", W / 2, 1000);
  const d = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  x.font = "400 28px Fredoka"; x.fillText("Sulmona, " + d, W / 2, 1150);
  x.font = "500 30px Fredoka"; x.fillStyle = "#1B2340"; x.fillText("firmato: " + guida().nome + " e Ovidio", W / 2, 1210);
  const img = new Image(); img.onload = () => {
    x.save(); x.beginPath(); x.arc(W - 190, 1180, 80, 0, Math.PI * 2); x.clip();
    x.drawImage(img, W - 270, 1090, 160, 212); x.restore();
    try { $("#btn-scarica").href = c.toDataURL("image/png"); } catch (e) {}
  };
  img.src = guida().img;
  try { $("#btn-scarica").href = c.toDataURL("image/png"); } catch (e) {}
}
$("#btn-ricomincia").onclick = () => { stato = { ...VUOTO, colori: {} }; salva(); mostra("s-copertina"); $("#btn-riprendi").classList.add("nascosto"); };

applicaGuida();
aggiornaBarra();

// ---------- Modalità prova (solo con ?prova nel link) ----------
if (PROVA) {
  const p = document.createElement("div");
  p.id = "pannello-prova";
  p.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:6px;background:rgba(0,0,0,.72);border-radius:12px;font:600 13px system-ui";
  const schermo = () => (document.querySelector(".schermata.attiva") || {}).id;
  const stop = () => { try { fermaCamera(); } catch (e) {} fermaVoce(); };
  const vai = (i) => {
    stop(); rivedi = false;
    idx = Math.max(0, Math.min(TAPPE.length - 1, i));
    if (!stato.nome) stato.nome = "Prova";
    stato.fatte = TAPPE.slice(0, idx).map((t) => t.id);
    salva(); aggiornaBarra(); apriTappa();
  };
  const ultimaRiga = () => { checkpointOk(); fermaVoce(); riga = tappaCorrente().scena.length - 1; mostraRiga(); };
  const avanti = () => {
    const s = schermo(), t = tappaCorrente(); stop();
    if (["s-intro", "s-camera", "s-pianob"].includes(s)) return checkpointOk();
    if (s === "s-scena") return $("#btn-avanti").click();
    if (s === "s-gioco") { if (passoGioco && passoGioco(1)) return; return vinto(t); }
    if (s === "s-premio") return idx >= TAPPE.length - 1 ? apriFinale() : vai(idx + 1);
    if (["s-finale", "s-attestato"].includes(s)) return;
    vai(Math.min(stato.fatte.length, TAPPE.length - 1));
  };
  const indietro = () => {
    const s = schermo(), t = tappaCorrente(); stop();
    if (s === "s-scena") { if (riga > 0) { riga--; return mostraRiga(); } return apriTappa(); }
    if (["s-camera", "s-pianob"].includes(s)) return apriTappa();
    if (s === "s-gioco") { if (passoGioco && passoGioco(-1)) return; return ultimaRiga(); }
    if (s === "s-premio") { stato.fatte = stato.fatte.filter((x) => x !== t.id); salva(); aggiornaBarra(); return avviaGioco(t); }
    if (["s-finale", "s-attestato"].includes(s)) { vai(TAPPE.length - 1); return ultimaRiga(); }
    if (s === "s-intro" && idx > 0) { vai(idx - 1); fermaVoce(); return avviaGioco(tappaCorrente()); }
  };
  const b = (txt, fn) => {
    const x = document.createElement("button");
    x.textContent = txt;
    x.style.cssText = "border:0;border-radius:8px;padding:8px 10px;background:#fff;color:#222;font:inherit";
    x.onclick = (e) => { e.stopPropagation(); fn(); };
    p.appendChild(x);
  };
  b("◀ Indietro", indietro);
  b("Avanti ▶", avanti);
  b("◀ Tappa", () => vai(idx - 1));
  b("Tappa ▶", () => (idx >= TAPPE.length - 1 ? (stop(), apriFinale()) : vai(idx + 1)));
  b("Mappa", () => { stop(); vaiMappa(); });
  b("✕", () => p.remove());
  document.body.appendChild(p);
}
