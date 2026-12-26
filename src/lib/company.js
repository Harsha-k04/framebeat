export const SITE = "https://www.framebeatlabs.com"

// Same name, address and phone as the Google Business Profile. Keep them equal.
export const PHONE = "+91 90746 05511"

export const organization = {
  "@type": "ProfessionalService",
  "@id": `${SITE}/#organization`,
  name: "Framebeat Labs & Media LLP",
  alternateName: ["Framebeat Labs", "Framebeat"],
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  image: `${SITE}/og-image.jpg`,
  description:
    "AI video production, influencer marketing, content creation and mobile games studio in Kozhikode, Kerala, India.",
  email: "contact@framebeatlabs.com",
  telephone: PHONE.replace(/ /g, "-"),
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "6th Floor, Sky Tower, D Space Suite No. 31, Mavoor Road Junction, Bank Road",
    addressLocality: "Kozhikode",
    addressRegion: "Kerala",
    postalCode: "673001",
    addressCountry: "IN",
  },
  areaServed: ["Kozhikode", "Kerala", "India"],
  sameAs: [
    "https://www.instagram.com/framebeat.labs/",
    "https://www.youtube.com/@FramebeatLabsMediaLLP",
    "https://www.facebook.com/profile.php?id=61586519062256",
    "https://www.linkedin.com/company/digital-beat-ai-media-llp/",
  ],
}

export const service = (name, description, path) => ({
  "@type": "Service",
  name,
  serviceType: name,
  description,
  url: `${SITE}${path}`,
  provider: { "@id": `${SITE}/#organization` },
  areaServed: "India",
})
