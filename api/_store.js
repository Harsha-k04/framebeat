import crypto from "node:crypto"
import { cert, getApps, initializeApp } from "firebase-admin/app"
import { FieldValue, getFirestore } from "firebase-admin/firestore"

// Needs three settings in Vercel: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL
// and FIREBASE_PRIVATE_KEY, from the key file of the Firebase project. Without
// them likes and comments stay hidden.
// Collections:
//   blogPages/ARTICLE     { likes, comments: [approved, newest first] }
//   blogComments/ID       every waiting or approved comment
//   blogLikes/HASH        one per visitor and article
//   blogLimits/DAY_HASH   counts per visitor and day, against spam

const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail } = process.env
// Vercel can keep the key in one line, in quotes, with \\n for a new line.
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim().replace(/^"|"$/g, "").replace(/\\n/g, "\n")
export const ready = () => Boolean(projectId && clientEmail && privateKey)

let db
export function store() {
  if (!db) {
    const app = getApps().find((a) => a.name === "blog") ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) }, "blog")
    db = getFirestore(app)
  }
  return db
}
export function useStore(other) {
  db = other
}

const secret = () => crypto.createHash("sha256").update(`framebeat-comments:${privateKey}`).digest()
export const sign = (text) => crypto.createHmac("sha256", secret()).update(text).digest("base64url")
export const same = (a, b) => {
  const [x, y] = [Buffer.from(String(a)), Buffer.from(String(b))]
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

export const today = () => new Date().toISOString().slice(0, 10)
const SHOWN = 100

const page = (slug) => store().collection("blogPages").doc(slug)
const comments = () => store().collection("blogComments")

export async function readPage(slug) {
  const data = (await page(slug).get()).data() ?? {}
  return { likes: data.likes ?? 0, comments: data.comments ?? [] }
}

// True while the visitor is under the limit for today.
export async function allowed(kind, who, limit) {
  const ref = store().collection("blogLimits").doc(`${today()}_${kind}_${sign(`${today()}:${who}`).slice(0, 24)}`)
  return store().runTransaction(async (t) => {
    const count = (await t.get(ref)).data()?.count ?? 0
    if (count >= limit) return false
    t.set(ref, { count: count + 1, day: today() })
    return true
  })
}

export async function setLike(slug, visitor, on) {
  const mine = store().collection("blogLikes").doc(sign(`${slug}:${visitor}`).slice(0, 32))
  return store().runTransaction(async (t) => {
    const [had, now] = [(await t.get(mine)).exists, (await t.get(page(slug))).data()?.likes ?? 0]
    if (had === on) return now
    const likes = Math.max(0, now + (on ? 1 : -1))
    t.set(page(slug), { likes }, { merge: true })
    if (on) t.set(mine, { slug, day: today() })
    else t.delete(mine)
    return likes
  })
}

export async function addComment(comment) {
  const ref = comments().doc()
  await ref.set({ ...comment, status: "waiting", createdAt: FieldValue.serverTimestamp(), day: today() })
  return ref.id
}

export async function listComments() {
  const [waiting, approved] = await Promise.all(
    ["waiting", "approved"].map(async (status) => (await comments().where("status", "==", status).limit(200).get()).docs)
  )
  const rows = (docs) => docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.day < b.day ? 1 : -1))
  return { waiting: rows(waiting), approved: rows(approved) }
}

export const readComment = async (id) => {
  const doc = await comments().doc(id).get()
  return doc.exists ? { id, ...doc.data() } : null
}

// "approve" shows a comment. "remove" deletes it for good, also when it was shown.
export async function decide(id, action) {
  const ref = comments().doc(id)
  return store().runTransaction(async (t) => {
    const doc = await t.get(ref)
    if (!doc.exists) return false
    const c = doc.data()
    const now = (await t.get(page(c.slug))).data()?.comments ?? []
    const others = now.filter((x) => x.id !== id)
    if (action === "approve") {
      const list = [{ id, name: c.name, text: c.text, day: c.day }, ...others].sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, SHOWN)
      t.set(page(c.slug), { comments: list }, { merge: true })
      t.update(ref, { status: "approved" })
    } else {
      if (others.length !== now.length) t.set(page(c.slug), { comments: others }, { merge: true })
      t.delete(ref)
    }
    return true
  })
}

// Yesterday's counters are of no use any more.
export async function tidy() {
  const old = await store().collection("blogLimits").where("day", "<", today()).limit(100).get()
  await Promise.all(old.docs.map((d) => d.ref.delete()))
}
