const english = [
  { id: "af_heart", name: "Grace", kind: "Woman, American", mood: "warm and clear" },
  { id: "af_bella", name: "Ruby", kind: "Woman, American", mood: "lively" },
  { id: "af_sarah", name: "Clara", kind: "Woman, American", mood: "calm" },
  { id: "af_nicole", name: "Mila", kind: "Woman, American", mood: "soft, like a whisper" },
  { id: "bf_emma", name: "Edith", kind: "Woman, British", mood: "friendly" },
  { id: "am_michael", name: "Mason", kind: "Man, American", mood: "steady" },
  { id: "am_fenrir", name: "Dylan", kind: "Man, American", mood: "strong" },
  { id: "am_puck", name: "Theo", kind: "Man, American", mood: "young and quick" },
  { id: "bm_george", name: "Arthur", kind: "Man, British", mood: "serious" },
  { id: "bm_fable", name: "Oscar", kind: "Man, British", mood: "storyteller" },
]

// [code, English name, own name, first text, voices: [name, file or id, speaker]]
const others = [
  ["af", "Afrikaans", "Afrikaans", "Goeie môre en welkom. Vandag wys ek jou drie nuwe idees.", [["Woman 1", "af_ZA-google-medium", 5], ["Woman 2", "af_ZA-google-medium", 3]]],
  ["sq", "Albanian", "Shqip", "Përshëndetje dhe mirë se vini. Sot do t’ju tregoj tri ide të reja.", [["Man", "sq_AL-edon-medium"]]],
  ["ar", "Arabic", "العربية", "مَرْحَبًا بِكُمْ. اليَوْمَ أُقَدِّمُ لَكُمْ ثَلَاثَ أَفْكَارٍ جَدِيدَة.", [["Man", "ar_JO-clartts-medium"]]],
  ["eu", "Basque", "Euskara", "Kaixo eta ongi etorri. Gaur hiru ideia berri erakutsiko dizkizut.", [["Woman", "eu_ES-maider-medium"], ["Man", "eu_ES-antton-medium"]]],
  ["bn", "Bengali", "বাংলা", "নমস্কার, আপনাকে স্বাগতম। আজ আমি আপনাকে তিনটি নতুন ধারণা দেখাব।", [["Woman", "bn_BD-google-medium", 15], ["Man", "bn_BD-google-medium", 9]]],
  ["bg", "Bulgarian", "Български", "Здравейте и добре дошли. Днес ще ви покажа три нови идеи.", [["Man", "bg_BG-dimitar-medium"]]],
  ["ca", "Catalan", "Català", "Hola i benvinguts. Avui us ensenyaré tres idees noves.", [["Woman", "ca_ES-upc_ona-medium"]]],
  ["zh", "Chinese", "中文", "大家好，欢迎。今天我给大家介绍三个新的想法。", [["Man", "zh_CN-chaowen-medium"]]],
  ["cs", "Czech", "Čeština", "Dobrý den a vítejte. Dnes vám ukážu tři nové nápady.", [["Man", "cs_CZ-jirka-medium"]]],
  ["nl", "Dutch", "Nederlands", "Hallo en welkom. Vandaag laat ik je drie nieuwe ideeën zien.", [["Man", "nl_NL-ronnie-medium"], ["Woman, Belgium", "nl_BE-nathalie-medium"]]],
  ["et", "Estonian", "Eesti", "Tere ja tere tulemast. Täna näitan teile kolme uut ideed.", [["Woman", "et_EE-news-medium", 2], ["Man", "et_EE-news-medium"]]],
  ["fi", "Finnish", "Suomi", "Hei ja tervetuloa. Tänään näytän sinulle kolme uutta ideaa.", [["Man", "fi_FI-harri-medium"]]],
  ["fr", "French", "Français", "Bonjour et bienvenue. Aujourd’hui, je vous montre trois nouvelles idées.", [["Woman", "fr_FR-siwis-medium"], ["Man", "fr_FR-gilles-medium"]]],
  ["de", "German", "Deutsch", "Hallo und herzlich willkommen. Heute zeige ich dir drei neue Ideen.", [["Man", "de_DE-thorsten-medium"], ["Woman", "de_DE-kerstin-medium"]]],
  ["el", "Greek", "Ελληνικά", "Γεια σας και καλώς ήρθατε. Σήμερα θα σας δείξω τρεις νέες ιδέες.", [["Woman", "el_GR-rapunzelina-medium"]]],
  ["gu", "Gujarati", "ગુજરાતી", "નમસ્તે, આપનું સ્વાગત છે. આજે હું તમને ત્રણ નવા વિચારો બતાવીશ.", [["Woman", "gu_IN-google-medium", 5], ["Man", "gu_IN-google-medium", 31]]],
  ["hi", "Hindi", "हिन्दी", "नमस्ते, आपका स्वागत है। आज मैं आपको तीन नए विचार दिखाऊँगा।", [["Woman 1", "hf_alpha"], ["Woman 2", "hf_beta"], ["Man 1", "hm_omega"], ["Man 2", "hm_psi"]]],
  ["hu", "Hungarian", "Magyar", "Jó napot kívánok és üdvözlöm. Ma három új ötletet mutatok be.", [["Woman", "hu_HU-anna-medium"], ["Man", "hu_HU-imre-medium"]]],
  ["is", "Icelandic", "Íslenska", "Halló og velkomin. Í dag sýni ég ykkur þrjár nýjar hugmyndir.", [["Woman", "is_IS-talromur-medium"], ["Man", "is_IS-talromur-medium", 3]]],
  ["it", "Italian", "Italiano", "Ciao e benvenuti. Oggi vi mostro tre nuove idee.", [["Woman", "it_IT-paola-medium"]]],
  ["kn", "Kannada", "ಕನ್ನಡ", "ನಮಸ್ಕಾರ, ನಿಮಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾನು ನಿಮಗೆ ಮೂರು ಹೊಸ ವಿಚಾರಗಳನ್ನು ತೋರಿಸುತ್ತೇನೆ.", [["Woman", "kn_IN-google-medium", 1], ["Man", "kn_IN-google-medium", 41]]],
  ["kk", "Kazakh", "Қазақша", "Сәлеметсіз бе, қош келдіңіз. Бүгін мен сізге үш жаңа идея көрсетемін.", [["Man", "kk_KZ-issai-high"], ["Woman", "kk_KZ-issai-high", 3]]],
  ["lv", "Latvian", "Latviešu", "Labdien un laipni lūdzam. Šodien es jums parādīšu trīs jaunas idejas.", [["Man", "lv_LV-aivars-medium"]]],
  ["ml", "Malayalam", "മലയാളം", "നമസ്കാരം, സ്വാഗതം. ഇന്ന് ഞാൻ നിങ്ങൾക്ക് മൂന്ന് പുതിയ ആശയങ്ങൾ കാണിച്ചുതരാം.", [["Woman", "ml_IN-google-medium"], ["Man", "ml_IN-google-medium", 36]]],
  ["mr", "Marathi", "मराठी", "नमस्कार, तुमचे स्वागत आहे. आज मी तुम्हाला तीन नवीन कल्पना दाखवणार आहे.", [["Woman 1", "mr_IN-google-medium"], ["Woman 2", "mr_IN-google-medium", 4]]],
  ["ne", "Nepali", "नेपाली", "नमस्ते, तपाईंलाई स्वागत छ। आज म तपाईंलाई तीन नयाँ विचार देखाउँछु।", [["Woman 1", "ne_NP-google-medium", 16], ["Woman 2", "ne_NP-google-medium", 9]]],
  ["no", "Norwegian", "Norsk", "Hei og velkommen. I dag viser jeg deg tre nye ideer.", [["Man", "no_NO-talesyntese-medium"]]],
  ["fa", "Persian", "فارسی", "سلام و خوش آمدید. امروز سه ایده جدید به شما نشان می‌دهم.", [["Man", "fa_IR-amir-medium"]]],
  ["pl", "Polish", "Polski", "Dzień dobry i witamy. Dzisiaj pokażę wam trzy nowe pomysły.", [["Woman", "pl_PL-gosia-medium"], ["Man", "pl_PL-darkman-medium"]]],
  ["pt", "Portuguese", "Português", "Olá e sejam bem-vindos. Hoje vou mostrar três ideias novas.", [["Man", "pt_BR-faber-medium"]]],
  ["ro", "Romanian", "Română", "Bună ziua și bine ați venit. Astăzi vă arăt trei idei noi.", [["Man", "ro_RO-mihai-medium"]]],
  ["ru", "Russian", "Русский", "Здравствуйте и добро пожаловать. Сегодня я покажу вам три новые идеи.", [["Man", "ru_RU-denis-medium"], ["Woman", "ru_RU-natasha-medium"]]],
  ["si", "Sinhala", "සිංහල", "ආයුබෝවන්, සාදරයෙන් පිළිගනිමු. අද මම ඔබට අලුත් අදහස් තුනක් පෙන්වන්නම්.", [["Woman 1", "si_LK-google-medium", 1], ["Woman 2", "si_LK-google-medium", 7]]],
  ["sk", "Slovak", "Slovenčina", "Dobrý deň a vitajte. Dnes vám ukážem tri nové nápady.", [["Woman", "sk_SK-lili-medium"]]],
  ["sl", "Slovenian", "Slovenščina", "Pozdravljeni in dobrodošli. Danes vam bom pokazal tri nove ideje.", [["Man", "sl_SI-artur-medium"]]],
  ["es", "Spanish", "Español", "Hola y bienvenidos. Hoy os enseño tres ideas nuevas.", [["Man, Spain", "es_ES-davefx-medium"], ["Woman, Spain", "es_ES-sharvard-medium", 1], ["Man, Mexico", "es_MX-ald-medium"]]],
  ["sv", "Swedish", "Svenska", "Hej och välkommen. Idag visar jag dig tre nya idéer.", [["Man", "sv_SE-nst-medium"]]],
  ["ta", "Tamil", "தமிழ்", "வணக்கம், உங்களை வரவேற்கிறேன். இன்று நான் உங்களுக்கு மூன்று புதிய யோசனைகளைக் காட்டுகிறேன்.", [["Woman", "ta_IN-google-medium"], ["Man", "ta_IN-google-medium", 37]]],
  ["te", "Telugu", "తెలుగు", "నమస్కారం, మీకు స్వాగతం. ఈ రోజు నేను మీకు మూడు కొత్త ఆలోచనలు చూపిస్తాను.", [["Woman", "te_IN-google-medium", 3], ["Man", "te_IN-google-medium", 35]]],
  ["uk", "Ukrainian", "Українська", "Добрий день і ласкаво просимо. Сьогодні я покажу вам три нові ідеї.", [["Woman", "uk_UA-lada-medium"]]],
  ["ur", "Urdu", "اردو", "السلام علیکم، خوش آمدید۔ آج میں آپ کو تین نئے خیالات دکھاؤں گا۔", [["Woman", "ur_PK-aegis_female-medium"]]],
  ["vi", "Vietnamese", "Tiếng Việt", "Xin chào và chào mừng các bạn. Hôm nay tôi sẽ giới thiệu ba ý tưởng mới.", [["Woman", "vi_VN-vais1000-medium"]]],
  ["cy", "Welsh", "Cymraeg", "Helo a chroeso. Heddiw byddaf yn dangos tri syniad newydd i chi.", [["Woman", "cy_GB-bu_tts-medium", 1], ["Man", "cy_GB-bu_tts-medium", 2]]],
]

// ml_IN-google-medium is kept in ml/ml_IN/google/medium/ml_IN-google-medium.onnx
const file = (key) => {
  const [place, name, quality] = key.split("-")
  return `${place.split("_")[0]}/${place}/${name}/${quality}/${key}.onnx`
}

export const languages = [
  { code: "en", name: "English", own: "English", voices: english },
  ...others.map(([code, name, own, sample, list]) => ({
    code,
    name,
    own,
    sample,
    voices: list.map(([kind, key, speaker = 0]) =>
      key.includes("-") ? { id: `${key}-${speaker}`, name: kind, kind: own, file: file(key), speaker } : { id: key, name: kind, kind: own, sounds: code }
    ),
  })),
]

export const LIMIT = 5000

// Cuts the text into pieces of one or more sentences. A line break starts a new piece.
export function pieces(text, max = 260) {
  const list = []
  for (const line of text.split(/\n+/)) {
    let now = ""
    const add = (s) => {
      if (now && (now + s).length > max) {
        list.push(now.trim())
        now = ""
      }
      now += s
    }
    for (const s of line.match(/.*?(?:[.!?…।۔؟]+["'”’)]*(?=\s)|[。！？]+[”’]*|$)\s*/g)) {
      if (s.length <= max) add(s)
      else for (const word of s.match(/\S+\s*/g)) add(word)
    }
    if (now.trim()) list.push(now.trim())
  }
  return list.filter((p) => /[\p{L}\p{N}]/u.test(p))
}

// Puts the pieces together at the same loudness, with a pause between them.
export function join(parts, rate, pause) {
  const gap = Math.round(pause * rate)
  const all = new Float32Array(parts.reduce((n, p) => n + p.length + gap, 0))
  const times = []
  let at = 0
  let sum = 0
  let top = 0
  for (const p of parts) {
    for (const x of p) {
      sum += x * x
      top = Math.max(top, Math.abs(x))
    }
  }
  const loud = Math.sqrt(sum / Math.max(1, all.length - gap * parts.length)) || 1
  const gain = Math.min(0.1 / loud, 0.95 / (top || 1))
  for (const p of parts) {
    all.set(p.map((x) => x * gain), at)
    times.push([at / rate, (at + p.length) / rate])
    at += p.length + gap
  }
  return { all, times }
}

export function wav(samples, rate) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const word = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  word(0, "RIFF")
  view.setUint32(4, 36 + samples.length * 2, true)
  word(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  word(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true))
  return new Blob([view], { type: "audio/wav" })
}

export function save(blob, name) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

const stamp = (s) => {
  const ms = Math.round(s * 1000)
  const two = (n) => String(n).padStart(2, "0")
  return `${two(Math.floor(ms / 3600000))}:${two(Math.floor(ms / 60000) % 60)}:${two(Math.floor(ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`
}

// Short lines, timed by their length inside each piece.
export function cues(list, times, max = 42) {
  const rows = []
  list.forEach((text, i) => {
    const lines = []
    // Chinese has no spaces, so it is cut between signs.
    const space = /\s/.test(text) ? " " : ""
    for (const w of space ? text.split(/\s+/) : text) {
      const last = lines.at(-1)
      if (last && (last + space + w).length <= (space ? max : 18) && !/[.!?…।۔؟。！？]["'”’)]*$/.test(last)) lines[lines.length - 1] = last + space + w
      else lines.push(w)
    }
    // One lonely word at the end shares the words of the line before it.
    for (let k = 1; k < lines.length; k++) {
      const both = `${lines[k - 1]} ${lines[k]}`
      if (!space || lines[k].length * 3 > lines[k - 1].length || /[.!?…।۔؟]["'”’)]*$/.test(lines[k - 1])) continue
      const cut = both.indexOf(" ", both.length / 2 - 3)
      lines[k - 1] = both.slice(0, cut)
      lines[k] = both.slice(cut + 1)
    }
    const total = lines.reduce((n, l) => n + l.length, 0)
    let [from] = times[i]
    for (const text of lines) {
      const to = from + ((times[i][1] - times[i][0]) * text.length) / total
      rows.push({ from, to, text })
      from = to
    }
  })
  return rows
}

export const subtitles = (list, times) =>
  cues(list, times)
    .map(({ from, to, text }, i) => `${i + 1}\n${stamp(from)} --> ${stamp(to)}\n${text}\n`)
    .join("\n")
