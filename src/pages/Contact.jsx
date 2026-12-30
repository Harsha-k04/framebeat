import SEO from "../components/SEO"
import LeadForm from "../components/LeadForm"

export default function Contact() {
  return (
    <>
      <SEO
        title="Contact Framebeat Labs & Media LLP | Media & Marketing Agency"
        description="Contact Framebeat Labs & Media LLP for video production, AI content, influencer marketing, and digital growth solutions."
        path="/contact"
        crumbs={[["Contact", "/contact"]]}
      />
    <div className="max-w-7xl mx-auto px-6 py-24">
      {/* Heading */}
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
        Contact Us
      </h1>

      <p className="mt-6 text-neutral-400 max-w-2xl">
        Let’s discuss how Framebeat Labs & Media LLP can help grow your brand
        through media, AI, and strategic marketing.
      </p>

      {/* Layout */}
      <div className="mt-20 grid md:grid-cols-2 gap-16 items-start">
        {/* Contact Form */}
        <LeadForm />

        {/* Office Info + Map */}
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Our Office
          </h2>

          <p className="mt-4 text-neutral-400 leading-relaxed">
            Framebeat Labs & Media LLP<br />
             6th Floor, Sky Tower, D Space Suite No. 31, Mavoor Road Junction, Kozhikode, Kerala 673001
          </p>

          <p className="mt-4 text-neutral-400">
            Email:{" "}
            <a href="mailto:contact@framebeatlabs.com" className="hover:text-white">
              contact@framebeatlabs.com
            </a>
          </p>

          <p className="mt-2 text-neutral-500 text-sm">
            We work with brands across India and globally.
          </p>

          {/* Google Map */}
          <div className="mt-8 h-[400px] w-full overflow-hidden rounded-2xl border border-neutral-800">
            <iframe
              title="Framebeat Labs & Media LLP Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31304.26768848014!2d75.74246197431637!3d11.258948800000022!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba65990781f2b77%3A0xe34d0c755a71c52f!2sFramebeat%20Labs%20%26%20Media%20LLP!5e0!3m2!1sen!2sin!4v1767805368620!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
