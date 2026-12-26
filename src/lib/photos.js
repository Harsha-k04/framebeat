// Free photos in the public domain, found with Openverse. No key is needed:
// each visitor's browser asks Openverse itself.
const API = "https://api.openverse.org/v1/images/"
const kept = {}

export async function findPhotos(words) {
  const q = words.trim().toLowerCase().slice(0, 100)
  if (!q) return []
  if (kept[q]) return kept[q]
  const r = await fetch(
    `${API}?page_size=20&license=cc0,pdm&category=photograph&source=stocksnap,rawpixel,nappy,wordpress&q=${encodeURIComponent(q)}`
  )
  if (r.status === 429) throw new Error("busy")
  if (!r.ok) throw new Error("search")
  const { results } = await r.json()
  return (kept[q] = results.map((p) => ({ id: p.id, title: p.title ?? "", small: `${API}${p.id}/thumb/` })))
}

export async function getPhoto(photo) {
  const r = await fetch(`${API}${photo.id}/thumb/?full_size=true&compressed=true`)
  if (!r.ok) throw new Error("photo")
  return r.blob()
}

const common = new Set(
  "waited waiting started stopped happened about above after again against almost alone along already also although always among and another anyone anything around away back because been before began begin behind being below best better between both bring came can cannot come could did didn does doesn doing done don down during each easy else enough even ever every everyone everything few find first for found from gave get gets give goes going gone good got great had has have having heard her here hers him his how into isn its itself just keep kept knew know known last later least left less let like little look looked made make makes making many may maybe might more most much must never new next nothing now off often once one only onto other our out over own perhaps please put quite rather really said same saw say says see seem seemed seen shall she should show since some someone something soon still such sure take taken tell than thank that the their them then there these they thing things think this those though thought three through today together told tomorrow tonight too took toward tried try turn turned two under until upon use used using very want wanted was way welcome well went were weren what when where which while who whole whose why will with within without won would yes yet you your yours".split(
    " "
  )
)

// Two words from a sentence that a photo could show.
export function photoWords(sentence) {
  const words = [...new Set(sentence.toLowerCase().match(/[a-z]{3,}/g) ?? [])].filter((w) => !common.has(w))
  const best = [...words].sort((a, b) => b.length - a.length).slice(0, 2)
  return words.filter((w) => best.includes(w)).join(" ")
}
