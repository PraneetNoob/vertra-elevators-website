import {Phone,Mail,MapPin,MessageCircle} from 'lucide-react';
import {pageMetadata} from '../../lib/seo';
export const metadata=pageMetadata('/contact','Contact Vertra Elevators','Call or WhatsApp Vertra Elevators. Find our Bengaluru experience centre, email address and directions.');
const whatsapp='https://wa.me/919036097877?text='+encodeURIComponent("Hi Vertra, I'd like to know more about your elevators.");
export default function Page(){return <main className="contact-page">
 <div className="contact-page-heading wrap"><h1>Let’s talk.</h1><p>For a new elevator, service support or a visit to our experience centre, speak directly with the VERTRA team.</p></div>
 <section className="wrap contact-methods" aria-label="Contact VERTRA">
  <article className="contact-method"><Phone size={26} aria-hidden="true"/><h2>Call Vertra</h2><p>Talk through your plans or get help with an existing lift. For an urgent lift issue, please call.</p><a className="contact-primary" href="tel:+919036097877">Call +91 90360 97877</a><a className="contact-secondary" href="tel:+919535450624">+91 95354 50624</a></article>
  <article className="contact-method contact-method-whatsapp"><MessageCircle size={26} aria-hidden="true"/><h2>Chat on WhatsApp</h2><p>Ask a question, discuss your elevator or arrange a visit with the team.</p><a className="contact-primary contact-whatsapp-link" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp Vertra</a></article>
  <article className="contact-method"><Mail size={26} aria-hidden="true"/><h2>Email us</h2><p>For project questions, service discussions and information you would like the team to review.</p><a className="contact-secondary" href="mailto:vertraelevators@gmail.com">vertraelevators@gmail.com</a></article>
  <article className="contact-method"><MapPin size={26} aria-hidden="true"/><h2>Visit Vertra Experience</h2><address>3, Ullal Main Road<br/>Bengaluru, Karnataka 560110</address><p>Contact us to arrange your visit.</p><a className="contact-secondary" href="https://www.google.com/maps/search/?api=1&query=Vertra%20Experience%203%20Ullal%20Main%20Road%20Bengaluru%20560110" target="_blank" rel="noopener noreferrer">Get directions</a></article>
 </section>
</main>}
