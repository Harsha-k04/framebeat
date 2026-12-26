import { useEffect, useState } from "react"
import { addressIn, currentLanguage, languages, ownLanguage, translated } from "../lib/language"
import { track } from "../lib/track"

function open(code) {
  track("language_change", { to_language: code, page: location.pathname })
  location.href = addressIn(code)
}

export default function LanguageMenu({ className = "" }) {
  const [now, setNow] = useState("")

  useEffect(() => {
    // The address is known only in the browser, not while the site is built.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(currentLanguage())
  }, [])

  return (
    <label className={`notranslate inline-flex items-center gap-2 ${className}`} translate="no">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" />
      </svg>
      <select
        aria-label="Language"
        value={now || "en"}
        disabled={!now}
        onChange={(e) => open(e.target.value)}
        className="max-w-[5.6rem] sm:max-w-[8.5rem] bg-black text-inherit py-2 rounded-lg cursor-pointer"
      >
        {languages.map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

// "Read in हिन्दी", for visitors whose phone or computer uses another language.
export function OwnLanguage() {
  const [own, setOwn] = useState(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (currentLanguage() === "en" && !translated()) setOwn(ownLanguage())
  }, [])

  if (!own) return null
  return (
    <button
      type="button"
      translate="no"
      onClick={() => open(own[0])}
      className="notranslate px-5 py-2.5 rounded-xl bg-white text-black font-medium"
    >
      Read in {own[1]}
    </button>
  )
}
