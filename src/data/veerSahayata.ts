export type VeerPage = 'home' | 'apply' | 'track' | 'admin' | 'detail' | 'guide';

export type VeerCaseStatus =
  | 'Submitted'
  | 'Under review'
  | 'Information required'
  | 'Approved'
  | 'Partially approved'
  | 'Declined'
  | 'Referred'
  | 'Disbursed'
  | 'Closed';

export interface WelfareArea {
  id: string;
  symbol: string;
  title: string;
  description: string;
  subOptions: string[];
  questions: [string, string];
  documents: [string, string, string];
}

export interface VeerDraft {
  name?: string;
  force?: string;
  service?: string;
  beneficiary?: string;
  state?: string;
  sub?: string;
  q1?: string;
  q2?: string;
  cost?: string;
  covered?: string;
  request?: string;
  urgency?: string;
  scheme?: string;
  income?: string;
  context?: string;
  doc0?: boolean;
  doc1?: boolean;
  doc2?: boolean;
  serviceProof?: boolean;
  missing?: boolean;
  mode?: string;
  provider?: string;
  truth?: boolean;
  consent?: boolean;
  terms?: boolean;
}

export interface VeerCaseEvent {
  at: string;
  text: string;
}

export interface VeerCase {
  id: string;
  areaId: string;
  data: VeerDraft;
  status: VeerCaseStatus;
  log: VeerCaseEvent[];
  approved: number;
  payment?: string;
}

export const VEER_STAGES = [
  'Need & beneficiary',
  'Cost & urgency',
  'Documents & support',
  'Review & submit',
] as const;

export const VEER_FORCES = [
  'Indian Army',
  'Indian Navy',
  'Indian Air Force',
  'Assam Rifles',
  'BSF',
  'CISF',
  'CRPF',
  'ITBP',
  'NSG',
  'SSB',
] as const;

export const VEER_SERVICE_STATUSES = [
  'Ex-serviceman / veteran',
  'Transitioning serviceman',
  'Former Agniveer',
  'Serving Agniveer',
  'CAPF veteran',
  'Transitioning CAPF personnel',
  'Eligible family representative',
] as const;

export const VEER_BENEFICIARIES = [
  'Self',
  'Spouse',
  'Child',
  'Parent',
  'Veer Nari / bereaved family',
  'Other eligible dependent',
] as const;

export const VEER_URGENCIES = [
  'Within 24 hours',
  'Within 7 days',
  'Within 30 days',
  'Flexible',
] as const;

export const VEER_SCHEMES = [
  'Not yet explored',
  'Applied, awaiting outcome',
  'Partially covered',
  'Not eligible / declined',
  'No relevant scheme known',
] as const;

export const VEER_INCOMES = [
  'Below ₹15,000',
  '₹15,000 to ₹30,000',
  '₹30,001 to ₹60,000',
  'Above ₹60,000',
  'Prefer to discuss privately',
] as const;

export const VEER_MODES = [
  'Bank transfer',
  'Direct payment to provider',
  'Reimbursement',
  'In-kind assistance',
  'Guidance or referral',
] as const;

export const VEER_STATUSES: VeerCaseStatus[] = [
  'Submitted',
  'Under review',
  'Information required',
  'Approved',
  'Partially approved',
  'Declined',
  'Referred',
  'Disbursed',
  'Closed',
];

export const WELFARE_AREAS: WelfareArea[] = [
  {
    id: 'health',
    symbol: '✚',
    title: 'Healthcare & medical',
    description: 'Treatment, medicines, diagnostic tests and hospital expenses',
    subOptions: [
      'Hospitalisation or surgery',
      'Medicines or diagnostics',
      'Dental or vision care',
      'Medical equipment',
      'Other medical need',
    ],
    questions: [
      'What treatment or medical support is required?',
      'Is the treatment urgent, scheduled, or ongoing?',
    ],
    documents: [
      'Medical estimate or prescription',
      'Hospital bill or discharge summary',
      'Scheme coverage or rejection, if available',
    ],
  },
  {
    id: 'education',
    symbol: '▤',
    title: 'Children’s education',
    description: 'School fees, higher education, books and scholarships',
    subOptions: [
      'School fees',
      'College or professional course',
      'Books or digital learning',
      'Special education',
      'Scholarship support',
    ],
    questions: [
      'Which course or class is the student pursuing?',
      'What is the payment deadline or academic requirement?',
    ],
    documents: [
      'Fee demand or admission letter',
      'Student enrolment proof',
      'Scholarship details, if available',
    ],
  },
  {
    id: 'career',
    symbol: '▣',
    title: 'Career & resettlement',
    description: 'Training, certification, examinations and transition expenses',
    subOptions: [
      'Exam fees',
      'Skill or certification course',
      'Interview travel',
      'Career counselling',
      'Digital learning tools',
    ],
    questions: [
      'Which career or examination are you preparing for?',
      'How will this support help your transition?',
    ],
    documents: [
      'Course or examination notice',
      'Fee estimate',
      'Admission or registration proof',
    ],
  },
  {
    id: 'family',
    symbol: '♥',
    title: 'Spouse & family welfare',
    description: 'Family support, skills, childcare and household hardship',
    subOptions: [
      'Spouse skill training',
      'Childcare support',
      'Essential household needs',
      'Family counselling',
      'Dependent care',
    ],
    questions: [
      'Who requires support and what is their relationship to you?',
      'What specific difficulty is the family facing?',
    ],
    documents: [
      'Relevant expense estimate',
      'Dependent relationship proof, if applicable',
      'Supporting letter, if available',
    ],
  },
  {
    id: 'emergency',
    symbol: '!',
    title: 'Emergency & crisis',
    description: 'Immediate hardship, accident, disaster or urgent essential needs',
    subOptions: [
      'Accident or sudden illness',
      'Natural disaster',
      'Food or essential supplies',
      'Temporary shelter',
      'Unexpected financial hardship',
    ],
    questions: [
      'What happened and when?',
      'What immediate help is needed and by when?',
    ],
    documents: [
      'Incident or expense evidence, if available',
      'Estimate or bill',
      'Proof of other assistance, if applicable',
    ],
  },
  {
    id: 'disability',
    symbol: '♿',
    title: 'Disability & rehabilitation',
    description: 'Mobility aids, therapy, home accessibility and rehabilitation',
    subOptions: [
      'Mobility aid',
      'Physiotherapy or rehabilitation',
      'Prosthesis or assistive device',
      'Home accessibility',
      'Disability skill support',
    ],
    questions: [
      'What functional difficulty needs to be addressed?',
      'Has a professional recommended a device or therapy?',
    ],
    documents: [
      'Medical or disability document',
      'Equipment or therapy estimate',
      'Professional recommendation',
    ],
  },
  {
    id: 'senior',
    symbol: '⌂',
    title: 'Senior veterans & parents',
    description: 'Elder care, home support and essential assistance',
    subOptions: [
      'Home care',
      'Elder medical support',
      'Mobility or accessibility',
      'Essential living expenses',
      'Caregiver support',
    ],
    questions: [
      'Who needs care and what assistance is needed?',
      'What support is currently available at home?',
    ],
    documents: [
      'Care estimate or prescription',
      'Dependent proof, if applicable',
      'Relevant expense record',
    ],
  },
  {
    id: 'bereaved',
    symbol: '✦',
    title: 'Veer Naris & bereaved families',
    description: 'Support after loss, education and transition assistance',
    subOptions: [
      'Immediate family hardship',
      'Children’s education',
      'Entitlement guidance',
      'Livelihood support',
      'Counselling referral',
    ],
    questions: [
      'What support would make the greatest difference to your family?',
      'Are any pension or welfare claims currently pending?',
    ],
    documents: [
      'Service or relationship proof',
      'Relevant expense estimate',
      'Claim status, if available',
    ],
  },
  {
    id: 'livelihood',
    symbol: '↗',
    title: 'Entrepreneurship & livelihood',
    description: 'Tools, vocational support and small enterprise assistance',
    subOptions: [
      'Work tools or equipment',
      'Vocational training',
      'Self-employment setup',
      'Business mentoring',
      'Market linkage',
    ],
    questions: [
      'What work or enterprise do you wish to start or sustain?',
      'What is the expected cost and how will the assistance help?',
    ],
    documents: [
      'Equipment quotation',
      'Simple livelihood plan',
      'Training or registration proof, if applicable',
    ],
  },
  {
    id: 'legal',
    symbol: '§',
    title: 'Legal & entitlement support',
    description: 'Pension, benefits, documentation and legal referral',
    subOptions: [
      'Pension or service benefits',
      'Government entitlement',
      'Documentation assistance',
      'Legal consultation',
      'Grievance referral',
    ],
    questions: [
      'Which entitlement, document or legal issue needs attention?',
      'Have you already approached the relevant authority?',
    ],
    documents: [
      'Relevant claim or correspondence',
      'Service or benefit proof',
      'Expense estimate, if applicable',
    ],
  },
  {
    id: 'other',
    symbol: '＋',
    title: 'Other welfare assistance',
    description: 'Tell us about a need not covered above',
    subOptions: [
      'Housing or accessibility',
      'Essential travel',
      'Counselling or wellbeing',
      'Community support',
      'Other',
    ],
    questions: [
      'Please describe your requirement.',
      'What outcome would you like us to help you achieve?',
    ],
    documents: [
      'Relevant evidence, if available',
      'Estimate or bill, if applicable',
      'Other supporting document',
    ],
  },
];

export const HANDOVER_CARDS = [
  {
    num: '01',
    title: 'Applicant gateway',
    desc: 'Existing VeerNXT login, consent, verified service profile, dependent eligibility, category-driven forms and accessible mobile design.',
  },
  {
    num: '02',
    title: 'Welfare case service',
    desc: 'Create a unique case and store category, needs, cost, coverage, urgency, evidence metadata, consent and status history. Validate on the server.',
  },
  {
    num: '03',
    title: 'AGF case desk',
    desc: 'Role-based review, requests for information, eligibility and needs assessment, staff assignment and documented reasons.',
  },
  {
    num: '04',
    title: 'Approval & finance',
    desc: 'Separate reviewers, approvers and finance makers/checkers. Enforce configured thresholds, budget controls, verified payees, receipts and reconciliation.',
  },
  {
    num: '05',
    title: 'VeerNidhi',
    desc: 'Separately accounted pooled charitable welfare funds. Track sources, commitments, disbursements, balances and restrictions.',
  },
  {
    num: '06',
    title: 'VeerImpact',
    desc: 'Anonymised category-wise outcomes, turnaround times and expenditure; restricted audit trail and grievance resolution.',
  },
] as const;
