import type { Metadata } from "next";
import "./globals.css";
import "./gallery.css";
import "./builder.css";
import "./website.css";
import "./journeys.css";
import "./catalogue-design.css";
import "./experience-refinement.css";
import "./variable-navigation.css";
import "./brand-hero.css";
import "./cabin-access.css";
import "./seo-content.css";
import "./mobile.css";
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import QuickContact from './QuickContact';
import {baseMetadata,businessJsonLd,serializeJsonLd} from '../lib/seo';

export const metadata: Metadata = baseMetadata();
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover'};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="vertra-website"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(businessJsonLd())}}/><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader/><div id="main-content">{children}</div><SiteFooter/><QuickContact/></body>
    </html>
  );
}
