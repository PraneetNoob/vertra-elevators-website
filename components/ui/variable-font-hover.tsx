"use client";

import type { CSSProperties, HTMLAttributes } from "react";
import styles from "./variable-font-hover.module.css";

type VariableFontHoverProps = HTMLAttributes<HTMLSpanElement> & {
  label: string;
  fromFontVariationSettings?: string;
  toFontVariationSettings?: string;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center";
};

/** A normal text label for assistive technology, with decorative animated letters. */
export function VariableFontHover({
  label,
  fromFontVariationSettings = "'wght' 400",
  toFontVariationSettings = "'wght' 700",
  staggerDuration = 0.03,
  staggerFrom = "center",
  className = "",
  style,
  ...props
}: VariableFontHoverProps) {
  const letters = Array.from(label);
  const origin = staggerFrom === "first" ? 0 : staggerFrom === "last" ? letters.length - 1 : (letters.length - 1) / 2;
  const variables = {
    "--font-from": fromFontVariationSettings,
    "--font-to": toFontVariationSettings,
    ...style,
  } as CSSProperties;

  return (
    <span {...props} className={`${styles.root} ${className}`} style={variables}>
      <span className={styles.accessible}>{label}</span>
      {/* Reserve the heaviest label's width so neighbouring links never move. */}
      <span className={styles.sizer} aria-hidden="true">
        {letters.map((letter, index) => <span key={index}>{letter}</span>)}
      </span>
      <span className={styles.letters} aria-hidden="true">
        {letters.map((letter, index) => (
          <span
            key={index}
            className={styles.letter}
            style={{ transitionDelay: `${Math.abs(index - origin) * Math.max(0, staggerDuration)}s` }}
          >{letter}</span>
        ))}
      </span>
    </span>
  );
}
