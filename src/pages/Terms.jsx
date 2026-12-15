import { COMPANY, CONTACT, TERMS_DATE } from "../config.js";

export default function Terms() {
  return (
    <div className="legal">
      <h1>Terms of Use</h1>
      <p className="muted">Last updated {TERMS_DATE}.</p>

      <h2>This is a beta</h2>
      <p>ScholarPath is an early version offered to a small group. It may change, break or be switched off, and some features may not work yet. Please tell us what you find.</p>

      <h2>What ScholarPath is, and isn't</h2>
      <p>ScholarPath helps you compare study opportunities against your own details. What it shows is a guide. Requirements, costs and deadlines change, and some of what we show is estimated or not yet checked against the official source, and we mark it when that's the case. It is not admissions, immigration, legal or financial advice, and it does not guarantee that you will be admitted, funded or given a visa. Always confirm with the university, scholarship provider or immigration authority before you apply or pay for anything.</p>

      <h2>Your account</h2>
      <p>Give accurate information, keep your password to yourself, and use one account per person. You're responsible for what happens under your account. You can delete it at any time under Profile.</p>

      <h2>Using the service</h2>
      <p>Don't misuse it: no scraping, no attempts to break or overload it, no false information about other people, and no use that breaks the law. We can suspend accounts that do.</p>

      <h2>Your information</h2>
      <p>Your information stays yours. You let us use it to run the service for you, as described in the <a href="/privacy">Privacy Notice</a>. Feedback you send can be used to improve ScholarPath.</p>

      <h2>Links and third parties</h2>
      <p>We link to universities and scholarship providers. We don't control them and aren't responsible for their content or decisions.</p>

      <h2>Limits on our responsibility</h2>
      <p>ScholarPath is provided as it is. To the extent the law allows, {COMPANY} isn't liable for losses that come from relying on it, such as missed deadlines or application fees. Nothing here limits rights you have by law that can't be limited.</p>

      <h2>Changes</h2>
      <p>We may update these terms. If the change matters, we'll tell you in the app or by email.</p>

      <h2>Contact</h2>
      <p>{CONTACT ? <><a href={`mailto:${CONTACT}`}>{CONTACT}</a></> : "Contact details are shown on the site."}</p>
    </div>
  );
}
