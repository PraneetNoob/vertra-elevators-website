import type {Metadata} from 'next';
import {companyFacts} from '../domain/website-content';

const fallbackOrigin='https://vertra-elevators.praneetsriram.chatgpt.site';

/** One origin setting for a future custom domain or Node hosting migration. */
export function siteOrigin(configured?:string):string {
  const value=configured??(typeof process!=='undefined'?process.env.PUBLIC_SITE_URL:undefined);
  try {
    const url=new URL(value||fallbackOrigin);
    if(url.protocol==='https:'&&!url.username&&!url.password)return url.origin;
  }catch{}
  return fallbackOrigin;
}

export function siteUrl(path='/',configured?:string):string {
  const safePath=path.startsWith('/')&&!path.startsWith('//')?path:'/';
  return new URL(safePath,siteOrigin(configured)).href;
}

const description='Bengaluru-based VERTRA Elevators, serving homes and businesses since 2003. Explore villa, passenger and goods lifts, cabin designs and ongoing service.';
const socialImage={url:'/original/hero.jpg',width:1920,height:1080,alt:'VERTRA elevator cabin design with black and gold finishes'};

export function baseMetadata(configured?:string):Metadata {
  return {
    metadataBase:new URL(siteOrigin(configured)),
    applicationName:'VERTRA Elevators',
    title:{default:'VERTRA Elevators | Elevator Solutions in Bengaluru',template:'%s | VERTRA Elevators'},
    description,
    openGraph:{type:'website',siteName:'VERTRA Elevators',locale:'en_IN',title:'VERTRA Elevators | Elevator Solutions in Bengaluru',description,images:[socialImage]},
    twitter:{card:'summary_large_image',title:'VERTRA Elevators',description,images:[socialImage.url]},
    icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'},
  };
}

/** Use on each canonical page; never inherit the home URL across all routes. */
export function pageMetadata(path:string,title:string,summary:string,configured?:string):Metadata {
  const fullTitle=title.toUpperCase().includes('VERTRA')?title:title+' | VERTRA Elevators';
  const url=siteUrl(path,configured);
  return {
    metadataBase:new URL(siteOrigin(configured)),
    title:{absolute:fullTitle},
    description:summary,
    alternates:{canonical:url},
    openGraph:{type:'website',siteName:'VERTRA Elevators',locale:'en_IN',url,title:fullTitle,description:summary,images:[socialImage]},
    twitter:{card:'summary_large_image',title:fullTitle,description:summary,images:[socialImage.url]},
  };
}

export function businessJsonLd(configured?:string) {
  return {
    '@context':'https://schema.org',
    '@type':'LocalBusiness',
    '@id':siteUrl('/#business',configured),
    name:'VERTRA Elevators',
    url:siteUrl('/',configured),
    logo:siteUrl('/original/vertra-elevators-logo.png',configured),
    image:siteUrl('/original/vertra-elevators-logo.png',configured),
    description:'Elevator solutions and aftercare from Bengaluru, serving homes, shared buildings and goods movement since 2003.',
    foundingDate:companyFacts.since,
    telephone:'+91'+companyFacts.phone,
    email:companyFacts.email,
    address:{'@type':'PostalAddress',streetAddress:'Vertra Experience, 3, Ullal Main Road',addressLocality:'Bengaluru',addressRegion:'Karnataka',postalCode:'560110',addressCountry:'IN'},
    areaServed:companyFacts.serviceRegions.map(name=>({'@type':'AdministrativeArea',name})),
    contactPoint:{'@type':'ContactPoint',telephone:'+91'+companyFacts.phone,contactType:'customer service',areaServed:'IN'},
  };
}

export function breadcrumbJsonLd(items:{name:string,path:string}[],configured?:string) {
  return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:siteUrl(item.path,configured)}))};
}

/** JSON-LD is data, including when a text field contains HTML-like characters. */
export function serializeJsonLd(value:unknown):string {
  return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
}
