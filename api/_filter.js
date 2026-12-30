// First check of a comment. "block" is refused at once. "flag" goes to the
// owner with a warning. Everything else goes to the owner too: nothing is
// shown on the website before a person approves it.
// More words can be added without a code change: BLOCKED_WORDS in Vercel,
// separated by commas.

const HIDDEN = /[\u00ad\u200b\u2060\ufeff]/g
const LOOKALIKE = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i" }

export const clean = (s) =>
  String(s ?? "")
    .normalize("NFC")
    .replace(HIDDEN, "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

// "F.u-c k" and "fuuuck" become the same word as the plain one.
const plain = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[013457@$!]/g, (c) => LOOKALIKE[c])
const squeeze = (s) => s.replace(/(.)\1+/gu, "$1")
const joined = (s) => s.replace(/(?<![\p{L}\p{M}])(?:\p{L}[\s.*_-]+){2,}\p{L}(?![\p{L}\p{M}])/gu, (m) => m.replace(/[^\p{L}]/gu, ""))

const LINK = [
  /https?:|www\.|:\/\/|<\s*a\b|\[url/i,
  /[\p{L}\p{N}-]+\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*(?:com|net|org|info|shop|store|online|site|xyz|in|co|me|io)(?![\p{L}\p{N}])/iu,
  /[\p{L}\p{N}-]+\.(?:com|net|org|info|biz|shop|store|online|site|xyz|top|club|live|link|click|app|dev|tk|gg|tv)(?![\p{L}\p{N}])/iu,
  // Short endings only in small letters: "Thanks.In my view" is no link.
  /[\p{L}\p{N}-]{2,}\.(?:in|me|io|ly|co|uk|de|fr|ru|cn)(?![\p{L}\p{N}])/u,
  /[\w.+-]+\s*(?:@|\(at\)|\[at\])\s*[\w-]+/i,
  /(?:^|\s)@\w{2,}/,
  /\b(?:wa|t)\.me\b|\bbit\.ly\b/i,
]
const PHONE = /(?:\+?\d[\s().-]*){9,}/

// Whole words. A * at the end also catches longer forms.
const BAD = `
fuck* motherfuck* shit* bullshit bitch* asshole* cunt* bastard* dickhead* wank* slut* whore* porn* nude* xxx onlyfans escort*
scheisse scheiße arschloch* fick* hurensohn* wichser* fotze* schlampe*
merde putain connard* connasse* salope* encule* pute
madarchod* bhenchod* behenchod* chutiya* bhosdi* randi harami
मादरचोद* भेनचोद* बहनचोद* चूतिया* भोसड़ी* रंडी*
myru* thendi pundachi* മൈര്* പൂറ്* തായോളി*
otha thevdiya* punda* sunni ஓத்தா* தேவடியா* புண்டை*
lanja* dengu* modda లంజ* దెంగు*
sule* bolimaga* ಸೂಳೆ* ಬೋಳಿಮಗ*
khanki* magi chudi* খানকি* মাগি* চুদি*
viagra cialis casino* jackpot* betting satta matka
`.split(/\s+/).filter(Boolean)

const SPAM = /\b(?:whats\s?app|telegram)\b.{0,40}\b(?:me|number|group|join|contact)\b|\b(?:earn|make)\b.{0,20}(?:\$|€|£|₹)\s?\d|\bdouble your\b|\b(?:loan|investment) offer\b|\bdm me\b|\bsubscribe (?:to )?my\b|\bbuy (?:followers|views|likes)\b/i
const WATCH = /\b(?:kill|die|hate|stupid|idiot|loser|terror\w*|bomb|weapon|drugs?|nazi|racist|vote|crypto|bitcoin|forex|sex\w*|rape\w*|gun)\b/i
const CRISIS = /\b(?:kill myself|end my life|suicid\w*|want to die|hurt myself|self.?harm)\b/i

const pattern = (words) => {
  const parts = words.map((w) => squeeze(plain(w.replace(/\*$/, ""))).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (w.endsWith("*") ? "" : "(?![\\p{L}\\p{M}])"))
  return new RegExp(`(?<![\\p{L}\\p{M}])(?:${parts.join("|")})`, "u")
}
const extra = () => (process.env.BLOCKED_WORDS ?? "").split(",").map((w) => w.trim()).filter(Boolean)

export function check(name, text) {
  const both = `${name}\n${text}`
  if (name.length < 2 || name.length > 40) return { result: "block", reason: "name" }
  if (text.length < 3 || text.length > 1000) return { result: "block", reason: "length" }
  if (LINK.some((r) => r.test(both))) return { result: "block", reason: "link" }
  if (PHONE.test(both)) return { result: "block", reason: "link" }

  const simple = squeeze(plain(both))
  if (pattern([...BAD, ...extra()]).test(simple) || pattern([...BAD, ...extra()]).test(squeeze(joined(plain(both))))) {
    return { result: "block", reason: "words" }
  }
  if (SPAM.test(both)) return { result: "block", reason: "spam" }
  const letters = text.match(/\p{L}/gu) ?? []
  if (letters.length < 2 || /(.)\1{9,}/u.test(text)) return { result: "block", reason: "spam" }

  if (CRISIS.test(both)) return { result: "flag", reason: "may need help", crisis: true }
  if (WATCH.test(both)) return { result: "flag", reason: "sensitive word" }
  const loud = text.match(/\p{Lu}/gu) ?? []
  if (letters.length > 20 && loud.length / letters.length > 0.7) return { result: "flag", reason: "all capitals" }
  return { result: "ok", reason: "" }
}
