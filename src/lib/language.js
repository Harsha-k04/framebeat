// Other languages: Google Translate shows any page of this website, new
// articles too, at www-framebeatlabs-com.translate.goog.
const HOME = "https://www.framebeatlabs.com"
const HOST = "www-framebeatlabs-com.translate.goog"

export const languages = [
  ["en", "English"],
  ["ar", "العربية"],
  ["bn", "বাংলা"],
  ["zh-CN", "中文"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["gu", "ગુજરાતી"],
  ["hi", "हिन्दी"],
  ["id", "Bahasa Indonesia"],
  ["it", "Italiano"],
  ["ja", "日本語"],
  ["kn", "ಕನ್ನಡ"],
  ["ko", "한국어"],
  ["ml", "മലയാളം"],
  ["mr", "मराठी"],
  ["pt", "Português"],
  ["pa", "ਪੰਜਾਬੀ"],
  ["ru", "Русский"],
  ["es", "Español"],
  ["ta", "தமிழ்"],
  ["te", "తెలుగు"],
  ["th", "ไทย"],
  ["tr", "Türkçe"],
  ["ur", "اردو"],
  ["vi", "Tiếng Việt"],
]

export const translated = () => location.hostname === HOST

// Pages under /de/ are written in German. All others are written in English.
const written = (path) => (path.startsWith("/de/") ? "de" : "en")

export function currentLanguage() {
  return (translated() && new URLSearchParams(location.search).get("_x_tr_tl")) || written(location.pathname)
}

export function addressIn(code, path = location.pathname) {
  if (code === "de" && path === "/blog") return `${HOME}/de/blog`
  if (code === "en" && path === "/de/blog") return `${HOME}/blog`
  const from = written(path)
  return code === from ? `${HOME}${path}` : `https://${HOST}${path}?_x_tr_sl=${from}&_x_tr_tl=${code}&_x_tr_hl=${code}`
}

// The visitor's own language, when it is one of ours and not English.
export function ownLanguage() {
  const wanted = navigator.languages?.[0] ?? navigator.language ?? "en"
  return languages.find(([code]) => code !== "en" && code.split("-")[0] === wanted.split("-")[0])
}

export function prepareTranslation() {
  // Translators move text around in the page. Without this, React stops when
  // it can't find a piece of text where it left it.
  const { removeChild, insertBefore } = Node.prototype
  Node.prototype.removeChild = function (child) {
    return child.parentNode === this ? removeChild.call(this, child) : child
  }
  Node.prototype.insertBefore = function (node, before) {
    return insertBefore.call(this, node, before && before.parentNode !== this ? null : before)
  }

  if (!translated()) return
  const code = currentLanguage()
  // Keep the language when a visitor opens another page. The contact form
  // works only on the original website.
  addEventListener(
    "click",
    (e) => {
      const link = e.target.closest?.("a[href]")
      if (!link || link.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (![HOST, "www.framebeatlabs.com"].includes(link.hostname)) return
      if (link.hash && link.pathname === location.pathname) return
      e.preventDefault()
      e.stopPropagation()
      location.href = addressIn(link.pathname === "/contact" ? "en" : code, link.pathname)
    },
    true
  )
}
