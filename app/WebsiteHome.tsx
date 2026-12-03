import {ArrowRight,ArrowUpRight,ChevronDown} from 'lucide-react';
import {FAQ,ProjectCTA} from './website-ui';
import HomeCollection from './HomeCollection';
const products=[
 {slug:'villa-elevators',name:'Villa lifts',image:'villa',text:'For moving between floors in a private home. Start with your plans, intended users and the space available.'},
 {slug:'commercial-elevators',name:'Passenger lifts',image:'passenger',text:'For apartments, offices and shared buildings. Discuss expected traffic, accessibility and the floors to connect.'},
 {slug:'goods-elevators',name:'Goods lifts',image:'goods',text:'For moving goods in workplaces and warehouses. Plan around the load, its dimensions and how it will be handled.'},
 {slug:'dumbwaiters',name:'Dumbwaiters',image:'dumbwaiter',text:'For small goods between floors in kitchens and service areas. Goods only; never for carrying people.'},
];
export default function WebsiteHome(){return <main className="catalogue-home">
 <section className="brand-hero" aria-labelledby="hero-brand">
  <img className="brand-hero-background" src="/original/hero.jpg" alt="" width="1920" height="1080" fetchPriority="high"/>
  <div className="brand-hero-content">
   <p className="brand-hero-tagline">Vertical expertise since 2003.</p>
   <h1 id="hero-brand" className="brand-hero-wordmark"><img src="/original/vertra-elevators-logo.png" alt="VERTRA Elevators" width="1183" height="259"/></h1>
   <p className="brand-hero-purpose">Homes. Shared spaces. Working buildings.</p>
   <div className="brand-hero-actions"><a href="/collections">Explore all cabins <ArrowRight size={19} aria-hidden="true"/></a><a href="/contact">Talk to Vertra <ArrowUpRight size={19} aria-hidden="true"/></a></div>
  </div>
  <div className="brand-hero-footer"><span>VERTRA ELEVATORS</span><a href="#cabin-title" aria-label="Discover cabins and finishes"><ChevronDown size={30} aria-hidden="true"/></a><span>Designed around your building.</span></div>
 </section>
 <div className="catalogue-utility"><a href="/services">Service for an existing lift <ArrowRight size={18}/></a></div>
 <HomeCollection/>
 <section className="catalogue-products" id="solutions"><div className="catalogue-section-head"><h2>Start with what<br/>needs to move.</h2><p>The building and intended use guide the equipment proposal. Explore the type that fits your project.</p></div><div className="catalogue-product-list">{products.map(p=><a href={'/products/'+p.slug} key={p.slug} className="catalogue-product"><img src={'/editorial/'+p.image+'-v4.webp'} alt={'Illustrative '+p.name.toLowerCase()+' application'} width="720" height="540" loading="lazy"/><div><h3>{p.name}</h3><p>{p.text}</p><span>View planning guide <ArrowRight size={18}/></span></div></a>)}</div><p className="fine-print application-note">Illustrative application views, not completed installation photographs. Equipment is specified for each project.</p></section>
 <section className="home-about" aria-labelledby="home-about-title"><div><p className="eyebrow">BENGALURU · SINCE 2003</p><h2 id="home-about-title">About Vertra<br/>Elevators.</h2><p>Based in Bengaluru, Vertra brings elevator solutions and ongoing care to homes, shared buildings and workplaces.</p><p>Our team helps you choose the lift, coordinate the installation and discuss aftercare. Call or WhatsApp us to start the conversation—we’ll guide you through the details.</p><a className="quiet-link" href="/about">Get to know Vertra</a></div><dl className="home-about-facts"><div><dt>Experience</dt><dd>Serving customers since 2003</dd></div><div><dt>Our base</dt><dd>Bengaluru, Karnataka</dd></div><div><dt>Service regions</dt><dd>Karnataka, Tamil Nadu and Andhra Pradesh</dd></div><div><dt>One conversation</dt><dd>Lift selection, cabin design, installation and ongoing support</dd></div></dl></section>
 <section className="catalogue-answers"><div><h2>Questions before<br/>you choose.</h2><p>Start here, or call VERTRA if you’d prefer a conversation.</p><a className="quiet-link" href="/planning">All planning guides <ArrowRight size={18}/></a></div><FAQ items={[
 {q:'Can I start without drawings?',a:'Yes. Call or WhatsApp Vertra with your initial idea. Our team will guide you through the building details and next steps.'},
 {q:'Will a lift fit my building?',a:'The shaft, floor heights, entrances and building conditions need to be reviewed together. The website’s cabin dimensions are design proportions, not an installation or fit approval.'},
 {q:'Do I have to choose a cabin first?',a:'No. Speak to our team first, or browse the cabin collection to explore finishes in 3D when you’re ready.'},
 {q:'Can you help with an existing lift?',a:'Contact Vertra about maintenance, service or licence-renewal assistance. For an urgent lift issue, call the team directly.'},
 ]}/></section>
 <ProjectCTA title="Let’s talk about your lift." text="Call, WhatsApp or visit Vertra in Bengaluru. Our team will help you take the next step." href="/contact" label="Contact Vertra"/>
 </main>}
