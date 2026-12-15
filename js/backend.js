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

// Puntajes anónimos: solo el número, sin nombre, sin correo y sin foto.
export async function addScore(score) {
  const { db, F } = await load();
  await F.addDoc(F.collection(db, "scores"), { score, createdAt: F.serverTimestamp() });
}

export async function getComparison(score) {
  const { db, F } = await load();
  const col = F.collection(db, "scores");
  const [all, below, top] = await Promise.all([
    F.getCountFromServer(col),
    F.getCountFromServer(F.query(col, F.where("score", "<", score))),
    F.getDocs(F.query(col, F.orderBy("score", "desc"), F.limit(5))),
  ]);
  return { total: all.data().count, below: below.data().count, top: top.docs.map((d) => d.data().score) };
}
