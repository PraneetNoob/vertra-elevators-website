export const FRONT_SWAY_SECONDS = 24;
export const FRONT_SWAY_RADIANS = 0.20;
/** One slow front-only left/right cycle. The cabin's back is never presented. */
export function frontSway(seconds:number){return Math.sin(seconds / FRONT_SWAY_SECONDS * Math.PI * 2) * FRONT_SWAY_RADIANS;}
