import type {
  ArtisanProduct,
  GovernanceItem,
  LeaderProfile,
  LeadershipCategory,
  ObjectiveItem,
  ProductCategory,
} from '../types';

export const FOUNDATION_INFO = {
  name: 'ANTOGATTVA FOUNDATION',
  displayName: 'Antogattva Foundation',
  shortName: 'ANTOGATTVA FOUNDATION',
  logoUrl: '/assets/aistudio/agf_logo.png',
  tagline: 'Reaching the last mile, for good and for all',
  heroSubtitle:
    'Guided by the ideal Sarve Bhavantu Sukhinah, "may all be happy", we are committed to creating meaningful and lasting change in underserved, remote and vulnerable communities across India.',
  impactStat: '2,40,000+',
  impactStatLabel: 'Lives Impacted Across India',
  impactSummary:
    'Across 14 states and 380+ villages, our community-led programmes unite nutrition, education, sustainable livelihoods, ecological stewardship, and veteran welfare into one enduring circle of self-reliance.',
  whatsappNumber: '917889530025',
  email: 'contact@antogattvafoundation.org',
  phone: '7889530025',
  addressLines: [
    '225, 3rd C Cross, 2nd Stage, 3rd Phase',
    'Basaveshwaranagar',
    'Bengaluru – 560079',
    'Karnataka',
  ],
  address:
    '225, 3rd C Cross, 2nd Stage, 3rd Phase, Basaveshwaranagar, Bengaluru – 560079, Karnataka',
  reg12A: 'ABACA3913A26BL01 (12A/12B)',
  reg80G: 'ABACA3913A26BL02 (80G)',
  regValidity: 'Through March 2031',
  csrReg: 'CSR00071322',
  darpanId: 'KA/2024/0405969',
};

export const SITE_IMAGES = {
  hero: '/assets/images/agf-photos/image152.png',
  mission: '/assets/images/agf-photos/image184.jpg',
  ethos: '/assets/images/agf-photos/4.png',
  newsletter: '/assets/images/agf-photos/2.png',
  leadershipDiya: '/assets/images/leadership_diya.jpg',
  field: {
    hillsideMarch: '/assets/images/agf-photos/image152.png',
    rakhiArmedForces: '/assets/images/agf-photos/image184.jpg',
    mountainSolar: '/assets/images/agf-photos/4.png',
    projectDeepak: '/assets/images/agf-photos/image209.jpg',
    tricolourScholars: '/assets/images/agf-photos/image154.png',
    harGharTiranga: '/assets/images/agf-photos/image109.jpg',
    riverMentorship: '/assets/images/agf-photos/image037.jpg',
    armyCommunity: '/assets/images/agf-photos/image123.jpg',
    diwaliScholars: '/assets/images/agf-photos/image068.jpg',
    solarVillage: '/assets/images/agf-photos/2.png',
    rooftopSolar: '/assets/images/agf-photos/1.png',
    youthSession: '/assets/images/agf-photos/image049.jpg',
  },
  leaders: {
    founderMale: '/assets/images/leader_founder_male_1795766263457.jpg',
    trusteeFemale: '/assets/images/leader_trustee_female_1795766263580.jpg',
    veteranMentor: '/assets/images/leader_veteran_mentor_1795766264918.jpg',
    programLead: '/assets/images/leader_program_lead_1795766266132.jpg',
  },
  products: {
    khadiScarf: '/assets/images/product_khadi_scarf_1795766266578.jpg',
    indigoStole: '/assets/images/product_indigo_stole_1795766267797.jpg',
    forestHoney: '/assets/images/product_forest_honey_1795766268364.jpg',
    organicMillet: '/assets/images/product_organic_millet_1795766269544.jpg',
    ayurvedicInfusion: '/assets/images/product_ayurvedic_infusion_1795766270796.jpg',
    wellnessOil: '/assets/images/product_wellness_oil_1795766271974.jpg',
    terracottaLamp: '/assets/images/product_terracotta_lamp_1795766287966.jpg',
    dokraBrass: '/assets/images/product_dokra_brass_1795766273912.jpg',
  },
};

export const NAV_LINKS: { label: string; route: '/' | '/donate' | '/shop'; sectionId?: string }[] = [
  { label: 'About', route: '/', sectionId: 'about' },
  { label: 'Objectives', route: '/', sectionId: 'objectives' },
  { label: 'Our story', route: '/', sectionId: 'story' },
  { label: 'Gallery', route: '/', sectionId: 'gallery' },
  { label: 'Store', route: '/shop' },
  { label: 'Leadership', route: '/', sectionId: 'leadership' },
  { label: 'Donate', route: '/donate' },
  { label: 'Contact', route: '/', sectionId: 'contact' },
];

export const ABOUT_PARAGRAPHS = [
  'Antogattva Foundation (AGF) is a grassroots Indian not-for-profit organisation working for the people development has not yet reached. Working on health, livelihoods, education, clean energy, heritage, and the welfare of our veterans.',
  'Our initiatives are designed not as short-term interventions, but as pathways towards opportunity, resilience and self-reliance and our approach is simple: go where the need is greatest, partner with those who can open the door, and deliver in a way communities can see and verify. AGF works closely with communities, the Armed Forces, government institutions, corporate CSR partners and grassroots organisations to reach people and places that are often difficult to serve. From enabling quality education and employment-oriented skilling to bringing clean energy and livelihood opportunities to remote border villages, we translate intent into measurable action on the ground.',
  'We work across various areas of change and every project is measured, reported and open to scrutiny, because trust is the only currency a foundation really holds. At the heart of our work is a simple conviction: every individual deserves the opportunity to live with dignity, security and hope. By combining compassionate purpose with disciplined execution, AGF seeks to build stronger communities and ensure that progress reaches those who need it most.',
];

export const CORE_OBJECTIVES: ObjectiveItem[] = [
  {
    id: 'health-hunger',
    number: 1,
    title: 'Health & Hunger',
    description:
      'Eradicating hunger, poverty and malnutrition through preventive healthcare, sanitation, and community health infrastructure.',
    impactHighlight:
      '48,500+ nutritious meals served monthly and 32 rural primary health outreach camps.',
    iconName: 'HeartPulse',
    accentColor: '#8A3F14',
    row: 'top',
  },
  {
    id: 'education-livelihood',
    number: 2,
    title: 'Education & Livelihood',
    description:
      'Promoting education, vocational skilling, and livelihood enhancement — especially for children, women, the elderly, and the differently abled.',
    impactHighlight:
      '19,200+ students enrolled in bridge classrooms and 6,400+ adults certified in vocational trades.',
    iconName: 'BookOpen',
    accentColor: '#2F5E43',
    row: 'top',
  },
  {
    id: 'equality-care',
    number: 3,
    title: 'Equality & Care',
    description:
      'Empowering women, supporting orphans and senior citizens, and reducing inequalities faced by socially and economically marginalised communities.',
    impactHighlight:
      '140+ women-led self-help collectives and 18 community eldercare & child protection homes supported.',
    iconName: 'Scale',
    accentColor: '#8A3F14',
    row: 'top',
  },
  {
    id: 'environment-sustainability',
    number: 4,
    title: 'Environment & Sustainability',
    description:
      'Advancing renewable energy, ecological balance, agroforestry, and the conservation of natural resources, soil, air, and water.',
    impactHighlight:
      '1,15,000+ native saplings planted and 64 village watersheds rejuvenated with solar micro-grids.',
    iconName: 'Leaf',
    accentColor: '#2F5E43',
    row: 'top',
  },
  {
    id: 'heritage-culture',
    number: 5,
    title: 'Heritage & Culture',
    description:
      'Preserving India’s national heritage, traditional arts, handicrafts, historical sites, and promoting access to knowledge through public libraries.',
    impactHighlight:
      '24 rural reading libraries opened and 850+ master craftspeople connected to fair-trade markets.',
    iconName: 'Landmark',
    accentColor: '#6B2E0D',
    row: 'top',
  },
  {
    id: 'veterans-families',
    number: 6,
    title: 'Veterans & their Families',
    description:
      'Serving the welfare of Armed Forces veterans, CAPF and CPMF veterans, war widows, and their dependents through healthcare, education, livelihoods, and VeerSahayata.',
    impactHighlight:
      '1,650+ Veer Nari households and ex-servicemen families assisted with education grants, rehabilitation, and transition careers.',
    iconName: 'ShieldCheck',
    accentColor: '#8A3F14',
    row: 'top',
  },
  {
    id: 'sports',
    number: 7,
    title: 'Sports',
    description:
      'Nurturing rural, national, Olympic, and Paralympic sports talent across India.',
    impactHighlight:
      '420+ grassroots athletes supported with coaching, nutrition, and adaptive Paralympic equipment.',
    iconName: 'Trophy',
    accentColor: '#8A3F14',
    row: 'bottom',
  },
  {
    id: 'employment-generation',
    number: 8,
    title: 'Employment Generation',
    description:
      'Creating meaningful employment opportunities for the underserved — women, widows, the elderly, and veterans.',
    impactHighlight:
      '3,800+ dignified micro-enterprise livelihoods generated across textiles, food processing, and services.',
    iconName: 'Briefcase',
    accentColor: '#2F5E43',
    row: 'bottom',
  },
  {
    id: 'rural-community',
    number: 9,
    title: 'Rural & Community Development',
    description:
      'Driving rural development, slum area improvement, and the advancement of Sustainable Development Goals (SDGs).',
    impactHighlight:
      '380+ gram panchayats and urban settlements partnered on clean water, sanitation, and civic infrastructure.',
    iconName: 'Sprout',
    accentColor: '#2F5E43',
    row: 'bottom',
  },
  {
    id: 'traditional-medicine',
    number: 10,
    title: 'Traditional Medicine & Wellness',
    description:
      'Promoting Ayurveda, Yoga, and India’s traditional systems of medicine, strengthening awareness and deepening cultural connection to indigenous health practices.',
    impactHighlight:
      '52 community Yoga & Ayurveda wellness centres serving preventive holistic care in underserved districts.',
    iconName: 'Flower2',
    accentColor: '#2F5E43',
    row: 'bottom',
  },
  {
    id: 'human-rights-security',
    number: 11,
    title: 'Human Rights & Security',
    description:
      'Advancing human development, protecting human rights, and ensuring dignity and security for all.',
    impactHighlight:
      '9,400+ citizens assisted through legal literacy clinics, identity documentation drives, and safety networks.',
    iconName: 'HandHeart',
    accentColor: '#8A3F14',
    row: 'bottom',
  },
];

export const ETHOS_VALUES = [
  {
    title: 'Dignity first',
    desc: 'We treat every artisan, student, elder, and veteran as an equal partner—never as a passive recipient.',
  },
  {
    title: 'Grassroots partnership',
    desc: 'Village committees, self-help groups, and local teachers co-design and lead local operations.',
  },
  {
    title: 'Radical transparency',
    desc: 'Open audited financials, 80G accountability, and direct traceability from contribution to field outcome.',
  },
  {
    title: 'Inclusive growth',
    desc: 'Prioritising women, widows, differently abled citizens, senior citizens, and marginalised communities.',
  },
];

export const STORY_CONTENT = {
  heading: 'Our Story',
  subheading: 'A Young Institution but a Seasoned Mission with a Commitment to Serve.',
  paragraphs: [
    'Antogattva Foundation was formally established in March 2024, but the purpose behind it had been taking shape for years. It grew from the collective experience of individuals who had served, led and worked closely with communities across India, particularly in remote, underserved and strategically sensitive regions. Through their engagement with the Armed Forces, educational institutions, young people and vulnerable communities, they repeatedly encountered the same reality: talent and aspiration exist everywhere, but opportunity does not.',
    'AGF was created to bridge this distance between potential and opportunity. From the outset, the Foundation chose to work where meaningful intervention was needed most. Its early initiatives have supported education, digital literacy, employability and youth development in border and remote regions, working alongside trusted institutions such as the Indian Army. These programmes have demonstrated AGF’s ability to understand complex ground realities, build credible partnerships and translate social intent into structured, measurable action. The Foundation’s projects in Akhnoor and Northeast India reflect this emphasis on disciplined implementation, community engagement and long-term human development.',
    'Today, AGF is evolving into a multidimensional social-impact organisation working across education, healthcare, livelihoods, renewable energy, rural development, veterans’ welfare, sports, traditional wellness, heritage and human dignity. While its areas of intervention are diverse, they are united by one conviction: lasting change occurs when people are equipped not merely to receive assistance, but to build stronger and more self-reliant futures.',
    'Our journey may be recent, but our foundations are not. They are rooted in service, strengthened by experience and guided by the values of integrity, inclusion, accountability and nation-building.',
  ],
  reports: [
    { label: 'Annual Project Report, Akhnoor (PDF)', region: 'Akhnoor' },
    { label: 'Annual Project Report, NE (PDF)', region: 'Northeast India' },
  ],
  timelineHeading: 'This is only the beginning.',
  timeline: [
    {
      date: 'Oct 2023',
      text: 'Project Spears, an educational upliftment for underserved kids from border areas',
    },
    {
      date: 'Mar 2024',
      text: 'AGF incorporated as a Section 8 not-for-profit company',
    },
    {
      date: 'Apr 2024',
      text: '12A and 80G approvals granted; registered for CSR',
    },
    {
      date: 'May 2024',
      text: 'Project Swarnim, a soft skilling initiative for underprivileged kids from far flung areas',
    },
    {
      date: 'Oct 2024',
      text: 'NGO DARPAN registration',
    },
    {
      date: 'Aug 2026',
      text: 'Project Bright Horizon: a solar home lighting initiative for border villages along the IMB',
    },
    {
      date: 'Dec 2026',
      text: 'Border Prosperity Initiative: Sentinel Harvest and Border Health Mission',
    },
  ],
};

export const LEADERSHIP_CONTENT = {
  heading: 'The People Behind the Work',
  subtitle: 'Quiet hands. Lasting work.',
  paragraphs: [
    'You will not find a gallery of faces here, and that is deliberate.',
    'Antogattva Foundation was founded on a conviction we hold to this day: those who do good should not need to be known for it. What matters is the lamp that is lit in a village, the student who clears an examination, the farmer who finally sells at a fair price.',
    'Behind that work is a small, committed team of founders, directors, advisors and field workers. They bring discipline, patience and years of working with remote communities. They would rather you remember the village than the volunteer.',
  ],
  sanskritQuote: '“कर्मण्येवाधिकारस्ते मा फलेषु कदाचन”',
  quoteTranslation: 'You have a right to your actions, never to the fruit of them.',
  closingLine: 'The purpose of leadership is not to be seen, but to enable others to shine.',
};

export const LEADERSHIP_CATEGORIES: LeadershipCategory[] = ['Founders', 'Trustees', 'Mentors', 'Team'];

export const LEADERS: LeaderProfile[] = [];

export const GOVERNANCE_ITEMS: GovernanceItem[] = [
  {
    id: 'transparency',
    title: 'Transparency & 80G/12A',
    badge: '12A / 80G Approved',
    summary:
      'Every rupee is audited independently and eligible for 50% tax deduction under Section 80G of the Income Tax Act, 1961.',
    modalSubtitle: 'Statutory Tax Exemption & Financial Accountability',
    details: [
      'Antogattva Foundation is a registered Section 8 not-for-profit company holding valid 12A/12B and 80G approvals from the Income Tax Department of India, valid through March 2031.',
      'Every project is measured, reported, and open to scrutiny so donors and institutional partners can trace their contribution to verified field outcomes.',
      'All donors receive official digital 80G tax receipts along with Form 10BE statements filed annually.',
    ],
    keyFacts: [
      { label: 'Charitable Registration (12A/12B)', value: 'ABACA3913A26BL01' },
      { label: 'Tax-Deductible Approval (80G)', value: 'ABACA3913A26BL02' },
      { label: 'Validity', value: 'Through March 2031' },
      { label: 'Registered Entity', value: 'Section 8 Non-Profit Organisation' },
    ],
  },
  {
    id: 'partners-csr',
    title: 'Partners & CSR',
    badge: 'CSR-1 Registered',
    summary:
      'CSR-1 registered implementing partner collaborating with the Indian Armed Forces, corporates, and grassroots institutions.',
    modalSubtitle: 'Corporate Social Responsibility & Institutional Alliances',
    details: [
      'Registered on the Ministry of Corporate Affairs (MCA) portal with CSR-1 approval (CSR00071322) to execute Schedule VII CSR mandates across our 11 focus objectives.',
      'We partner closely with the Indian Army, border communities, government institutions, and corporate CSR partners across Akhnoor, Northeast India, and remote districts.',
      'Dedicated utilisation certificates, ground progress reports, and impact evaluations are furnished to every institutional partner.',
    ],
    keyFacts: [
      { label: 'MCA CSR-1 ID', value: FOUNDATION_INFO.csrReg },
      { label: 'NGO Darpan ID', value: FOUNDATION_INFO.darpanId },
      { label: 'Key Focus Regions', value: 'Akhnoor, Northeast & Border Villages' },
      { label: 'Schedule VII Alignment', value: '100% Compliant Across 11 Pillars' },
    ],
  },
  {
    id: 'news-media',
    title: 'Annual Project Reports & Field Dispatches',
    badge: 'Field Reports',
    summary:
      'Stories and verified project reports from Akhnoor, Northeast India, border villages, and youth skilling initiatives.',
    modalSubtitle: 'Field Programmes & Project Reports',
    details: [
      'Project Spears (Oct 2023): Educational upliftment for underserved children from border areas.',
      'Project Swarnim (May 2024): Soft skilling and employability initiative for underprivileged youth from far-flung areas.',
      'Project Bright Horizon (Aug 2026) & Border Prosperity Initiative (Dec 2026): Solar home lighting along the IMB, Sentinel Harvest, and Border Health Mission.',
    ],
    keyFacts: [
      { label: 'Akhnoor Report', value: 'Annual Project Report, Akhnoor (PDF)' },
      { label: 'Northeast Report', value: 'Annual Project Report, NE (PDF)' },
      { label: 'Incorporated', value: 'March 2024 (Section 8)' },
      { label: 'Contact', value: FOUNDATION_INFO.phone },
    ],
  },
  {
    id: 'compliance-reports',
    title: 'Compliance & Reports',
    badge: 'NGO Darpan Verified',
    summary:
      'Access our Section 8 incorporation, 12A/12B, 80G, CSR-1, and NGO Darpan registrations and governance charters.',
    modalSubtitle: 'Open Governance & Statutory Disclosures',
    details: [
      'Registered on NITI Aayog’s NGO Darpan portal (KA/2024/0405969) with complete statutory disclosures and safeguarding governance.',
      'Headquartered in Basaveshwaranagar, Bengaluru, Karnataka, operating programmes across border, remote, and underserved communities in India.',
      'Board governance oversees procurement ethics, independent verification, and community accountability.',
    ],
    keyFacts: [
      { label: 'NGO Darpan ID', value: FOUNDATION_INFO.darpanId },
      { label: '12A / 12B Reg', value: 'ABACA3913A26BL01' },
      { label: '80G Approval', value: 'ABACA3913A26BL02 (Through Mar 2031)' },
      { label: 'CSR-1 ID', value: FOUNDATION_INFO.csrReg },
    ],
  },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'All',
  'Handicrafts & Heritage',
  'Ayurveda & Wellness',
  'Organic & Agro-Products',
  'Textiles & Apparel',
];

export const ARTISAN_PRODUCTS: ArtisanProduct[] = [
  {
    id: 'khadi-scarf',
    name: 'Handwoven Organic Khadi Scarf',
    category: 'Textiles & Apparel',
    price: 850,
    unit: '100% Handspun Cotton · 200 × 65 cm',
    makerNote: 'Woven by women artisans in Kutch & Wardha collectives',
    description:
      'Breathable unbleached organic khadi scarf finished with earthy terracotta handwoven borders. Every purchase sustains 3 days of fair artisan wages.',
    image: SITE_IMAGES.products.khadiScarf,
    inStock: true,
  },
  {
    id: 'forest-honey',
    name: 'Pure Wild Forest Honey',
    category: 'Organic & Agro-Products',
    price: 540,
    unit: '250g Glass Jar · Raw & Unfiltered',
    makerNote: 'Ethically harvested by tribal apiary cooperatives in Uttarakhand',
    description:
      'Multi-floral raw forest honey collected sustainably without harming hives, preserving natural enzymes and supporting forest-fringe families.',
    image: SITE_IMAGES.products.forestHoney,
    inStock: true,
  },
  {
    id: 'ayurvedic-infusion',
    name: 'Ayurvedic Tulsi & Ashwagandha Infusion',
    category: 'Ayurveda & Wellness',
    price: 420,
    unit: '100g Artisanal Tin · 45 Cups',
    makerNote: 'Grown & blended by rural women farmers in Bundelkhand',
    description:
      'Caffeine-free traditional Indian herbal blend combining shade-dried Rama & Krishna Tulsi with organic Ashwagandha root for daily balance.',
    image: SITE_IMAGES.products.ayurvedicInfusion,
    inStock: true,
  },
  {
    id: 'terracotta-lamp',
    name: 'Terracotta Heritage Carved Lamp',
    category: 'Handicrafts & Heritage',
    price: 480,
    unit: 'Hand-carved Natural Clay · Single Piece',
    makerNote: 'Handcrafted by fourth-generation potters in Azamgarh',
    description:
      'Traditional unglazed earthenware oil diya featuring delicate hand-etched floral motifs, kiln-fired using sustainable rural pottery techniques.',
    image: SITE_IMAGES.products.terracottaLamp,
    inStock: true,
  },
  {
    id: 'organic-millet-pack',
    name: 'Heirloom Organic Millet Trio Pack',
    category: 'Organic & Agro-Products',
    price: 620,
    unit: '750g Pack (Ragi, Bajra & Foxtail Millet)',
    makerNote: 'Cultivated by rain-fed smallholder farmers in Vidarbha',
    description:
      'Three nutrient-rich, pesticide-free Indian heritage grains packed in reusable unbleached cotton pouches to champion climate-resilient farming.',
    image: SITE_IMAGES.products.organicMillet,
    inStock: true,
  },
  {
    id: 'indigo-cotton-stole',
    name: 'Natural Indigo Block-Printed Stole',
    category: 'Textiles & Apparel',
    price: 1150,
    unit: 'Handloom Cotton · Natural Indigo Dye',
    makerNote: 'Printed by women’s livelihood self-help groups in Bagru',
    description:
      'Soft handloom cotton stole hand-stamped with carved teakwood blocks and vat-dyed in botanical indigo, celebrating centuries-old textile heritage.',
    image: SITE_IMAGES.products.indigoStole,
    inStock: true,
  },
  {
    id: 'brahmi-vetiver-oil',
    name: 'Cold-Pressed Brahmi & Vetiver Wellness Oil',
    category: 'Ayurveda & Wellness',
    price: 590,
    unit: '50ml Amber Apothecary Bottle',
    makerNote: 'Prepared by veteran family herbal enterprises in Himachal',
    description:
      'Slow-infused classical Ayurvedic botanical oil steeped with wild Brahmi leaf and cooling Khus (vetiver) roots for calm and restorative care.',
    image: SITE_IMAGES.products.wellnessOil,
    inStock: true,
  },
  {
    id: 'dokra-brass-craft',
    name: 'Bastar Dokra Brass Bell & Folk Figurine',
    category: 'Handicrafts & Heritage',
    price: 1450,
    unit: 'Lost-Wax Cast Brass · 2-Piece Heritage Set',
    makerNote: 'Cast by tribal Dokra master craftspeople in Chhattisgarh',
    description:
      'One-of-a-kind antique-finish brass bell and folk sculpture crafted via India’s 4,000-year-old lost-wax casting tradition, preserving living tribal heritage.',
    image: SITE_IMAGES.products.dokraBrass,
    inStock: true,
  },
];

export const LEGAL_POLICIES: Record<
  '80g' | 'privacy' | 'refund',
  {
    title: string;
    subtitle: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  }
> = {
  '80g': {
    title: '80G & 12A/12B Tax Exemption Policy',
    subtitle: 'Income Tax Act, 1961 Compliance',
    paragraphs: [
      `All voluntary contributions made to ${FOUNDATION_INFO.displayName} by Indian residents are eligible for a 50% income tax deduction under Section 80G of the Income Tax Act, 1961 (valid through March 2031).`,
      'Upon completion of a donation, an official digital receipt quoting our 80G Unique Registration Number and your PAN (where provided) is issued for filing Form 10BE tax claims.',
    ],
    facts: [
      { label: 'Charitable Reg (12A/12B)', value: 'ABACA3913A26BL01' },
      { label: '80G Approval', value: 'ABACA3913A26BL02' },
      { label: 'Validity', value: 'Through March 2031' },
      { label: 'MCA CSR-1', value: FOUNDATION_INFO.csrReg },
    ],
  },
  privacy: {
    title: 'Donor & Supporter Privacy Policy',
    subtitle: 'Data Stewardship & Confidentiality',
    paragraphs: [
      `${FOUNDATION_INFO.displayName} collects donor, VeerSahayata applicant, and supporter information solely to issue statutory 80G receipts, assess welfare requests confidentially, and share requested impact updates.`,
      'We never sell, rent, or trade donor or veteran contact records or PAN details with third-party marketers. All records are stored strictly for statutory audit compliance.',
    ],
    facts: [
      { label: 'Contact', value: FOUNDATION_INFO.email },
      { label: 'Data Retention', value: 'Statutory Audit Window' },
    ],
  },
  refund: {
    title: 'Donation Refund & Cancellation Policy',
    subtitle: 'Transparent Financial Governance',
    paragraphs: [
      'Contributions to grassroots programmes are committed rapidly to field partners; however, if an erroneous or duplicate transaction occurs, donors may write to us within 7 working days of the transaction date.',
      'Verified duplicate or erroneous donations are refunded within 10 business days to the original payment method upon review.',
    ],
    facts: [
      { label: 'Support Desk', value: FOUNDATION_INFO.email },
      { label: 'Phone', value: FOUNDATION_INFO.phone },
    ],
  },
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
