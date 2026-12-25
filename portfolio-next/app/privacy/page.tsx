import { ThemeToggle } from '@/components/ThemeToggle';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'Privacy & cookie notice',description:'Learn how this portfolio handles contact inquiries, preferences and optional analytics.',alternates:{canonical:'/privacy/'}};
export default function Privacy(){return <main className="simple-page">
  <div className="simple-top"><a className="brand" href="/"><img className="dellyboo-mark" src="/favicon.svg?v=3" width="36" height="36" alt=""/>dellyboo</a><ThemeToggle/></div>
  <h1>Privacy & cookie notice</h1>
  <p>This portfolio is operated by Mugisha Dear Duvet. Its purpose is to showcase professional work and make it easy to get in touch.</p>
  <h2>Cookies and preferences</h2>
  <p>The first-party <code>portfolio_consent_v2</code> cookie saves your privacy choice for up to 180 days. A <code>portfolio_language</code> cookie remembers the language you choose, also for up to 180 days. A <code>portfolio_theme</code> cookie remembers your chosen light or dark appearance for up to 180 days. These are preference cookies. They are not advertising identifiers.</p>
  <h2>Optional anonymous analytics</h2>
  <p>If you explicitly allow analytics, the portfolio sends a limited event type (page view, project opened, contact submission, or local studio opened) and selected language to Supabase. Only daily aggregate counts are retained. The application does not attach IP addresses, device fingerprints, precise locations, visitor IDs, contact details or chat messages to analytics events. Analytics are disabled by default. You can refuse or change your choice in the website footer at any time.</p>
  <h2>Contact inquiries</h2>
  <p>When you submit an inquiry, name, email, subject category, message, language, time and a request identifier are stored in Supabase so I can respond. EmailJS may also deliver that information to my email address for notification. Contact details are not publicly accessible through the portfolio and are used for responding to inquiries. Data is kept as needed to manage the conversation; you can request its removal through the contact form.</p>
  <h2>Other services</h2>
  <p>GitHub Pages hosts this portfolio and Supabase handles its database. These services may process standard connection or operational logs under their own privacy policies. The BOXA assistant answers from portfolio content; chats are not saved by the portfolio. If you choose voice input, your browser’s speech recognition provider may process the audio. External links open their own websites and are governed by their respective privacy policies.</p>
  <h2>Your choices</h2>
  <p>To change optional analytics, return to the portfolio and select Cookie settings in the footer. For privacy requests or contact data removal, use the <a href="/#contact-form">portfolio contact form</a>.</p>
  <a className="button primary" href="/">Back to portfolio</a>
</main>}
