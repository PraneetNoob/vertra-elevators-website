# Reusable prompt for improving VERTRA's frontend

Sources consulted on 2 November 2026:
- Impeccable, maintained at pbakaus/impeccable: https://github.com/pbakaus/impeccable — the strongest practical framework found for critique, simplifying, and checking a shipped interface.
- Anthropic's frontend-aesthetics guide: https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics — useful guidance for replacing generic defaults with explicit design decisions.

This is an original, VERTRA-specific adaptation, not an installation of either project's tools. There is no universal prompt that guarantees good design; the rendered product and its use cases decide whether a choice works.

## Prompt

Act as a product designer and frontend engineer improving VERTRA's existing website. First inspect the actual pages, source, assets, data and visitor flows. Identify the specific failures behind the generic appearance: unclear hierarchy, repeated promotional copy, decorative containers, distracting motion, weak product context, unreadable text, inaccessible controls and redundant journeys.

Design for homeowners, architects, builders and buyers planning a lift in India. Follow DESIGN.md. Make the offer, real cabin designs, materials, category choices, budget conversation and next action clear. Preserve the supplied logo, original cabin IDs and geometry, automatic sliding doors, working URLs, saved designs, enquiry validation and private storage. Never fabricate completed projects, endorsements, credentials, prices or specifications.

Every section must have a distinct job. Remove duplicated navigation, slogan pairs, random numbered sections, ornamental badges, unnecessary icons and persistent movement. Prefer a coherent composition over another feature-card grid. Use readable type, comfortable controls, consistent surfaces and clear primary versus secondary actions. Keep useful native controls and the detailed 3D studio.

Replace vague language with concrete explanations of what visitors can choose and what happens next. Let people call directly. Keep form labels, validation, unknown-measurement paths and user-entered context intact.

Implement the changes, inspect desktop and phone layouts, test the affected actions and failure states, repair material problems, then build and publish the exact verified source. Report real results, remaining gaps and asset provenance. Never claim that a prompt or a screenshot proves accessibility or field performance.
