"use client";

import Link from "next/link";
import { VariableFontHover } from "@/components/ui/variable-font-hover";

export const navLinks = [
  ["Lifts", "/products"],
  ["Cabin collection", "/collections"],
  ["Planning", "/planning"],
  ["Service", "/services"],
  ["About us", "/about"],
] as const;

export default function VariableFontHoverNav({ pathname = "" }: { pathname?: string }) {
  return (
    <nav className="variable-nav flex items-center justify-center gap-4 px-2" aria-label="Main navigation">
      {navLinks.map(([label, href]) => (
        <Link
          className="variable-nav-link"
          href={href}
          key={href}
          aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
        >
          <VariableFontHover
            className="cursor-pointer text-base text-muted-foreground transition-colors hover:text-foreground"
            fromFontVariationSettings="'wght' 400"
            label={label}
            staggerDuration={0.03}
            staggerFrom="center"
            toFontVariationSettings="'wght' 700"
          />
        </Link>
      ))}
    </nav>
  );
}
