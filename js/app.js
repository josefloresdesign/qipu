import * as backend from "./backend.js";

/* ---------- datos del test ---------- */
const QUESTIONS = [
  { p: 0, skip: true, q: "De cada S/ 100 que ganas, ¿cuánto guardas?", h: "Un aproximado está bien.", o: [["Nada todavía", 0], ["Menos de S/ 5", 4], ["De S/ 5 a S/ 10", 8], ["De S/ 10 a S/ 20", 12], ["S/ 20 o más", 15]] },
  { p: 0, q: "¿Dónde guardas tu dinero?", h: "Elige donde está la mayor parte.", o: [["Todavía no tengo ahorros", 0], ["En casa o en una cuenta que casi no paga interés", 3], ["En una cuenta que paga interés", 8], ["En depósito a plazo, fondos o acciones", 10]] },
  { p: 1, skip: true, q: "Si mañana dejas de recibir ingresos, ¿cuánto tiempo cubres tus gastos?", h: "Pagando lo de siempre: comida, casa y cuentas.", o: [["Menos de un mes", 0], ["Como un mes", 8], ["Como 2 meses", 15], ["De 3 a 6 meses", 21], ["Más de 6 meses", 25]] },
  { p: 2, skip: true, q: "De cada S/ 100 que ganas, ¿cuánto se va en deudas?", h: "Suma cuotas de préstamos y tarjetas.", o: [["Más de S/ 40", 0], ["De S/ 20 a S/ 40", 6], ["Menos de S/ 20", 12], ["No tengo deudas", 15]] },
  { p: 2, q: "En el último año, ¿se te pasó algún pago?", h: "Tarjeta, préstamo o cuotas.", o: [["Sí, varias veces", 0], ["Una o dos veces", 5], ["No, o no tengo pagos", 10]] },
  { p: 3, q: "¿Inviertes tu dinero?", h: "Invertir es hacer que tu dinero genere más dinero.", o: [["Todavía no", 0], ["Sí, en depósito a plazo", 6], ["Sí, en fondos o en acciones", 11], ["Sí, en varias cosas", 15]] },
  { p: 3, q: "¿Estás ahorrando para algo?", h: "Un viaje, un departamento, un negocio u otra meta.", o: [["No por ahora", 0], ["Sí, tengo una idea", 5], ["Sí, sé cuánto y para cuándo", 10]] },
];
const AREAS = [
  { name: "Ahorro", icon: "M4 10h16v10H4z M8 10V7a4 4 0 0 1 8 0v3", steps: ["Separa un monto fijo el día que te pagan.", "Guárdalo en una cuenta que pague interés y compara su TREA.", "Sube el monto poco a poco hasta llegar al 20% de tus ingresos."] },
  { name: "Colchón de emergencia", icon: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", steps: ["Calcula cuánto gastas en un mes.", "Junta primero un mes en una cuenta aparte.", "Llega a 3 meses; a 6 si tus ingresos cambian."] },
  { name: "Deudas", icon: "M3 6h18v12H3z M3 10h18", steps: ["Anota cada deuda, su cuota y su costo anual (TCEA).", "Ponte al día antes que nada.", "Paga primero la deuda con la TCEA más alta."] },
  { name: "Crecimiento", icon: "M4 18l6-6 4 4 6-8 M15 8h5v5", steps: ["Ponle monto y fecha a una meta.", "Antes de invertir, ten tu colchón.", "Aprende cómo funciona cada producto y cuánto cobra."] },
];
const TREE = (() => {
  const end = [["Tengo otra pregunta", "start"], ["Listo, gracias", "fin"]];
  const year = (m) => [`Si guardas S/ ${m} al mes, en un año juntas S/ ${(m * 12).toLocaleString("en-US")}, sin contar intereses. Te sugiero separarlo el mismo día que te pagan.`, [["¿Dónde lo guardo?", "donde"], ...end]];
  const topics = [["Quiero ahorrar", "ahorrar"], ["Tengo deudas", "deudas"], ["Quiero invertir", "invertir"]];
  return {
    start: ["Claro. ¿Sobre qué quieres conversar?", topics],
    ahorrar: ["Buena idea. Empecemos con un monto cómodo: ¿cuánto podrías guardar al mes?", [["S/ 50", "a50"], ["S/ 100", "a100"], ["S/ 200", "a200"]]],
    a50: year(50), a100: year(100), a200: year(200),
    donde: ["En una cuenta de ahorros que pague interés y esté separada de la que usas a diario. Compara la TREA antes de elegir.", end],
    deudas: ["Vamos paso a paso. Primero anota cada deuda, su cuota y su costo anual (TCEA). ¿Estás al día con tus pagos?", [["Sí, estoy al día", "aldia"], ["Tengo atrasos", "atraso"]]],
    aldia: ["Muy bien. Con lo que te sobre cada mes, adelanta primero la deuda con la TCEA más alta.", end],
    atraso: ["Lo primero es ponerte al día. Habla con tu banco y pide opciones antes de que la deuda crezca.", end],
    invertir: ["Antes de invertir, una pregunta: ¿ya tienes ahorrados 3 meses de gastos?", [["Sí, los tengo", "colchon"], ["Todavía no", "sincolchon"]]],
    colchon: ["Entonces puedes empezar a aprender sobre fondos mutuos: cómo funcionan, qué riesgo tienen y cuánto cobran. No te diré qué comprar.", end],
    sincolchon: ["Te conviene juntar eso primero. Así no tendrás que retirar tu inversión por una emergencia.", end],
    nose: ["Todavía estoy en beta y solo sé conversar sobre ahorro, deudas e inversión. ¿Por cuál empezamos?", topics],
    fin: ["Gracias por probar Qipu IA. Vuelve cuando quieras revisar tu avance.", [["Empezar de nuevo", "start"]]],
  };
})();
const FACES = [["Muy mala", "M8 17c2-3 6-3 8 0"], ["Mala", "M8.5 16.5c2-1.5 5-1.5 7 0"], ["Regular", "M8.5 15.5h7"], ["Buena", "M8.5 14.5c2 1.5 5 1.5 7 0"], ["Muy buena", "M8 14c1 4 7 4 8 0z"]];
const WHENS = [["En 1 semana", 7], ["En 1 mes", 30], ["En 3 meses", 90]];

/* ---------- estado ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const saved = (() => { try { return JSON.parse(sessionStorage.getItem("qipu.test")) || {}; } catch { return {}; } })();
const state = {
  view: "intro", step: 0, fill: false,
  answers: Array.isArray(saved.answers) && saved.answers.length === 7 ? saved.answers : Array(7).fill(undefined),
  prev: saved.prev ?? null, user: null, profile: null, authReady: false,
  chat: { msgs: [], node: "start", typing: false, seen: 0 }, when: 1, rated: false,
  enter: false, fresh: false, dir: null, pct: 0, peers: null,
};
const persist = () => { try { sessionStorage.setItem("qipu.test", JSON.stringify({ answers: state.answers, prev: state.prev })); } catch {} };
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isEmpty = (a, i) => a[i] === undefined || a[i] === null;
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;

function compute(answers = state.answers) {
  const got = [0, 0, 0, 0], of = [0, 0, 0, 0]; let answered = 0;
  QUESTIONS.forEach((q, i) => {
    if (isEmpty(answers, i)) return;
    answered++; got[q.p] += q.o[answers[i]][1]; of[q.p] += Math.max(...q.o.map((o) => o[1]));
  });
  const pts = got.map((v, i) => (of[i] ? Math.round((v / of[i]) * 25) : null));
  const known = pts.filter((v) => v !== null);
  const score = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / (known.length * 25)) * 100) : 0;
  return { pts, score, answered };
}
const tierOf = (s) => s >= 70
  ? { name: "Saludable", fg: "#0e674b", bg: "#caf1e2", text: "Tienes buenas bases. Ahora toca hacer crecer tu dinero." }
  : s >= 40 ? { name: "En camino", fg: "#8c5414", bg: "#fcecd7", text: "Vas avanzando, pero un imprevisto todavía te puede golpear." }
  : { name: "En riesgo", fg: "#a92323", bg: "#fbeaea", text: "Primero conviene ordenar la base, con pasos pequeños." };
const hasResult = () => QUESTIONS.every((q, i) => !isEmpty(state.answers, i) || q.skip) && compute().answered >= 4;

/* ---------- toasts y diálogos ---------- */
function toast(text, type = "info", ms = 4500) {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span></span><button type="button" aria-label="Cerrar aviso">×</button>`;
  el.firstChild.textContent = text;
  const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 200); };
  el.querySelector("button").onclick = kill;
  const box = $("#toasts"); box.append(el);
  try { box.hidePopover(); } catch {} try { box.showPopover(); } catch {}
  setTimeout(kill, ms);
}
const X = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
function closeDlg(d) { if (!d.open || d.classList.contains("out")) return; d.classList.add("out"); setTimeout(() => d.close(), 170); }
function openDialog(title, html, onOpen) {
  const d = document.createElement("dialog");
  d.innerHTML = `<div class="dlg-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" aria-label="Cerrar" data-close>${X}</button></div><div class="dlg-body">${html}</div>`;
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDlg(d); });
  d.addEventListener("cancel", (e) => { e.preventDefault(); closeDlg(d); });
  d.addEventListener("close", () => d.remove());
  document.body.append(d); d.showModal(); onOpen?.(d); return d;
}
const facesHtml = (sel) => `<div class="faces" role="group" aria-label="Elige una carita">${FACES.map((f, i) => `<button type="button" class="face" data-face="${i + 1}" aria-label="${f[0]}" aria-pressed="${sel === i + 1}"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 9.5h.01M15 9.5h.01"/><path d="${f[1]}"/></svg></button>`).join("")}</div>`;

/* ---------- cabecera y cuenta ---------- */
const initials = (u) => (u.displayName || u.email || "?").trim()[0].toUpperCase();
const avatar = (u) => `<span class="avatar" aria-hidden="true">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : esc(initials(u))}</span>`;
function renderAuth() {
  const u = state.user, slot = $("#auth-slot"), dr = $("#drawer-auth");
  if (!state.authReady) { slot.innerHTML = ""; dr.innerHTML = ""; return; }
  if (!u) {
    slot.innerHTML = `<button type="button" class="btn solid" data-act="signup">Crear cuenta</button>`;
    dr.innerHTML = "";
    return;
  }
  slot.innerHTML = `<div class="menu-wrap"><button type="button" class="profile-btn" id="profile-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="profile-menu">${avatar(u)}<span class="name">${esc(u.displayName || "Mi perfil")}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="menu" id="profile-menu" role="menu" hidden><div class="head"><b>${esc(u.displayName || "Mi perfil")}</b><div class="muted small">${esc(u.email || "")}</div></div>
    <button type="button" role="menuitem" data-act="signout">Cerrar sesión</button><button type="button" role="menuitem" class="danger" data-act="delete">Eliminar mi cuenta</button></div></div>`;
  dr.innerHTML = "";
}
function toggleMenu(open) {
  const b = $("#profile-btn"), m = $("#profile-menu"); if (!b) return;
  const o = open ?? m.hidden; m.hidden = !o; b.setAttribute("aria-expanded", String(o));
  if (o) m.querySelector("button")?.focus();
}
function toggleDrawer(open) {
  const b = $("#burger"), d = $("#drawer"); const o = open ?? d.hidden;
  d.hidden = !o; b.setAttribute("aria-expanded", String(o)); b.setAttribute("aria-label", o ? "Cerrar menú" : "Abrir menú");
}
const GLOGO = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
function openSignup(ctx) {
  openDialog(ctx === "save" ? "Guarda tu puntaje" : "Entra a Qipu", `<p class="muted">Entra con Google en un clic. Solo guardamos tu nombre, tu correo y tu puntaje.</p>
    <button type="button" class="btn google lg" id="su-go">${GLOGO}Continuar con Google</button>
    <p class="muted small">Al continuar aceptas la <a href="./privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</p>`, (d) => {
    $("#su-go", d).onclick = async () => {
      const b = $("#su-go", d); b.classList.add("loading"); b.lastChild.textContent = "Conectando…";
      try { await signIn(); closeDlg(d); } catch (e) { b.classList.remove("loading"); b.lastChild.textContent = "Continuar con Google"; authError(e); }
    };
  });
}
function authError(e) {
  const c = e?.code || "";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return toast("Cancelaste el inicio de sesión.");
  if (c === "auth/popup-blocked") return toast("Tu navegador bloqueó la ventana. Permite ventanas emergentes e inténtalo otra vez.", "error");
  if (c === "auth/unauthorized-domain") return toast("Este sitio aún no está autorizado para iniciar sesión.", "error");
  if (c === "app/no-config") return toast("El inicio de sesión estará disponible muy pronto.", "error");
  toast("No pudimos iniciar sesión. Inténtalo otra vez.", "error");
}
async function signIn() {
  const user = await backend.signInGoogle();
  let profile = null; try { profile = await backend.getProfile(user.uid); } catch {}
  state.profile = profile;
  if (profile?.lastScore != null && state.prev == null) state.prev = profile.lastScore;
  toast(profile ? `Hola de nuevo, ${(user.displayName || "").split(" ")[0] || "bienvenido"}.` : "Cuenta creada. ¡Bienvenido a Qipu!", "success");
  if (hasResult()) await saveScore(user, !profile); else if (!profile) { try { await backend.saveProfile(user, { lastScore: 0, prevScore: null, pillars: [0, 0, 0, 0], answers: Array(7).fill(null) }, true); } catch {} }
}
async function saveScore(user = state.user, isNew = false, quiet = false) {
  if (!user) return;
  const r = compute();
  try {
    await backend.saveProfile(user, { lastScore: r.score, prevScore: state.prev ?? state.profile?.lastScore ?? null, pillars: r.pts.map((v) => v ?? 0), answers: state.answers.map((a) => (a === undefined ? null : a)) }, isNew);
    state.profile = { ...(state.profile || {}), lastScore: r.score };
    if (!quiet) toast("Puntaje guardado en tu perfil.", "success");
    if (state.view === "result") render();
  } catch { toast("No pudimos guardar tu puntaje. Inténtalo otra vez.", "error"); }
}
async function doSignOut() { try { await backend.signOutUser(); toast("Cerraste sesión."); } catch { toast("No pudimos cerrar la sesión.", "error"); } }
function confirmDelete() {
  openDialog("¿Eliminar tu cuenta?", `<p class="muted">Borramos tu perfil y tu puntaje. No se puede deshacer.</p>
    <div class="dlg-actions"><button type="button" class="btn outline" data-close>Cancelar</button><button type="button" class="btn solid" id="del-go" style="background:var(--danger-600);border-color:var(--danger-600)">Sí, eliminar</button></div>`, (d) => {
    $("#del-go", d).onclick = async (e) => {
      e.target.disabled = true; e.target.textContent = "Eliminando…";
      try { await backend.deleteAccount(state.user); closeDlg(d); toast("Tu cuenta y tus datos fueron eliminados.", "success"); }
      catch { e.target.disabled = false; e.target.textContent = "Sí, eliminar"; toast("No pudimos eliminar la cuenta. Inténtalo otra vez.", "error"); }
    };
  });
}

/* ---------- vistas ---------- */
const route = () => ({ "": "intro", "#preguntas": "quiz", "#resultado": "result", "#ia": "chat" }[location.hash] || "intro");
function go(view) { location.hash = { intro: "", quiz: "#preguntas", result: "#resultado", chat: "#ia" }[view]; if (location.hash === "" ) onRoute(); }
function onRoute() {
  let v = route();
  if (v === "result" && !hasResult()) v = "quiz";
  if (v !== "quiz") state.pct = 0;
  state.view = v; state.enter = true; render(); window.scrollTo(0, 0); $("#app").focus({ preventScroll: true });
}
function render() {
  const v = state.view; state.fresh = state.enter; state.enter = false;
  $("#app").innerHTML = ({ intro: introView, quiz: quizView, result: resultView, chat: chatView })[v]();
  const fresh = state.fresh; state.fresh = false; state.dir = null;
  v === "chat" ? $("#nav-measure").removeAttribute("aria-current") : $("#nav-measure").setAttribute("aria-current", "page");
  v === "chat" ? $("#nav-ia").setAttribute("aria-current", "page") : $("#nav-ia").removeAttribute("aria-current");
  if (v === "chat") { state.chat.seen = state.chat.msgs.length; scrollChat(); }
  if (v === "result") { if (fresh) setTimeout(() => animateGauge(compute().score), 350); if (!state.peers) loadPeers(); }
}
const CHECK = `<svg class="check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-11"/></svg>`;
function introView() {
  const resume = state.answers.some((a) => a !== undefined), done = resume && hasResult();
  return `<div class="wrap narrow"><section class="card hero ${state.fresh ? "reveal" : ""}">
    <h1>Calcula tu salud financiera</h1>
    <p class="muted">7 preguntas sobre ahorro, colchón, deudas e inversión. Recibes un puntaje de 0 a 100 y qué hacer para subirlo.</p>
    <ul><li style="--i:0">${CHECK}<span>Toma cerca de 1 minuto.</span></li><li style="--i:1">${CHECK}<span>Sin DNI, nombre ni claves. Tu puntaje se suma de forma anónima.</span></li><li style="--i:2">${CHECK}<span>Puedes omitir las preguntas más difíciles.</span></li></ul>
    <div class="btn-row"><button type="button" class="btn solid lg" data-act="start">${done ? "Ver mi resultado" : "Empezar"}</button>${done ? `<button type="button" class="btn outline lg" data-act="restart">Volver a evaluarme</button>` : ""}</div>
  </section></div>`;
}
function quizView() {
  const q = QUESTIONS[state.step], sel = state.answers[state.step], n = state.step + 1;
  const counter = !state.fill && state.step >= 4 ? (state.step === 6 ? "Última pregunta" : `Ya casi: faltan ${7 - state.step}`) : `Pregunta ${n} de 7`;
  const lastStep = state.fill ? !QUESTIONS.some((x, k) => k > state.step && isEmpty(state.answers, k)) : state.step === 6;
  const pct = Math.round((n / 7) * 100), from = state.pct; state.pct = pct;
  return `<div class="wrap narrow"><section class="card ${state.fresh ? "reveal" : ""}" aria-labelledby="q">
    <div class="quiz-top"><div class="small muted" style="display:flex;justify-content:space-between"><span>${AREAS[q.p].name}</span><span>${counter}</span></div><div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${n}"><i style="width:${pct}%;--from:${from}%"></i></div></div>
    <fieldset class="${state.dir || ""}"><legend id="q">${esc(q.q)}</legend><p class="muted hint">${esc(q.h)}</p>
    ${q.o.map((o, i) => `<label class="opt"><input type="radio" name="opt" value="${i}" ${sel === i ? "checked" : ""}><span class="radio"></span><span>${esc(o[0])}</span></label>`).join("")}</fieldset>
    <div class="quiz-foot"><button type="button" class="btn outline" data-act="back">Atrás</button><div>${q.skip ? `<button type="button" class="btn ghost" data-act="skip">Omitir</button>` : ""}<button type="button" class="btn solid" data-act="next" ${typeof sel === "number" ? "" : "disabled"}>${lastStep ? "Ver mi puntaje" : "Continuar"}</button></div></div>
  </section></div>`;
}
function gauge(score, shown = score) {
  const t = Math.PI * (1 - shown / 100), x = (120 + 100 * Math.cos(t)).toFixed(1), y = (120 - 100 * Math.sin(t)).toFixed(1);
  return `<svg class="gauge" viewBox="0 0 240 140" role="img" aria-label="Medidor: ${score} de 100, de rojo a verde"><path d="M20 120 A100 100 0 0 1 89.1 24.9" fill="none" stroke="#c92929" stroke-width="16"/><path d="M89.1 24.9 A100 100 0 0 1 178.8 39.1" fill="none" stroke="#ee9322" stroke-width="16"/><path d="M178.8 39.1 A100 100 0 0 1 220 120" fill="none" stroke="#16a377" stroke-width="16"/><circle id="g-dot" cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#1c1c1c" stroke-width="4"/><text id="g-num" class="num" x="120" y="106" text-anchor="middle" font-size="44" fill="#1c1c1c">${shown}</text><text x="120" y="126" text-anchor="middle" font-size="12" fill="#4f575e">de 100</text><text x="20" y="138" text-anchor="middle" font-size="10" fill="#4f575e">0</text><text x="220" y="138" text-anchor="middle" font-size="10" fill="#4f575e">100</text></svg>`;
}
function animateGauge(score) {
  const dot = $("#g-dot"), num = $("#g-num");
  if (!dot || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (dot) { const t = Math.PI * (1 - score / 100); dot.setAttribute("cx", (120 + 100 * Math.cos(t)).toFixed(1)); dot.setAttribute("cy", (120 - 100 * Math.sin(t)).toFixed(1)); num.textContent = score; } return; }
  const t0 = performance.now(), D = 1100;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / D), v = score * (1 - Math.pow(1 - k, 3)), t = Math.PI * (1 - v / 100);
    dot.setAttribute("cx", (120 + 100 * Math.cos(t)).toFixed(1)); dot.setAttribute("cy", (120 - 100 * Math.sin(t)).toFixed(1)); num.textContent = Math.round(v);
    if (k < 1 && document.body.contains(dot)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function nudge(r) {
  const weakest = r.pts.map((v, i) => ({ v: v === null ? 26 : v, i })).sort((a, b) => a.v - b.v)[0].i;
  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i], a = state.answers[i];
    if (q.p !== weakest || isEmpty(state.answers, i)) continue;
    const better = q.o.map((o, k) => ({ v: o[1], k })).filter((o) => o.v > q.o[a][1]).sort((m, n) => m.v - n.v)[0];
    if (!better) continue;
    const ans = state.answers.slice(); ans[i] = better.k; const next = compute(ans).score;
    if (next > r.score) return `Estás cerca: un solo paso en ${AREAS[weakest].name.toLowerCase()} te lleva de ${r.score} a ${next} puntos.`;
  }
  return "";
}
function reminderCard() {
  const rem = store.get("qipu.reminder", null), u = state.user, done = !!rem;
  return `<section class="card"><div class="card-head"><h2>¿Cuándo quieres volver a medirte?</h2></div>
    <form class="card-body" id="rem-form" novalidate>
      <div class="chips" role="group" aria-label="Cuándo recordarte">${WHENS.map((w, i) => `<button type="button" class="chip" data-when="${i}" aria-pressed="${state.when === i}" ${done ? "disabled" : ""}>${w[0]}</button>`).join("")}</div>
      ${u ? `<p class="muted">Te escribiremos a <b>${esc(u.email || "")}</b>.</p>` : `<div class="field"><label for="rem-email">Tu correo</label><input id="rem-email" type="email" autocomplete="email" placeholder="nombre@correo.com" ${done ? "disabled" : ""}></div>`}
      <p class="err small" id="rem-err" role="alert" hidden></p>
      ${done ? `<p class="done">${CHECK}Listo: te escribiremos ${esc(rem.label.toLowerCase())}.</p>` : `<button type="submit" class="btn solid" id="rem-btn" style="align-self:flex-start">Recordármelo</button>`}
    </form></section>`;
}
function peersCard() {
  const p = state.peers;
  if (!p || p.error) return "";
  const head = `<div class="card-head"><h2>Otras personas</h2></div>`;
  if (p.loading) return `<section class="card">${head}<div class="card-body"><div class="skeleton" style="width:70%"></div><div class="skeleton"></div><div class="skeleton" style="width:85%"></div></div></section>`;
  const { total, below, top, mine } = p, pct = total ? Math.round((below / total) * 100) : 0;
  const lead = total < 5 ? "Eres de las primeras personas en medirse." : pct >= 1 ? `Estás por encima del ${pct}% de las personas.` : "Todavía hay personas por encima de ti. Un paso a la vez.";
  const sub = total < 5 ? "La comparación mejora a medida que más gente se mide." : `${total} personas se midieron en Qipu.`;
  const row = (label, v, i, me) => `<li class="peer-row"><span class="rank">${label}</span><div class="peer-bar"><i style="width:${v}%;--i:${i};${me ? "background:var(--primary-500)" : ""}"></i></div><b>${v}</b></li>`;
  return `<section class="card">${head}<div class="card-body"><div><p class="peers-lead">${lead}</p><p class="muted">${sub}</p></div>
    <ul class="peer-list" aria-label="Puntajes más altos">${top.map((v, i) => row("#" + (i + 1), v, i, false)).join("")}${row("Tú", mine, top.length, true)}</ul>
    <p class="muted small">Todo es anónimo: solo guardamos el número, sin nombre, correo ni foto.</p></div></section>`;
}
async function loadPeers() {
  const mine = compute().score; state.peers = { loading: true }; paintPeers();
  try { state.peers = { ...(await backend.getComparison(mine)), mine }; } catch { state.peers = { error: true }; }
  paintPeers();
}
async function shareScore() {
  const mine = compute().score;
  let done = false; try { done = sessionStorage.getItem("qipu.shared") === "1"; } catch {}
  if (!done) { try { await backend.addScore(mine); try { sessionStorage.setItem("qipu.shared", "1"); } catch {} } catch {} }
  await loadPeers();
}
function paintPeers() { const el = $("#peers"); if (el && state.view === "result") el.innerHTML = peersCard(); }
function resultView() {
  const r = compute(), t = tierOf(r.score), skipped = QUESTIONS.filter((q, i) => isEmpty(state.answers, i)).length, u = state.user, nd = nudge(r), f = state.fresh;
  const color = (v) => (v === null ? "#8e8a7d" : v >= 18 ? "#12825f" : v >= 10 ? "#a6620d" : "#a92323");
  const ICON = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return `<div class="wrap ${f ? "fresh" : ""}"><div class="page-title"><h1>Tu resultado</h1><div class="page-actions"><button type="button" class="btn ghost sm" data-act="restart">${ICON("M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5")}Volver a evaluarme</button><a class="btn outline sm" href="#ia">${ICON("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z")}IA Beta</a></div></div>
  <div class="stack">
  ${skipped ? `<section class="card notice ${f ? "reveal" : ""}" style="--d:0"><div><b>Omitiste ${skipped === 1 ? "1 pregunta" : skipped + " preguntas"}</b><div class="muted">Complétalas para que tu puntaje sea más preciso.</div></div><button type="button" class="btn solid" data-act="complete">Completar preguntas</button></section>` : ""}
  <div class="grid2">
    <div class="stack">
      <section class="card ${f ? "reveal" : ""}" style="--d:1"><div class="card-head"><h2>Salud financiera</h2><span class="badge" style="color:${t.fg};background:${t.bg}">${t.name}</span></div>
        <div class="card-body center">${gauge(r.score, f ? 0 : r.score)}<p class="muted">${t.text}</p>
          <div class="legend small muted"><span><b style="color:#c92929">●</b> 0–39 En riesgo</span><span><b style="color:#ee9322">●</b> 40–69 En camino</span><span><b style="color:#16a377">●</b> 70–100 Saludable</span></div>
          <span class="small muted">Con ${r.answered} de 7 respuestas${state.prev != null ? ` · La vez pasada: <b>${state.prev}</b>` : ""}</span>
          ${nd ? `<p class="nudge">${esc(nd)}</p>` : ""}
          ${u ? `<p class="done">${CHECK}Puntaje guardado en tu perfil</p>` : `<button type="button" class="btn solid lg" data-act="save">Guardar mi puntaje</button>`}
        </div></section>
      <div class="${f ? "reveal" : ""}" style="--d:3">${reminderCard()}</div>
    </div>
    <div class="stack">
      <section class="card ${f ? "reveal" : ""}" style="--d:2"><div class="card-head"><h2>En qué se basa</h2></div>
        ${AREAS.map((a, i) => `<div class="pillar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f4f49" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${a.icon}"/></svg><div class="body"><div class="row"><b>${a.name}</b><span class="muted">${r.pts[i] === null ? "Sin dato" : r.pts[i] + " / 25"}</span></div><div class="bar-track"><i style="width:${(r.pts[i] || 0) * 4}%;background:${color(r.pts[i])};--i:${i}"></i></div><button type="button" class="more" data-pillar="${i}" aria-label="Cómo mejorar ${a.name}">Cómo mejorar</button></div></div>`).join("")}
      </section>
      <div id="peers" class="${f ? "reveal" : ""}" style="--d:4">${peersCard()}</div>
    </div>
  </div></div></div>`;
}
function pillarDialog(i) {
  const r = compute(); let best = null, skipped = false;
  QUESTIONS.forEach((q, k) => {
    if (q.p !== i) return;
    if (isEmpty(state.answers, k)) { skipped = true; return; }
    const cur = q.o[state.answers[k]][1], nxt = q.o.map((o, x) => ({ v: o[1], x })).filter((o) => o.v > cur).sort((a, b) => a.v - b.v)[0];
    if (!nxt) return;
    const ans = state.answers.slice(); ans[k] = nxt.x; const gain = compute(ans).score - r.score;
    if (!best || gain > best.gain) best = { gain, label: q.o[nxt.x][0] };
  });
  const tip = best ? `<div class="callout"><b>Tu mejor paso</b><span>${esc(best.label)}${best.gain > 0 ? ` · suma +${best.gain} a tu puntaje` : ""}</span></div>`
    : skipped ? `<div class="callout"><b>Responde la pregunta que omitiste</b><span>Así afinamos tu puntaje en esta área.</span></div>`
    : `<div class="callout" style="background:var(--success-50);border-color:var(--success-100);color:var(--success-700)"><b>¡Ya tienes el máximo aquí!</b></div>`;
  openDialog(AREAS[i].name, `<div class="big">${r.pts[i] === null ? "Sin dato" : r.pts[i] + " <span class=\"muted\" style=\"font:400 14px var(--font)\">de 25</span>"}</div>${tip}<div><b>Qué hacer</b><ol class="steps" style="margin-top:8px">${AREAS[i].steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>`);
}

/* ---------- chat ---------- */
function chatView() {
  const r = compute(), c = state.chat;
  const hello = hasResult() ? `Hola, soy Qipu. Tu puntaje es ${r.score} de 100 y donde más puedes mejorar es en ${AREAS[r.pts.map((v, i) => ({ v: v === null ? 26 : v, i })).sort((a, b) => a.v - b.v)[0].i].name.toLowerCase()}. ¿Por dónde empezamos?` : "Hola, soy Qipu. Puedo ayudarte con ahorro, deudas e inversión. ¿Por dónde empezamos?";
  const msgs = [{ me: false, text: hello }, ...c.msgs];
  return `<div class="wrap narrow"><section class="card chat" aria-label="Chat con Qipu IA">
    <div class="chat-head"><span class="logo-dot" aria-hidden="true">Q</span><div style="flex:1"><b>Qipu IA</b><div class="small muted" id="chat-status">${c.typing ? "Escribiendo…" : "En línea"}</div></div><span class="badge" style="background:#e3d7ff;color:#350192">Beta</span></div>
    <div class="chat-log" id="chat-log" role="log" aria-live="polite">${msgs.map((m, k) => `<div class="msg ${m.me ? "me" : ""} ${k - 1 >= c.seen ? "new" : ""}">${esc(m.text)}</div>`).join("")}${c.typing ? `<div class="typing" aria-label="Qipu está escribiendo"><i></i><i></i><i></i></div>` : ""}</div>
    <div class="replies">${c.typing ? "" : TREE[c.node][1].map(([l, to], k) => `<button type="button" class="btn outline" style="--i:${k}" data-reply="${to}" data-label="${esc(l)}">${esc(l)}</button>`).join("")}</div>
    <form class="compose" id="chat-form"><input type="text" id="chat-input" aria-label="Escribe tu mensaje" placeholder="Escribe tu pregunta" autocomplete="off" maxlength="200"><button type="submit" class="btn solid">Enviar</button></form>
  </section><p class="small muted" style="text-align:center;margin-top:12px">Beta: respuestas guiadas sobre ahorro, deudas e inversión. Contenido educativo, no asesoría de inversión.</p></div>`;
}
const scrollChat = () => { const l = $("#chat-log"); if (l) l.scrollTop = l.scrollHeight; };
function say(text, to) {
  if (state.chat.typing) return;
  state.chat.msgs.push({ me: true, text }); state.chat.typing = true; render();
  setTimeout(() => {
    state.chat.msgs.push({ me: false, text: TREE[to][0] }); state.chat.node = to; state.chat.typing = false;
    if (state.view === "chat") render();
    if (to === "fin" && !state.rated) setTimeout(() => state.view === "chat" && openFeedback(), 900);
  }, 900);
}
function route_text(t) { const l = t.toLowerCase(); return /deud|tarjeta|pr[eé]stamo|cuota/.test(l) ? "deudas" : /invert|fondo|acci[oó]n/.test(l) ? "invertir" : /ahorr|guard|junt/.test(l) ? "ahorrar" : "nose"; }

/* ---------- opinión ---------- */
async function sendFeedback(rating, comment) {
  try { await backend.addFeedback(rating, comment || ""); state.rated = true; try { sessionStorage.setItem("qipu.rated", "1"); } catch {} toast("¡Gracias por tu opinión!", "success"); return true; }
  catch { toast("No pudimos enviar tu opinión. Inténtalo otra vez.", "error"); return false; }
}
function openFeedback() {
  if (state.rated) return toast("Ya recibimos tu opinión. ¡Gracias!");
  openDialog("¿Qué te pareció Qipu IA?", facesHtml(0), (d) => {
    d.addEventListener("click", async (e) => { const f = e.target.closest("[data-face]"); if (f && (await sendFeedback(+f.dataset.face, ""))) closeDlg(d); });
  });
}
function renderFab(rating = 0) {
  const p = $("#fab-panel");
  if (state.rated) { p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>Gracias</b><button type="button" class="icon-btn" data-fab-close aria-label="Cerrar" style="margin:-8px -8px -8px 0">${X}</button></div><p class="ok">Ya recibimos tu opinión.</p>`; return; }
  p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>¿Cómo te va con Qipu?</b><button type="button" class="icon-btn" data-fab-close aria-label="Cerrar" style="margin:-8px -8px -8px 0">${X}</button></div>${facesHtml(rating)}
    ${rating ? `<label class="sr-only" for="fb-text">Comentario opcional</label><textarea id="fb-text" rows="3" maxlength="500" placeholder="¿Qué mejorarías? (opcional)"></textarea><button type="button" class="btn solid" id="fb-send" data-rating="${rating}">Enviar</button>` : ""}`;
}
function toggleFab(open) {
  const p = $("#fab-panel"), b = $("#fab-btn"); const o = open ?? p.hidden; if (o) renderFab(); p.hidden = !o; b.setAttribute("aria-expanded", String(o));
}

/* ---------- formularios de correo ---------- */
async function submitEmail({ input, errEl, btn }) {
  const email = (input?.value || state.user?.email || "").trim().toLowerCase();
  if (!validEmail(email)) { errEl.textContent = "Escribe un correo válido, por ejemplo nombre@correo.com."; errEl.hidden = false; input?.setAttribute("aria-invalid", "true"); input?.focus(); return null; }
  errEl.hidden = true; input?.removeAttribute("aria-invalid");
  const label = btn.textContent; btn.disabled = true; btn.classList.add("loading"); btn.textContent = "Enviando…";
  try { return { email, status: await backend.addReminder(email, WHENS[state.when][1]) }; }
  catch (e) { btn.disabled = false; btn.classList.remove("loading"); btn.textContent = label; toast(e?.code === "app/no-config" ? "Esta función estará disponible muy pronto." : "No pudimos enviar tu correo. Inténtalo otra vez.", "error"); return null; }
}
/* ---------- eventos ---------- */
document.addEventListener("click", (e) => {
  const t = e.target;
  const menu = $("#profile-menu"); if (menu && !menu.hidden && !t.closest(".menu-wrap")) toggleMenu(false);
  const fab = $("#fab-panel"); if (!fab.hidden && !t.closest("#fab")) toggleFab(false);
  if (t.closest("#profile-btn")) return toggleMenu();
  if (t.closest("#burger")) return toggleDrawer();
  if (t.closest("#fab-btn")) return toggleFab();
  if (t.closest("[data-fab-close]")) return toggleFab(false);
  const face = t.closest("#fab-panel [data-face]"); if (face) return renderFab(+face.dataset.face);
  const send = t.closest("#fab-send"); if (send) { send.disabled = true; sendFeedback(+send.dataset.rating, $("#fb-text").value).then((ok) => { ok ? (renderFab(), setTimeout(() => toggleFab(false), 1800)) : (send.disabled = false); }); return; }
  const when = t.closest("[data-when]"); if (when) { state.when = +when.dataset.when; $$all("[data-when]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.when === state.when))); return; }
  const pil = t.closest("[data-pillar]"); if (pil) return pillarDialog(+pil.dataset.pillar);
  const rep = t.closest("[data-reply]"); if (rep) return say(rep.dataset.label, rep.dataset.reply);
  const a = t.closest("[data-act]"); if (!a) { if (t.closest("#drawer a")) toggleDrawer(false); return; }
  const act = a.dataset.act; if (a.tagName === "A") e.preventDefault();
  toggleDrawer(false);
  ({
    home() { state.view = "intro"; location.hash === "" ? onRoute() : (location.hash = ""); },
    measure() { go(hasResult() ? "result" : state.answers.some((x) => x !== undefined) ? "quiz" : "intro"); },
    start() { if (hasResult()) return go("result"); state.step = Math.max(0, state.answers.findIndex((x, i) => x === undefined)); state.fill = false; go("quiz"); },
    restart() { if (hasResult()) state.prev = compute().score; state.step = 0; state.fill = false; state.peers = null; persist(); go("quiz"); onRoute(); },
    back() { if (state.fill) { state.fill = false; return go("result"); } if (state.step === 0) return go("intro"); state.dir = "back"; state.step--; render(); },
    next() { advance(state.answers[state.step]); },
    skip() { advance(null); },
    complete() { const i = QUESTIONS.findIndex((q, k) => isEmpty(state.answers, k)); state.step = i < 0 ? 0 : i; state.fill = true; go("quiz"); onRoute(); },
    save() { openSignup("save"); },
    signup() { openSignup(); },
    signout() { toggleMenu(false); doSignOut(); },
    delete() { toggleMenu(false); confirmDelete(); },
  })[act]?.();
});
const $$all = (s) => [...document.querySelectorAll(s)];
function advance(value) {
  const answers = state.answers.slice(); answers[state.step] = value; state.answers = answers;
  let next = state.step === 6 ? -1 : state.step + 1;
  if (state.fill) next = QUESTIONS.findIndex((q, k) => k > state.step && isEmpty(answers, k));
  persist();
  if (next < 0) {
    state.fill = false;
    if (state.user) saveScore(state.user, false, false);
    state.peers = { loading: true }; shareScore();
    return go("result");
  }
  state.dir = "fwd"; state.step = next; render(); $("#app").focus({ preventScroll: true });
}
document.addEventListener("change", (e) => {
  if (e.target.name === "opt") { state.answers[state.step] = +e.target.value; persist(); $("[data-act=next]").disabled = false; }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault(); const f = e.target;
  if (f.id === "rem-form") {
    const r = await submitEmail({ input: $("#rem-email"), errEl: $("#rem-err"), btn: $("#rem-btn") });
    if (r) { store.set("qipu.reminder", { label: WHENS[state.when][0] }); toast("Recordatorio programado. Te escribiremos pronto.", "success"); render(); }
  } else if (f.id === "chat-form") {
    const i = $("#chat-input"), t = i.value.trim(); if (t) { i.value = ""; say(t, route_text(t)); }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if ($("#profile-menu") && !$("#profile-menu").hidden) { toggleMenu(false); $("#profile-btn").focus(); }
  if (!$("#drawer").hidden) { toggleDrawer(false); $("#burger").focus(); }
  if (!$("#fab-panel").hidden) { toggleFab(false); $("#fab-btn").focus(); }
});
window.addEventListener("hashchange", onRoute);

/* ---------- arranque ---------- */
try { state.rated = sessionStorage.getItem("qipu.rated") === "1"; } catch {}
onRoute();
backend.onAuthChange(async (user) => {
  const was = state.user; state.user = user; state.authReady = true;
  if (user && !was) { try { state.profile = await backend.getProfile(user.uid); if (state.profile?.lastScore != null && state.prev == null) state.prev = state.profile.lastScore; } catch {} }
  if (!user) state.profile = null;
  renderAuth(); if (state.view === "result" || state.view === "chat") render();
}).catch(() => { state.authReady = true; renderAuth(); });
if (!backend.enabled) { state.authReady = true; renderAuth(); }
