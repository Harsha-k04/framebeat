import { Link } from "react-router-dom"
import SEO from "../components/SEO"
import "./blog.css"

// Shown under every free tool.
export function ToolNotice() {
  return (
    <p className="mt-6 rounded-2xl border border-neutral-800 p-5 text-sm text-neutral-400">
      <strong className="text-neutral-200">Please note:</strong> results are a guide and may not be fully accurate. Check them
      before you rely on them. You use this tool at your own risk and are responsible for what you make with it. As far as the
      law allows, Framebeat Labs is not liable for decisions, losses or claims that come from it. See our{" "}
      <Link to="/terms" className="underline">
        terms of use
      </Link>
      .
    </p>
  )
}

export default function Terms() {
  return (
    <>
      <SEO
        title="Terms of Use | Framebeat Labs"
        description="The rules for using framebeatlabs.com, its articles and its free tools."
        path="/terms"
        crumbs={[["Terms of Use", "/terms"]]}
      />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-5xl">Terms of use</h1>
        <p className="mt-4 text-neutral-500">For framebeatlabs.com. Last updated 30 December 2026.</p>
        <div className="article mt-10">
          <p>
            This website is run by Framebeat Labs & Media LLP. By using the website, its articles or its free tools, you agree
            to these terms. If you don&apos;t agree, please don&apos;t use them.
          </p>
          <h2>Our free tools</h2>
          <ul>
            <li>The tools are free and offered as they are, without a promise that they fit your purpose.</li>
            <li>
              Results can be wrong, incomplete or out of date. This is true for calculators, checkers, generated text and AI
              voices. Check important results before you rely on them.
            </li>
            <li>We can change, limit or stop a tool at any time.</li>
          </ul>
          <h2>What you are responsible for</h2>
          <ul>
            <li>You decide what you type in, what you make and where you publish it.</li>
            <li>Use only text, pictures, music and other material that you have the right to use.</li>
            <li>Follow the law in your country and the rules of the platform where you publish.</li>
            <li>
              Don&apos;t use the tools to deceive or harass people, to pretend to be a real person, for fraud, for hate, or for
              anything illegal.
            </li>
            <li>Say that a voice or video is made with AI where the law or the platform asks for it.</li>
          </ul>
          <h2>Comments</h2>
          <ul>
            <li>Be kind and stay on the topic. Write only what is true and what you may publish.</li>
            <li>
              Not allowed: insults, hate, threats, sexual content, advertising, links, private details of anyone, copied text and
              anything illegal.
            </li>
            <li>We read every comment first. We can refuse or delete a comment at any time, without giving a reason.</li>
            <li>You allow us to show your comment on this website for free. Comments are the opinion of the person who wrote them.</li>
            <li>
              Is a comment wrong or harmful? <Link to="/contact">Tell us</Link> and we will check it.
            </li>
          </ul>
          <h2>AI voices</h2>
          <p>
            Framebeat Voice uses open-source software and voices from other makers, listed on our{" "}
            <Link to="/open-source">open-source page</Link>. Some of them ask for credit when you publish the sound, and that page
            says which. The voices can say words wrongly, so listen before you publish.
          </p>
          <h2>Free photos</h2>
          <p>
            The photo search shows photos that Wikimedia Commons lists as free for any use (CC0). We don&apos;t check them. Make sure
            yourself that you may use a photo, above all when it shows a person, a brand or a work of art.
          </p>
          <h2>Articles and calculators are not advice</h2>
          <p>
            Our articles and calculators give general information. They are not medical, legal, tax or financial advice. Ask a
            qualified person before you make an important decision.
          </p>
          <h2>Links and other companies</h2>
          <p>We link to other websites and use services of other companies. We don&apos;t control them and are not responsible for them.</p>
          <p>Some links are partner links, and we say so next to them. If you buy something there, we can earn a commission.</p>
          <h2>Liability</h2>
          <p>
            As far as the law allows, Framebeat Labs & Media LLP is not liable for losses, damage or claims that come from using
            this website, its articles or its tools, or from not being able to use them. If your use breaks the law or the rights
            of others and somebody makes a claim against us because of it, you are responsible for that claim, as far as the law
            allows.
          </p>
          <p>
            Nothing here limits liability that cannot be limited by law, for example for intent or for injury caused by
            negligence, or rights that you have as a consumer in your country.
          </p>
          <h2>Which law applies</h2>
          <p>
            Indian law applies to these terms. If you are a consumer, you also keep the protection of the rules in your own
            country that cannot be changed by a contract.
          </p>
          <h2>Changes and questions</h2>
          <p>
            We may update these terms and show the new date above. Questions? <Link to="/contact">Write to us</Link>. How we handle
            information is explained in our <Link to="/privacy-policy">privacy policy</Link>.
          </p>
        </div>
      </div>
    </>
  )
}
