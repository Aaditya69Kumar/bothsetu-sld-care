export type ServiceId =
  | 'counselling'
  | 'remedial-education'
  | 'toolkit'
  | 'therapy';

export interface ServiceCatalogItem {
  id: ServiceId;
  name: string;
  tagline: string;
  description: string;
  bgColor: string;
  iconColor: string;
  fullDesc: string;
  benefits: string[];
  whoItHelps: string;
  formatInfo: string;
  ctaLabel: string;
}

export const SERVICES_CATALOG: ServiceCatalogItem[] = [
  {
    id: 'counselling',
    name: 'Counselling',
    tagline: 'EMOTIONAL & FAMILY GUIDANCE',
    description: 'Emotional and educational guidance.',
    bgColor: '#FCE8EE',
    iconColor: '#B85D43',
    fullDesc:
      'Empowering children and families with empathetic psychological support, stress management, and emotional resilience techniques tailored for specific learning differences.',
    benefits: [
      'Overcoming school and exam anxiety',
      'Building self-confidence and neurodivergent pride',
      'Positive behavioral reinforcement strategies',
      'Family and parent guidance sessions',
    ],
    whoItHelps:
      'Children experiencing academic frustration, low confidence, or emotional stress alongside parents seeking supportive home strategies.',
    formatInfo: '1-on-1 Parent & Child Sessions · 45 mins · Online or In-Person',
    ctaLabel: 'Request Counselling Consultation',
  },
  {
    id: 'remedial-education',
    name: 'Remedial Education',
    tagline: 'PERSONALISED ACADEMIC SUPPORT',
    description: 'Specialised learning support for reading, writing and math.',
    bgColor: '#E0F2FE',
    iconColor: '#2B7A9B',
    fullDesc:
      'Targeted multi-sensory instruction delivered by certified special educators to accelerate phonics, spelling, writing fluency, and foundational numeracy skills.',
    benefits: [
      'Structured Orton-Gillingham reading methodology',
      'Custom pace tailored to child learning styles',
      'Frequent progress evaluations and milestone reports',
      'Collaboration with mainstream school educators',
    ],
    whoItHelps:
      'Students showing signs of Dyslexia, Dysgraphia, or Dyscalculia who benefit from explicit, step-by-step multisensory teaching.',
    formatInfo: 'Structured 2–3x Weekly Plans · Individualized IEP Roadmap',
    ctaLabel: 'Request Remedial Assessment',
  },
  {
    id: 'toolkit',
    name: 'Toolkit',
    tagline: 'HOME & CLASSROOM RESOURCES',
    description: 'Worksheets, reading cards and home practice resources.',
    bgColor: '#FEF3C7',
    iconColor: '#9B7A2B',
    fullDesc:
      'A rich library of evidence-based printable worksheets, visual cards, tactile tracing guides, and daily routine builders for structured practice at home and school.',
    benefits: [
      'Over 200+ printable dyslexia phonics flashcards',
      'Letter tracing and spatial handwriting mats',
      'Visual number line and ten-frame printouts',
      'Weekly parent-child home activity roadmap',
    ],
    whoItHelps:
      'Parents and classroom teachers looking for structured, child-friendly daily practice sheets and visual aids.',
    formatInfo: 'Guided Printable Pack & Home Routine Kit · Age-Matched Levels',
    ctaLabel: 'Request Toolkit Consultation',
  },
  {
    id: 'therapy',
    name: 'Therapy',
    tagline: 'THERAPEUTIC INTERVENTION',
    description:
      'Explore appropriate therapeutic support (e.g., OT, structured intervention).',
    bgColor: '#DCFCE7',
    iconColor: '#2D5A43',
    fullDesc:
      'Comprehensive Occupational Therapy (OT), Speech & Language Therapy, and sensory integration programs to nurture holistic physical and cognitive development.',
    benefits: [
      'Fine motor and handwriting grasp remediation',
      'Sensory processing and calming routines',
      'Speech articulation and expressive language therapy',
      'Executive functioning and task planning coaching',
    ],
    whoItHelps:
      'Children needing fine-motor coordination, pencil grip support, speech clarity, sensory regulation, or executive-function coaching.',
    formatInfo: 'Specialist Clinical Therapy · Goal-Tracked Progress Reviews',
    ctaLabel: 'Request Therapy Consultation',
  },
];

export function getServiceById(id?: string | null): ServiceCatalogItem {
  return SERVICES_CATALOG.find((s) => s.id === id) || SERVICES_CATALOG[0];
}
