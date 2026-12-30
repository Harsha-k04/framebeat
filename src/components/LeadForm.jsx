import { useState } from "react"
import { track } from "../lib/track"
import "./LeadForm.css"

const services = ["AI video", "Brand video or ad", "Short videos and UGC", "Influencer marketing", "YouTube channel", "Social media", "Podcast", "AI music and audio", "A channel on Episovo", "Something else"]
const budgets = ["Not sure yet", "Under $500", "$500 to $2,000", "$2,000 to $5,000", "More than $5,000"]

const problems = {
  check: "Please check your name, email address and message.",
  limit: "You have sent many messages today. Please write to contact@framebeatlabs.com.",
  failed: "Your message was not sent. Please try again, or write to contact@framebeatlabs.com.",
}

export default function LeadForm({ service = services[0] }) {
  const [state, setState] = useState("")

  async function send(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setState("sending")
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      if (!res.ok) return setState(res.status === 422 ? "check" : res.status === 429 ? "limit" : "failed")
      setState("sent")
      track("generate_lead", { method: "contact form", service: data.service })
      form.reset()
    } catch {
      setState("failed")
    }
  }

  return (
    <form className="lead" onSubmit={send}>
      <div className="lead-two">
        <label>
          Your name
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label>
          Email address
          <input name="email" type="email" required maxLength={120} autoComplete="email" />
        </label>
        <label>
          What do you need?
          <select name="service" defaultValue={service}>
            {services.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Budget in US dollars
          <select name="budget">
            {budgets.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Tell us about your project
        <textarea name="message" rows={5} required maxLength={5000} placeholder="What do you sell, who should see the video, and when do you need it?" />
      </label>
      <input className="lead-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending" : "Send message"}
      </button>
      <p className="lead-say" role="status" key={state}>
        {state === "sent" ? "Thank you. Your message has arrived, and we will answer by email." : (problems[state] ?? "")}
      </p>
    </form>
  )
}
