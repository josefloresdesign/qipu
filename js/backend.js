import { firebaseConfig } from "./firebase-config.js";

const V = "11.0.2";
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
export const enabled = !!(firebaseConfig && firebaseConfig.apiKey);
let api = null;

async function load() {
  if (api) return api;
  if (!enabled) throw Object.assign(new Error("sin-config"), { code: "app/no-config" });
  const [app, auth, fs] = await Promise.all([
    import(CDN + "firebase-app.js"),
    import(CDN + "firebase-auth.js"),
    import(CDN + "firebase-firestore.js"),
  ]);
  const a = app.initializeApp(firebaseConfig);
  api = { auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, F: fs };
  return api;
}

export async function onAuthChange(cb) {
  if (!enabled) return cb(null);
  const { auth, A } = await load();
  A.onAuthStateChanged(auth, cb);
}

export async function signInGoogle() {
  const { auth, A } = await load();
  const res = await A.signInWithPopup(auth, new A.GoogleAuthProvider());
  return res.user;
}

export async function signOutUser() {
  const { auth, A } = await load();
  await A.signOut(auth);
}

export async function getProfile(uid) {
  const { db, F } = await load();
  const snap = await F.getDoc(F.doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveProfile(user, data, isNew) {
  const { db, F } = await load();
  const doc = {
    name: (user.displayName || "").slice(0, 100),
    email: user.email || "",
    photoURL: user.photoURL || null,
    ...data,
    updatedAt: F.serverTimestamp(),
  };
  if (isNew) doc.createdAt = F.serverTimestamp();
  await F.setDoc(F.doc(db, "users", user.uid), doc, { merge: true });
}

export async function deleteAccount(user) {
  const { db, F, auth, A } = await load();
  try { await F.deleteDoc(F.doc(db, "ranking", user.uid)); } catch (e) { if (e.code !== "permission-denied") throw e; }
  await F.deleteDoc(F.doc(db, "users", user.uid));
  try {
    await A.deleteUser(auth.currentUser);
  } catch (e) {
    if (e.code !== "auth/requires-recent-login") throw e;
    await A.reauthenticateWithPopup(auth.currentUser, new A.GoogleAuthProvider());
    await A.deleteUser(auth.currentUser);
  }
}

async function createOnce(col, id, data) {
  const { db, F } = await load();
  try {
    await F.setDoc(F.doc(db, col, id), { ...data, createdAt: F.serverTimestamp() });
    return "created";
  } catch (e) {
    if (e.code === "permission-denied") return "exists"; // ya existía: las reglas no permiten sobrescribir
    throw e;
  }
}

export async function addReminder(email, days) {
  const { F } = await load();
  const dueAt = F.Timestamp.fromDate(new Date(Date.now() + days * 86400000));
  return createOnce("reminders", email, { email, dueAt });
}

export async function addFeedback(rating, comment) {
  const { db, F } = await load();
  await F.addDoc(F.collection(db, "feedback"), { rating, comment: comment.slice(0, 500), createdAt: F.serverTimestamp() });
}

// Top semanal: solo el primer nombre y el puntaje. Cada semana empieza de cero.
export function weekId(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); // jueves de la semana ISO
  const y = d.getUTCFullYear();
  return `${y}-W${String(Math.ceil(((d - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7)).padStart(2, "0")}`;
}

export async function saveRanking(user, score) {
  const { db, F } = await load();
  const name = ((user.displayName || "").trim().split(/\s+/)[0] || "Anónimo").slice(0, 12);
  await F.setDoc(F.doc(db, "ranking", user.uid), { name, score, week: weekId(), updatedAt: F.serverTimestamp() });
}

export async function getRanking() {
  const { db, F } = await load();
  const snap = await F.getDocs(F.query(F.collection(db, "ranking"), F.where("week", "==", weekId()), F.limit(200)));
  return snap.docs.map((d) => ({ uid: d.id, name: d.data().name, score: d.data().score })).sort((a, b) => b.score - a.score).slice(0, 10);
}
