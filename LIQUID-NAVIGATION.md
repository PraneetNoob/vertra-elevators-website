# Liquid navigation integration

Owner-supplied Nimbus Waterline React component adapted in components/ui/liquid-glass-navbar.tsx. Original author attribution retained in source.

Used for the five existing desktop section links in SiteHeader. The real route determines the active item, including nested product/planning/service routes; no misleading active link is shown on the homepage. Uses internal framework links. Logo, phone and project action remain independent.

Mobile retains its labelled disclosure menu rather than hiding text behind unfamiliar icons. Desktop mounts the shader above 1100px only; plain server-rendered links are usable before hydration. React, TypeScript, the existing @/ alias and component folder are already supported. No new packages or shadcn widgets are required.

Adaptations: Manrope typography, restrained dark glass, 44px links, visible focus, arrows move focus without navigating, no sound, reduced motion follows runtime preference changes. Water settles after interactions instead of running ambient animation continuously. It pauses offscreen/in hidden documents. Observers, listeners, timers and shader resources are cleaned up. A CSS active pill remains when WebGL is unavailable or lost. Measurement and shader pixel density stay coordinated during resize.

Browser checks: desktop link navigation and current-route tracking, arrow focus without changing the route, mobile menu open/Escape close, reduced-motion emulation, forced WebGL context loss with CSS fallback. No enquiry submitted. Build and type results are recorded with the release. This is not a full accessibility or cross-device performance certification.
