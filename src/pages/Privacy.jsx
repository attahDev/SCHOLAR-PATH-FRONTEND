import { COMPANY, CONTACT, TERMS_DATE } from "../config.js";

export default function Privacy() {
  return (
    <div className="legal">
      <h1>Privacy Notice</h1>
      <p className="muted">Last updated {TERMS_DATE}. ScholarPath is in beta, so this may change; we'll tell you if it changes in a way that matters.</p>

      <h2>Who we are</h2>
      <p>{COMPANY} runs ScholarPath and decides how your information is used. {CONTACT ? <>You can reach us at <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> : "Contact details are shown on the site."}</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account:</strong> your email address and a password, which we store only as a one-way hash.</li>
        <li><strong>Your profile:</strong> what you enter during setup and later: name, citizenship and where you live, study status, education and grades, English test scores, the fields and countries you're interested in, and your budget.</li>
        <li><strong>Documents:</strong> files you upload, such as a CV or transcript, if document upload is switched on.</li>
        <li><strong>What you do:</strong> opportunities you save, searches, applications you track, alerts, questions you ask the AI assistant, and feedback or problem reports you send.</li>
        <li><strong>Technical:</strong> your IP address and browser type, used to keep the service secure and to limit abuse.</li>
        <li><strong>Waitlist:</strong> your email, name, country and what you want to study, if you joined the waitlist.</li>
      </ul>

      <h2>Why we use it</h2>
      <p>To work out which opportunities fit you and show you why, to send the emails and alerts you ask for, to keep the service secure, and to understand what to improve. Where we rely on your consent, such as emailing you about the waitlist, you can withdraw it at any time.</p>

      <h2>Who else handles it</h2>
      <p>We use other companies to run the service. They process data for us and don't use it for their own purposes:</p>
      <ul>
        <li>Hosting and database: Render, Vercel and Neon.</li>
        <li>Email: Brevo.</li>
        <li>AI assistant: Groq, which runs the AI model for us. When you use an AI feature, the text you type and details of the opportunity you're asking about are sent to Groq. Your name and email are not.</li>
        <li>File storage for documents: Cloudflare R2 or Amazon S3, only if document upload is switched on.</li>
        <li>Payments: Paystack, only if and when paid plans start.</li>
      </ul>
      <p>These companies may process data in other countries. We don't sell your data and we don't show advertising.</p>

      <h2>How long we keep it</h2>
      <p>For as long as you have an account. If you delete your account, your profile, saved items, alerts and uploaded files are removed straight away. Database backups can hold a copy for a short time afterwards until they roll off.</p>

      <h2>Your rights</h2>
      <p>Under the Nigeria Data Protection Act 2023 you can see what we hold, correct it, delete it, withdraw consent and object to how it's used. You can do most of this yourself: edit your details under Profile, and use <strong>Profile, Your data</strong> to download everything we hold about you or to delete your account. For anything else, contact us. You can also complain to the Nigeria Data Protection Commission.</p>

      <h2>Security</h2>
      <p>Connections are encrypted, passwords are hashed, and access to the database is limited. No online service is perfectly secure, so please use a long password you don't use elsewhere.</p>

      <h2>Age</h2>
      <p>ScholarPath is for people aged 18 and over.</p>

      <h2>About AI</h2>
      <p>AI answers can be wrong. They only explain the information shown on the page. Whether you appear eligible is decided by the matching rules, not by AI.</p>
    </div>
  );
}
