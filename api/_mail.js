import { Resend } from "resend"

// Emails to the owner: messages from the contact form and new comments.
// First the account where framebeatlabs.com is verified, then the older one.
// Resend does not throw when an email is refused, it returns an error.
const OWNER = "partnership@framebeatlabs.com"
const ways = () =>
  [
    [process.env.NEWS_RESEND_KEY, "Framebeat website <website@framebeatlabs.com>"],
    [process.env.RESEND_API_KEY, "Framebeat website <onboarding@resend.dev>"],
  ].filter(([key]) => key)

export async function mailOwner(mail) {
  for (const [key, from] of ways()) {
    try {
      const { error } = await new Resend(key).emails.send({ from, to: OWNER, ...mail })
      if (!error) return true
      console.error("owner email", error.message)
    } catch (e) {
      console.error("owner email", e.message)
    }
  }
  return false
}
