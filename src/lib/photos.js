// Free photos (CC0) from Wikimedia Commons. No key is needed: each visitor's
// browser asks Commons itself.
const kept = {}
const adult = /\b(nud|naked|sex|porn|erotic|penis|vagina|breast|nipple|genital|corpse|gore)/i
// Old art and papers are free too, but they look odd next to photos.
const art = /\b(MET|DP\d+|painting|map|drawing|engraving|illustration|manuscript|sculpture|museum|print|book|page|LCCN|roundel)\b/i

export async function findPhotos(words) {
  const q = words.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").trim().slice(0, 100)
  if (!q || adult.test(q)) return []
  if (kept[q]) return kept[q]
  const search = `${q} filemime:image/jpeg filew:>1300 haswbstatement:P275=Q6938433 -nude -naked -erotic`
  const ask = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: 2,
    origin: "*",
    generator: "search",
    gsrnamespace: 6,
    gsrlimit: 30,
    gsrsearch: search,
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: 1280,
  })
  const r = await fetch(`https://commons.wikimedia.org/w/api.php?${ask}`)
  if (r.status === 429) throw new Error("busy")
  if (!r.ok) throw new Error("search")
  const { query } = await r.json()
  return (kept[q] = (query?.pages ?? [])
    .filter((p) => p.imageinfo?.[0].thumburl && !adult.test(p.title) && !art.test(p.title))
    .sort((a, b) => a.index - b.index)
    .map((p) => {
      const big = p.imageinfo[0].thumburl
      return { id: p.pageid, title: p.title.replace(/^File:|\.\w+$/g, ""), big, small: big.replace("/1280px-", "/330px-") }
    }))
}

export async function getPhoto(photo) {
  const r = await fetch(photo.big)
  if (!r.ok) throw new Error("photo")
  return r.blob()
}

const common = new Set(
  "waited waiting burning started stopped happened about above after again against almost alone along already also although always among and another anyone anything around away back because been before began begin behind being below best better between both bring came can cannot come could did didn does doesn doing done don down during each easy else enough even ever every everyone everything few find first for found from gave get gets give goes going gone good got great had has have having heard her here hers him his how into isn its itself just keep kept knew know known last later least left less let like little look looked made make makes making many may maybe might more most much must never new next nothing now off often once one only onto other our out over own perhaps please put quite rather really said same saw say says see seem seemed seen shall she should show since some someone something soon still such sure take taken tell than thank that the their them then there these they thing things think this those though thought three through today together told tomorrow tonight too took toward tried try turn turned two under until upon use used using very want wanted was way welcome well went were weren what when where which while who whole whose why will with within without won would yes yet you your yours".split(
    " "
  )
)

// Two words from a sentence that a photo could show.
export function photoWords(sentence) {
  const words = [...new Set(sentence.toLowerCase().match(/[a-z]{3,}/g) ?? [])].filter((w) => !common.has(w))
  const best = [...words].sort((a, b) => b.length - a.length).slice(0, 2)
  return words.filter((w) => best.includes(w)).join(" ")
}
