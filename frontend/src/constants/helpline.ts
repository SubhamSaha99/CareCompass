export interface HelplineChannel {
  title: string
  number: string
  availability: string
  languages: string
  description: string
}

export const TOURIST_HELPLINE_CHANNELS: HelplineChannel[] = [
  {
    title: '24/7 Tourist Medical Desk',
    number: '+1-800-555-CARE (2273)',
    availability: '24/7 Toll-Free',
    languages: 'English, Hindi, Spanish, French, Japanese',
    description:
      'Immediate guidance to verified English-speaking doctors and transparent fee estimates in your current city.',
  },
  {
    title: 'Domestic Inter-State Travel Support',
    number: '1800-112-4090',
    availability: '24/7 National Helpline',
    languages: 'English + 10 Regional Languages',
    description:
      'Helps out-of-state travelers bridge language barriers and locate trusted walk-in clinics nearby.',
  },
  {
    title: 'Emergency Dispatch Coordination',
    number: '112 / +91-11-4040-9112',
    availability: 'Immediate Response',
    languages: 'Multilingual Triage Coordinators',
    description:
      'Direct ambulance & emergency ER routing with upfront hospital tariff confirmation.',
  },
]
