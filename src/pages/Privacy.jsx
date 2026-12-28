import SEO from "../components/SEO"
import "./blog.css"

export default function Privacy() {
  return (
    <>
      <SEO
        title="Privacy Policy | Framebeat Labs"
        description="How framebeatlabs.com handles your information, cookies and Google ads."
        path="/privacy-policy"
        crumbs={[["Privacy Policy", "/privacy-policy"]]}
      />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-5xl">Privacy policy</h1>
        <p className="mt-4 text-neutral-500">For framebeatlabs.com. Last updated 26 December 2026.</p>
        <div className="article mt-10">
          <p>This website is run by Framebeat Labs & Media LLP. This page explains what information the website uses.</p>
          <h2>When you write to us</h2>
          <p>
            The contact form asks for your name, email address and message. We store them with Google Firebase and send
            them to our inbox with Resend. We use them only to answer you. Write to us if you want them deleted.
          </p>
          <h2>Free tools</h2>
          <p>
            Pictures, videos, scripts and numbers you put into our free tools stay on your own device. They are not sent
            to us.
          </p>
          <p>
            The text to speech and video tools make the voice on your device. The first time, your browser downloads the voice files
            from two public file services, jsDelivr and Hugging Face. They receive your IP address, but not your text. See
            the <a href="/open-source">open-source software</a> we use.
          </p>
          <p>
            When you search for a free photo, your browser sends the search words to the photo library Wikimedia Commons. It
            receives your IP address too.
          </p>
          <h2>Visitor statistics</h2>
          <p>
            We use Google Analytics to count visits and see which pages and tools people use, from which country and on
            which kind of device. Google Analytics uses cookies for this. In the European Economic Area, the United Kingdom
            and Switzerland it works without cookies on our website. We never send your name, your email address or what you
            type to Google Analytics.
          </p>
          <h2>Other languages</h2>
          <p>
            When you choose another language, the page opens through Google Translate. Google then handles the page
            request under its own privacy policy.
          </p>
          <h2>Ads and cookies</h2>
          <p>
            This website loads Google AdSense. Google and other ad companies may use cookies to show ads based on your
            visits to this website and other websites. They may also receive your IP address and information about your
            browser.
          </p>
          <ul>
            <li>
              You can turn off personalised ads in <a href="https://myadcenter.google.com/">Google My Ad Center</a>.
            </li>
            <li>
              You can also opt out of some other companies at <a href="https://www.aboutads.info/">aboutads.info</a>.
            </li>
            <li>
              Google explains{" "}
              <a href="https://policies.google.com/technologies/partner-sites">
                how it uses information from websites that use its services
              </a>
              .
            </li>
          </ul>
          <h2>Other services</h2>
          <p>
            The website is hosted by Vercel, which keeps technical logs such as IP addresses. Fonts are loaded from Google
            Fonts. Links to other websites follow the rules of those websites.
          </p>
          <h2>Our games</h2>
          <p>
            Our Android games have their own policies: <a href="/privacy.html">Ghost Hunter</a>,{" "}
            <a href="/stormbreak-privacy.html">Last Light: Stormbreak</a>,{" "}
            <a href="/neon-salvagers-privacy.html">Neon Salvagers</a> and{" "}
            <a href="/ustad-dhaari-privacy.html">Ustad Dhaari</a>.
          </p>
          <h2>Contact</h2>
          <p>
            Questions or deletion requests: <a href="mailto:contact@framebeatlabs.com">contact@framebeatlabs.com</a>. If
            this policy changes, we change the date at the top.
          </p>
        </div>
      </div>
    </>
  )
}
