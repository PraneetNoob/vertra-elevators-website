import type {MetadataRoute} from 'next';
import {siteUrl} from '../lib/seo';
export default function robots():MetadataRoute.Robots {
  // The hosting sign-in gate remains authoritative while the Site is private.
  // Public page crawling remains allowed for search, including OAI-SearchBot.
  return {rules:{userAgent:'*',allow:'/',disallow:['/manage','/api/']},sitemap:siteUrl('/sitemap.xml')};
}
