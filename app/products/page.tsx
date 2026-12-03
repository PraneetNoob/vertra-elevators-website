import VisualExplainer from '../VisualExplainer';
import ProductGuide from '../ProductGuide';
import {productPages} from '../../domain/website-content';
import {PageIntro,ProjectCTA} from '../website-ui';
import {ArrowUpRight} from 'lucide-react';
import {pageMetadata} from '../../lib/seo';
export const metadata=pageMetadata('/products','Home, Passenger & Goods Elevators in Bengaluru','Explore Vertra villa elevators, passenger elevators, goods lifts and dumbwaiters. Speak to our Bengaluru team about the right solution for your building.');
const images=['villa','passenger','goods','dumbwaiter'];
export default function Page(){return <main><PageIntro eyebrow="OUR SOLUTIONS" title="Choose a lift by use."><p>Find the right starting point for your home, building or business. Every technical proposal begins with your requirements.</p></PageIntro><section className="wrap site-section" style={{paddingTop:0}}><div className="product-grid">{productPages.map((p,i)=><a className="product-card" key={p.slug} href={'/products/'+p.slug}><div className="product-image"><img src={'/editorial/'+images[i]+'-v4.webp'} alt={p.title}/><span className="image-arrow"><ArrowUpRight size={20}/></span></div><p className="eyebrow">{p.eyebrow}</p><h2 style={{fontSize:32,margin:'12px 0'}}>{p.title}</h2><p>{p.intro}</p></a>)}</div><p className="fine-print">Illustrative application views, not completed installation photographs. Configuration, capacity, dimensions and features are confirmed in your technical proposal.</p></section><ProductGuide/><VisualExplainer kind="products"/><ProjectCTA/></main>}
