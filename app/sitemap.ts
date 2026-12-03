import type {MetadataRoute} from 'next';
import {productPages,guides} from '../domain/website-content';
import {siteUrl} from '../lib/seo';
export default function sitemap():MetadataRoute.Sitemap {
  // Canonical content only: legacy redirects, private records and draft URLs are omitted.
  return ['/', '/products','/collections','/planning','/architects','/services','/services/amc','/services/support','/services/licence-renewal','/about','/projects','/contact','/privacy','/terms',...productPages.map(p=>'/products/'+p.slug),...guides.map(g=>'/planning/'+g.slug)].map(path=>({url:siteUrl(path)}));
}
