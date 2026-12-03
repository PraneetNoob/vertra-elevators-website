/** Original buyer guidance. See docs/content-evidence.md for its factual basis. */
export interface ProductPage {
  slug: string;
  title: string;
  eyebrow: string;
  intro: string;
  overview: string;
  image?: string;
  benefits: string[];
  planning: string[];
  faqs: { q: string; a: string }[];
}

export interface PlanningGuide {
  slug: string;
  title: string;
  category: string;
  summary: string;
  readTime: string;
  sections: { heading: string; body: string[]; bullets?: string[] }[];
}

export const companyFacts = {
  since: '2003', phone: '9036097877', phone2: '9535450624',
  email: 'vertraelevators@gmail.com',
  address: 'Vertra Experience, 3, Ullal Main Road, Bengaluru, Karnataka 560110',
  serviceRegions: ['Karnataka', 'Tamil Nadu', 'Andhra Pradesh'],
  clientIntroduction: 'Our customer relationships include',
};
export const clientNames = ['By 2 Coffee', 'Wistron', 'Gokaldas', 'Shahi Exports'];

export const productPages: ProductPage[] = [
  {
    slug: 'villa-elevators', title: 'Villa Elevators', eyebrow: 'RESIDENTIAL LUXURY',
    intro: 'A lift that belongs in your home. Explore considered cabin finishes and a design planned around the way you live.',
    overview: 'Begin with the character of your home and the floors you want to connect. Explore a coordinated Vertra cabin or create your own combination of walls, flooring, ceiling, mirrors and fixtures. Vertra reviews the building and intended use before recommending the technical configuration, including available hydraulic and belt-drive options.',
    benefits: [
      'Coordinated cabin concepts, from warm timber palettes to light stone and contemporary metal.',
      'Customisable ceilings, mirrors, handrails, controls and entrance appearances.',
      'Glazed cabin and entrance concepts for an open architectural expression, subject to project review.',
      'Interactive 3D exploration before discussing final material samples.',
      'A design brief that carries your selected look into your project enquiry.',
      'Installation planning and aftercare discussed alongside the lift itself.',
    ],
    planning: [
      'Tell us whether the home is being designed, is under construction or is already occupied.',
      'Share the floors to be served and the location you have in mind for the lift.',
      'Provide a floor plan or request a site measurement if the shaft space is unclear.',
      'Describe everyday needs, including mobility aids and preferred entrance positions.',
      'Confirm the technical proposal and physical finishes before approving the order.',
    ],
    faqs: [
      { q: 'Can I explore designs before sharing my contact details?', a: 'Yes. Browse the cabin collection and personalise a look first. Your chosen appearance can then be included in your project enquiry.' },
      { q: 'Can a lift be considered for an existing home?', a: 'Share your plan or request a site assessment. Vertra needs to review the available space, access and proposed arrangement before confirming a suitable solution.' },
      { q: 'Does choosing a cabin confirm that it fits my shaft?', a: 'A cabin look describes its appearance. Fit, cabin size, equipment, entrances and installation requirements are confirmed separately in the technical proposal.' },
      { q: 'Which drive system should I choose?', a: 'Express a preference for hydraulic or belt drive, or ask Vertra to recommend a configuration after reviewing your building and requirements.' },
    ],
  },
  {
    slug: 'commercial-elevators', title: 'Commercial Elevators', eyebrow: 'BUILT FOR EVERYDAY MOVEMENT',
    intro: 'Plan passenger movement with the building in mind. Begin with who will use the lift, where they are going and what the property needs.',
    overview: 'For apartments, workplaces and commercial premises, start with the building layout and expected use. Vertra brings the lift, cabin design and service discussion together so the proposal reflects the property. Capacity, speed, equipment, access requirements and performance are specified after the project review.',
    benefits: [
      'A requirements discussion shaped around residents, staff, visitors and building operations.',
      'Cabin and entrance finishes that coordinate with the property.',
      'Appearance concepts and custom details to discuss with the project team.',
      'Planning that considers stops, landing locations and the available shaft.',
      'Written documentation of the offered equipment and installation scope.',
      'Maintenance and service requirements considered before handover.',
    ],
    planning: [
      'Identify the building use, number of stops and intended users.',
      'Share floor plans, sections and the proposed lift location.',
      'Explain busy periods and any furniture or equipment that may need to travel.',
      'Discuss access needs and preferred control and entrance arrangements.',
      'Ask for the offered ratings, scope, exclusions and maintenance terms in writing.',
    ],
    faqs: [
      { q: 'Can you review an apartment or office project?', a: 'Yes. Include the building type, location, proposed stops and available plans in your enquiry so Vertra can begin the project discussion.' },
      { q: 'How do I decide the required capacity?', a: 'Describe the expected users and movement patterns. Vertra should confirm the proposed capacity and configuration in the technical offer rather than infer them from a cabin image.' },
      { q: 'Can the cabin match the lobby finishes?', a: 'Explore the collection as a starting point and share your material palette. Final finishes, hardware and availability are confirmed through samples and the project proposal.' },
      { q: 'Can maintenance be included in the discussion?', a: 'Yes. Request maintenance options alongside the equipment proposal so the visit schedule, support arrangements and parts coverage are clear.' },
    ],
  },
  {
    slug: 'goods-elevators', title: 'Goods Elevators', eyebrow: 'PLANNED AROUND THE LOAD',
    intro: 'Make the movement of goods part of a considered workflow. Start with the load, the loading method and the spaces it needs to move between.',
    overview: 'A useful goods-lift proposal begins with practical detail: what is being moved, its weight and dimensions, how it is handled and where it enters and leaves. Vertra reviews those requirements with the building arrangement before specifying the lift. The final offer defines the rated load, cabin, entrances, controls and permitted use.',
    benefits: [
      'A project brief based on the goods and handling equipment you actually use.',
      'Cabin and entrance arrangements considered alongside loading access.',
      'Finish and floor choices discussed for the working environment.',
      'Planning across the intended stops and receiving areas.',
      'A written technical scope for the building and operations teams to review.',
      'Service and maintenance arrangements discussed for the installation.',
    ],
    planning: [
      'Provide the proposed maximum load, including handling equipment where relevant.',
      'List the largest item dimensions and how items enter the cabin.',
      'Share the floors served, entrance directions and loading space at each landing.',
      'Describe the operating environment and expected pattern of use.',
      'Ask Vertra to confirm permitted use and whether anyone may accompany the load.',
    ],
    faqs: [
      { q: 'What information makes a goods-lift enquiry useful?', a: 'The proposed maximum load, largest item dimensions, loading method, number of stops and a plan of the location give Vertra a clear starting point.' },
      { q: 'Can a goods lift carry people?', a: 'Do not assume this from the product name. The offered installation must explicitly state its permitted use and any arrangements for people accompanying goods.' },
      { q: 'Can you recommend an entrance size?', a: 'Share the largest item and handling-equipment dimensions, including the route to the lift. Vertra can then review the required clear opening with the full project arrangement.' },
      { q: 'Is there a standard price or capacity?', a: 'The proposal depends on the load, travel, stops, entrances, equipment and building conditions. Request a project-specific offer with its scope and exclusions.' },
    ],
  },
  {
    slug: 'dumbwaiters', title: 'Dumbwaiters', eyebrow: 'SMALL GOODS. CONNECTED SPACES.',
    intro: 'A dedicated service lift for moving smaller items between floors in restaurants, hospitality spaces and other suitable settings.',
    overview: 'Tell Vertra what needs to move and how the service areas are arranged. A dumbwaiter discussion considers the items, load, stops, available space and loading positions. Cabin dimensions, entrance arrangement, materials and controls are confirmed for the proposed installation. Dumbwaiters are for goods; they are not passenger lifts.',
    benefits: [
      'A service-lift brief shaped around the items being transported.',
      'Loading arrangements considered with surrounding work surfaces and circulation.',
      'Cabin materials and finishes discussed for the application.',
      'Stop and entrance positions planned around the building.',
      'A clear distinction between goods-only service and passenger transport.',
      'Installation and aftercare scope agreed with the project team.',
    ],
    planning: [
      'List the items to transport, their sizes and maximum proposed combined weight.',
      'Identify loading and receiving floors and preferred loading positions.',
      'Share the available space, drawings and photographs of the location.',
      'Explain cleaning needs and the surrounding operating environment.',
      'Confirm the final rated load and operating instructions before use.',
    ],
    faqs: [
      { q: 'What is a dumbwaiter used for?', a: 'It is a goods-only service lift for smaller items. Share the intended application so Vertra can assess whether a dumbwaiter is appropriate.' },
      { q: 'Can I use it for food service?', a: 'Food-service applications can be discussed with Vertra. Describe the containers, handling process and cleaning needs so materials and the offered arrangement can be reviewed.' },
      { q: 'Can a person travel inside?', a: 'No. A dumbwaiter is for goods and must not be used as a passenger lift.' },
      { q: 'What should I measure before contacting Vertra?', a: 'If available, share the proposed shaft width and depth, floor-to-floor heights and loading locations. Request a site assessment if those details are not yet known.' },
    ],
  },
];

export const guides: PlanningGuide[] = [
  {
    slug: 'when-to-plan-your-lift', title: 'When should you plan your lift?', category: 'Getting started', readTime: '3 min read',
    summary: 'Bring the lift into the building conversation early, then develop the detail with the people designing and delivering your project.',
    sections: [
      { heading: 'Begin with the way the building will be used', body: ['Before choosing a finish, write down the floors you want to connect, who will use the lift and what needs to travel in it. Include mobility aids, goods or furniture where relevant. These requirements help Vertra understand the project before reviewing the equipment.'] },
      { heading: 'Share the proposed location while drawings can evolve', body: ['In a new project, introduce the lift discussion while the architect is arranging the building. Share plans and sections, and ask Vertra for the information the design team needs. Keep the building and lift drawings coordinated as the proposal develops.'], bullets: ['Proposed stops and entrance directions', 'Available shaft location and dimensions', 'Floor-to-floor levels and surrounding access', 'Construction stage and intended programme'] },
      { heading: 'An existing building needs a site-led review', body: ['For an occupied building, send available plans and photographs and explain where you would like the lift. A site assessment helps establish what can be proposed. A cabin image or approximate footprint alone does not establish a suitable installation.'] },
      { heading: 'Develop the appearance alongside the technical proposal', body: ['Use the cabin collection to communicate your style. Save a look and share it with your enquiry. Confirm equipment, dimensions, finishes, responsibilities and the agreed programme in the final proposal.'] },
    ],
  },
  {
    slug: 'shaft-size-vs-cabin-size', title: 'Shaft size and cabin size: what to share', category: 'Space & drawings', readTime: '3 min read',
    summary: 'Two measurements can describe very different things. Make the measurement basis clear before comparing a plan with a cabin design.',
    sections: [
      { heading: 'Identify what the drawing is measuring', body: ['The shaft is the building space allocated to the lift installation. The cabin is the enclosure that travels within it. They are different measurements, and the relationship depends on the proposed equipment and layout.'], bullets: ['Clear internal shaft dimensions are measured between the inside faces', 'Overall structural dimensions may include walls or other construction', 'Cabin dimensions describe the cabin, not the full installation space'] },
      { heading: 'Record the evidence as well as the number', body: ['Send the full plan with the lift area marked. Identify the page, units and whether the figures are written dimensions or approximate measurements. If the drawing is unclear, say so. Vertra can request further information or arrange a site measurement.'] },
      { heading: 'Include the vertical arrangement', body: ['Share the stops, floor levels and any section drawing. The full installation arrangement needs review, including the space below and above the served levels, entrances and equipment. Do not assume those requirements from a showroom preview.'] },
      { heading: 'Confirm the technical drawing before building', body: ['The website helps assemble a brief. Use the agreed technical drawings and the project team’s review to confirm the arrangement before acting on construction dimensions.'] },
    ],
  },
  {
    slug: 'what-affects-a-lift-quotation', title: 'What affects a lift quotation?', category: 'Budget & scope', readTime: '4 min read',
    summary: 'A useful comparison starts with matching requirements and a clearly written scope, rather than a single headline figure.',
    sections: [
      { heading: 'Give each proposal the same starting brief', body: ['Describe the building use, location, stops, intended load and available space. Add the construction stage and target programme. Identify anything unknown so the quotation can record its assumptions.'] },
      { heading: 'Understand the equipment offer', body: ['Ask for the offered configuration and ratings in writing. Cabin finish, entrance arrangement, controls and optional features should be identifiable. A design preference remains subject to materials, hardware and technical confirmation.'], bullets: ['Equipment and technical configuration', 'Stops and entrances', 'Cabin finish and fixtures', 'Installation and commissioning scope', 'Warranty and maintenance terms'] },
      { heading: 'Make building responsibilities visible', body: ['Ask which works are included and which are to be arranged by the building team. Discuss civil preparation, electrical provisions, access, storage, handling and other project requirements. The offer should identify relevant inclusions and exclusions.'] },
      { heading: 'Compare the complete ownership discussion', body: ['Review payment stages, validity, programme assumptions, handover documents and aftercare alongside price. Request a written AMC scope, including visit frequency, support arrangements and parts coverage, so future costs can be discussed clearly.'] },
    ],
  },
  {
    slug: 'from-first-plan-to-handover', title: 'From first plan to handover', category: 'Your project', readTime: '3 min read',
    summary: 'Know what to agree as your project moves from an initial idea to installation and aftercare.',
    sections: [
      { heading: '1. Define the requirement', body: ['Share the building use, location, stops and intended users or loads. Add plans, photographs and known constraints. A first conversation can identify the information needed next.'] },
      { heading: '2. Review the site and proposal', body: ['Vertra reviews the available information and any required site assessment. Discuss equipment, cabin choices, building interfaces, scope and programme. Record agreed responsibilities with the building team.'] },
      { heading: '3. Confirm the design and site readiness', body: ['Approve the relevant technical information and finish choices through the project process. Coordinate required building works and access before installation. Programme dates should reflect the agreed equipment and actual site readiness.'] },
      { heading: '4. Install, check and hand over', body: ['The agreed process should cover completion checks, applicable project documentation and handover. Ask who provides operating guidance, emergency contacts and maintenance information, and confirm the steps required before the lift enters service.'] },
      { heading: '5. Plan ongoing care', body: ['Keep operating and service information accessible to the responsible person. Agree the maintenance scope and reporting route, and use the service contact for questions after handover.'] },
    ],
  },
  {
    slug: 'power-failure-and-emergency-questions', title: 'Questions to ask about power failure and emergencies', category: 'Operation & care', readTime: '3 min read',
    summary: 'Ask what the offered equipment does, how passengers communicate and who provides assistance. Get answers for your actual installation.',
    sections: [
      { heading: 'Ask about the offered equipment', body: ['Power-failure provisions depend on the configuration. Ask Vertra to explain what happens if supply is interrupted, what any specified rescue or backup provision does and what its limitations are. Do not infer features from a cabin design or generic product description.'] },
      { heading: 'Agree communication and assistance arrangements', body: ['Discuss how a passenger raises an alarm and contacts assistance. Ask what depends on building electrical or communication systems and which checks belong in ongoing maintenance.'], bullets: ['What should passengers do if the lift stops?', 'How do they contact the responsible person?', 'Which emergency contact should be displayed?', 'Who is authorised to carry out rescue procedures?'] },
      { heading: 'Keep handover information available', body: ['Request operating instructions and the project’s emergency procedure at handover. Make sure responsible people know where to find them and how to request assistance. Rescue work should be handled by authorised personnel following the installation’s instructions.'] },
      { heading: 'Discuss support terms explicitly', body: ['Vertra offers 24/7 support. Confirm the applicable contact, coverage area and arrangements in your service agreement; this does not establish a universal arrival-time guarantee.'] },
    ],
  },
  {
    slug: 'understanding-your-amc', title: 'What should your AMC include?', category: 'Service & maintenance', readTime: '4 min read',
    summary: 'Make the maintenance schedule, reporting route and parts coverage clear before choosing a plan.',
    sections: [
      { heading: 'Start with the installation', body: ['Provide the location, available equipment details and current service information. Mention any issues you want reviewed. The proposal should identify the installation covered and the basis on which the scope has been offered.'] },
      { heading: 'Ask for a clear visit schedule', body: ['Use explicit language for visit frequency and planned activities. Ask how visits are arranged, what the technician reports and how recommendations are followed up. Avoid relying on ambiguous terms such as “bi-monthly”.'] },
      { heading: 'Understand inclusions and exclusions', body: ['A plan name does not establish coverage. Read the written terms and ask how parts, consumables, labour, breakdown visits and additional work are treated.'], bullets: ['Scheduled activities and visit frequency', 'Breakdown reporting and support arrangements', 'Included parts, exclusions and approval for additional work', 'Maintenance reports and outstanding recommendations', 'Contract period, payment and renewal terms'] },
      { heading: 'Keep maintenance and regulatory services clear', body: ['If you also need licence-renewal assistance, ask for its scope separately or identify it clearly in the offer. Confirm documentation responsibilities, fees and steps involving the relevant authority. Do not assume an AMC includes every renewal activity.'] },
      { heading: 'Keep the contact route easy to find', body: ['Keep the service number and installation details available to the responsible person. Vertra supports projects across Karnataka, Tamil Nadu and Andhra Pradesh; confirm the offered arrangements for your location.'] },
    ],
  },
  {
    slug: 'architect-lift-planning-checklist', title: 'The architect’s lift planning checklist', category: 'For architects', readTime: '4 min read',
    summary: 'Assemble a coordinated starting package for a productive discussion with Vertra and the building team.',
    sections: [
      { heading: 'Project brief', body: ['Describe the building use, location, design stage and programme. Identify the decision-makers and the team coordinating building and lift information.'], bullets: ['Passenger or goods movement requirements', 'Intended stops and entrance directions', 'User access and mobility needs', 'Special items or equipment to transport'] },
      { heading: 'Drawings and dimensional basis', body: ['Provide legible plans and sections with units, revision information and the lift location marked. Identify whether shaft figures are clear internal measurements or overall construction dimensions.'], bullets: ['Floor-to-floor levels and landing arrangements', 'Available shaft width and depth', 'Space above and below served levels', 'Surrounding circulation and installation access'] },
      { heading: 'Appearance and coordination', body: ['Share the interior palette and preferred cabin concept. Discuss entrances, controls, handrails, mirrors and lighting as coordinated choices. Confirm availability through the project’s finish-selection process.'] },
      { heading: 'Technical and building interfaces', body: ['Request the equipment data and information needed by structural, electrical and other relevant project teams. Record responsibility for each item and use agreed project drawings for construction coordination.'] },
      { heading: 'Approvals, programme and handover', body: ['Confirm required review steps, site-readiness responsibilities, programme assumptions and handover deliverables. Applicable requirements should be checked for the actual location and installation with the responsible professionals and authorities.'] },
    ],
  },
];
