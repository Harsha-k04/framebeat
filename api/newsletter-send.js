import { lateContacts } from "./contact.js"
import { canSend, sendNews } from "./_news.js"
import { ready } from "./_store.js"

// Vercel calls this once a day (see "crons" in vercel.json), at 19:00 Indian
// time. A second call on the same day does nothing.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store")
  if (ready()) await lateContacts().catch((e) => console.error("late contacts", e.message))
  if (!ready() || !canSend()) return res.status(200).json({ off: true })
  try {
    const done = await sendNews()
    console.log("newsletter", JSON.stringify(done))
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error("newsletter", e.message)
    return res.status(500).json({ error: "failed" })
  }
}
