import { useEffect, useRef, useState } from "react"
import { findPhotos, getPhoto } from "../lib/photos"

// Search box for free photos. pick gets the photo as a file.
export default function PhotoFinder({ start = "", pick, close }) {
  const [words, setWords] = useState(start)
  const [list, setList] = useState(null)
  const [note, setNote] = useState("")
  const [taking, setTaking] = useState("")
  const box = useRef(null)

  const search = async (q) => {
    if (!q.trim()) return
    setNote("Searching…")
    try {
      const found = await findPhotos(q)
      setList(found)
      setNote(found.length ? "" : "No free photo found. Try one simple English word, such as house, food or city.")
    } catch (e) {
      setNote(e.message === "busy" ? "Too many searches. Please wait one minute." : "The photo search did not answer. Please try again.")
    }
  }
  useEffect(() => {
    box.current.focus({ preventScroll: true })
    if (start) search(start)
  }, [])

  const take = async (photo) => {
    setTaking(photo.id)
    try {
      await pick(await getPhoto(photo), photo.title, words)
      setNote("")
    } catch {
      setNote("This photo could not be opened. Please choose another one.")
    }
    setTaking("")
  }

  return (
    <div className="mt-4 rounded-2xl border border-neutral-700 bg-neutral-900 p-4">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          search(words)
        }}
      >
        <label className="grow">
          What should the photo show? (in English)
          <input ref={box} type="text" maxLength={100} value={words} onChange={(e) => setWords(e.target.value)} placeholder="coffee shop" />
        </label>
        <button type="submit" className="btn">
          Search
        </button>
        <button type="button" className="btn dim" onClick={close}>
          Close
        </button>
      </form>
      <p className={`mt-3 text-amber-300 ${note ? "" : "hidden"}`} role="status" key={note}>
        {note}
      </p>
      {list?.length > 0 && (
        <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-96 overflow-y-auto">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={Boolean(taking)}
              aria-label={`Use photo: ${p.title}`}
              className={`rounded-lg overflow-hidden focus-visible:outline focus-visible:outline-2 ${taking === p.id ? "opacity-40" : "hover:opacity-80"}`}
              onClick={() => take(p)}
            >
              <img src={p.small} alt="" loading="lazy" className="w-full h-24 object-cover bg-neutral-800" />
            </button>
          ))}
        </div>
      )}
      <p className="mt-3 text-sm text-neutral-400">
        Free public domain photos, found using{" "}
        <a className="underline" href="https://openverse.org" target="_blank" rel="noreferrer">
          Openverse
        </a>
        . Openverse does not endorse this tool. Don&apos;t suggest that a person or brand in a photo supports you.
      </p>
    </div>
  )
}
