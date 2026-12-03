# Visitor-focused update - 27 October 2026

Preserves the existing Vertra black/gold identity, original imagery and typefaces.

Implemented:
- Homepage paths for home buyers, architects, commercial buyers and existing-lift owners.
- Practical fit, quotation, safety-discussion and first-contact questions; clear project process.
- Scroll-driven half-oval cabin collection, manual navigation, pause, reduced-motion support; swipeable mobile collection and mood filtering.
- One cabin with three live material palettes, loaded only on interaction; chosen configuration continues into the Studio.
- Named device-saved drafts, independent copies, legacy migration, resumed-draft URLs and protection when browsing presets or leaving custom mode. Shared links encode the chosen design separately.
- Larger text and controls, compact collection introduction, Studio and architect links in primary navigation.
- Individual film controls, alongside existing collection-wide pause and reduced-motion/offscreen behavior.
- Collection search/tone/comparison URL state and share action; shortlist remains device-local.
- Two-step maintenance, non-urgent service, renewal, reference and general enquiry, with optional attachment and explicit consent. New-lift enquiries retain measurements and cabin choices.
- Shared customer-friendly cabin labels in summaries, comparison, exports and owner inbox.
- Product purpose comparison and clear distinction between appearance and project-approved specifications.
- Architect resource index and printable planning PDF, revision 1 dated 27 October 2026.
- Custom cabin shown in the enquiry sidebar using its actual configuration.

Content dependencies:
- Completed-project case studies and installation journeys need genuine approved photographs and project details. They were not fabricated.
- Rated specifications, technical drawings, CAD/BIM and care documents need project/product approval. Existing resource requests remain available.

Validation:
- TypeScript and production build pass; all 13 cabin configurations and measurement tests pass.
- Saved-design tests cover legacy preservation, independent copies, edits, corruption and blocked storage.
- 19 local API/route checks pass, including private owner access, attachments, consent and retry behavior. Production-mode localhost lacks the development mock sign-in; the owner checks passed using the supported development preview.
- Browser: desktop arc controls, live finish changes and Studio handoff; named save/resume; collection/preset protection; mobile menu, cabin selection, filter/comparison reload and synthetic AMC request reference.
- Responsive widths checked on representative pages; not a full accessibility certification or slow-device/GPU matrix.
- All synthetic requests and files are confined to the local preview database.

Publication uses the same Site identity and owner-only audience. Original vertra.in DNS is unchanged.
