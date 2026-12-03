# Vertra website content evidence

Prepared 27 October 2026 for `domain/website-content.ts`.

## Company facts

`../../../output/brochure/Brochure-Notes.md` records the owner's instructions: Since 2003, 9036097877, 9535450624 and vertraelevators@gmail.com. These override the older website's founding year and email. The same notes source the address and Karnataka, Tamil Nadu and Andhra Pradesh service coverage, preventive maintenance, AMC, 24/7 support and licence-renewal assistance. Arrival times and parts coverage remain agreement-specific.

By 2 Coffee, Wistron, Gokaldas and Shahi Exports are owner-provided customer names. The neutral phrase “Our customer relationships include” does not invent endorsements. No logos, project locations, installation details, quantities or outcomes are supplied. “Gokaldas” is left as provided because the source does not identify which Gokaldas business is meant.

## Products and designs

Product categories and villa hydraulic/belt-drive preferences follow the brochure notes and previously reviewed public Products page at https://vertra.in/products. Cabin choices follow `../../vertra-home-studio/domain/catalogue.ts` and `../../../VERTRA-CATALOGUE-CHECKPOINT.md`.

Cabins are design visualisations. They do not establish technical ratings, shaft fit, hardware availability, accessibility compliance or a completed installation. The copy requests project confirmation and physical samples rather than transferring competitor specifications or making performance claims.

## Buyer guides

The seven guides are original procedural checklists for assembling and discussing project information. They do not prescribe clearances, pit/headroom dimensions, ratings, prices, electrical requirements, construction instructions or legal conclusions. Emergency copy requests the actual installation's procedure and authorised assistance without operational rescue instructions. AMC copy requests explicit written frequency, scope and exclusions.

Installation stages describe project coordination, not a promised Vertra delivery duration. Goods-lift copy requests confirmation of permitted use; dumbwaiters are described as goods-only and exclude passenger use. No fictional project case studies, customer quotations, market-share claims or installation counts are introduced.

## Exports

- `ProductPage`: slug, title, eyebrow, intro, overview, optional image, benefits and planning string arrays, faqs `{ q, a }` array.
- `PlanningGuide`: slug, title, category, summary, readTime, sections `{ heading, body: string[], bullets?: string[] }` array.
- `productPages: ProductPage[]`: four product families.
- `guides: PlanningGuide[]`: seven substantive planning articles.
- `clientNames: string[]`: four owner-provided customer names.
- `companyFacts`: founding year, contacts, address, regions and neutral customer introduction.
