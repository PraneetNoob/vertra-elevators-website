# Experience refinement — 2 November 2026

## Design decisions
The older hero conveyed depth and material detail with its full-width cabin interior. The split hero improved message clarity but reduced the product to half the screen. This revision combines the supplied interior at full width with a smaller, left-aligned headline, readable contrast, clear project/collection actions and an immediate phone link. It retains the current practical page hierarchy rather than restoring the older layout wholesale.

New typography: DM Serif Display and Manrope, self-hosted with OFL licences. Original VERTRA logo preserved.

## Implemented
- Homepage: actual progressively loaded Three.js cabin geometry for all 13 editable presets; shared dark background, visitor-controlled selection and sliding-door action. No screenshot is used as the working homepage preview.
- Products and planning: selectable SVG building section explaining shaft, cabin and entrance coordination. Explicitly illustrative, without invented dimensions.
- Services: existing illustrative assembly overview showing intact cabin, ropes, drive and rails, with selectable discussion topics.
- Collections: live material-palette explorer and a continuation link containing the chosen configuration.
- Studio: prominent text-labelled sliding-door button, smaller unobtrusive model caption and more vertical model space in the desktop customizer.
- Renderer: lower pixel density and no ambient occlusion during camera/door motion; restores supersampled detail after interaction and damping settle. Buffer size capped for screen area and GPU texture limit. Existing dirty rendering, visibility pause, reduced-motion support and resource cleanup retained.

## Verification
TypeScript check, six measurement tests, all-13-cabin configuration tests, and saved-design migration/storage tests run locally. Browser inspection covered the hero, live homepage selection/doors, product/planning illustration selection, service topics, collection palette and studio door action. Desktop and 390px mobile layouts inspected; no homepage horizontal overflow observed. No enquiry was sent. Production build/deployment results are recorded in the release handoff.

## Limits
The model is a design visualization. Render resolution adapts to device/GPU limits. This is an implementation improvement, not a measured cross-device frame-rate or field-performance guarantee. No WCAG certification or Core Web Vitals field result is claimed. No new backend connection or company specification was introduced. Existing application illustrations and assembly poster are illustrative, not verified installation drawings or completed-project photographs.
