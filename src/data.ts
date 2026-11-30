/** Sample data for the prototype (Amber's meds, visits and list). */

export const nextVisit = {
  provider: 'Dr. Patel',
  role: 'primary care',
  date: 'Fri, Dec 4',
  time: '10:30 AM',
  items: 5,
};

export type Med = {
  id: string;
  name: string;
  dose: string;
  say: string;
  schedule: string;
  times: string;
  supply: string;
  pill: { colors: [string, string]; shape: 'capsule' | 'tablet' };
  hasDetail?: boolean;
};

export const meds: Med[] = [
  {
    id: 'sertraline',
    name: 'Sertraline',
    dose: '50 mg',
    say: 'SER-truh-leen',
    schedule: 'Once daily · 7:00 AM · anxiety',
    times: '7:00 AM',
    supply: 'Refill ready Fri, Dec 4',
    pill: { colors: ['#9CB7DA', '#FFFFFF'], shape: 'capsule' },
    hasDetail: true,
  },
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    dose: '10 mg',
    say: 'lyse-IN-oh-pril',
    schedule: 'Once daily · 7:00 AM · blood pressure',
    times: '7:00 AM',
    supply: '14 days left',
    pill: { colors: ['#F0C9B5', '#F0C9B5'], shape: 'tablet' },
  },
  {
    id: 'metformin',
    name: 'Metformin',
    dose: '500 mg',
    say: 'met-FOR-min',
    schedule: 'Twice daily · 8:30 AM, 6:00 PM · blood sugar',
    times: '8:30 AM, 6:00 PM',
    supply: '21 days left',
    pill: { colors: ['#FFFFFF', '#FFFFFF'], shape: 'tablet' },
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    dose: '20 mg',
    say: 'uh-TOR-vuh-stat-in',
    schedule: 'Once daily · bedtime · cholesterol',
    times: '10:00 PM',
    supply: '9 days left',
    pill: { colors: ['#FFFFFF', '#E9EEF3'], shape: 'tablet' },
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D',
    dose: '1,000 IU',
    say: 'VY-tuh-min DEE',
    schedule: 'Once daily · lunch · supplement',
    times: '12:00 PM',
    supply: 'Over the counter',
    pill: { colors: ['#F3D98A', '#F3D98A'], shape: 'capsule' },
  },
];

export const refills = [
  { med: 'Sertraline 50 mg', date: 'Fri, Dec 4', ready: 'Ready Fri' },
  { med: 'Atorvastatin 20 mg', date: 'Sat, Dec 12' },
  { med: 'Lisinopril 10 mg', date: 'Thu, Dec 17' },
  { med: 'Metformin 500 mg', date: 'Thu, Dec 24' },
];

export type Concern = {
  text: string;
  tags: string[];
  meta: string;
  isNew?: boolean;
  /** Shorter wording used in appointment mode. */
  short: string;
};

export const concerns: Concern[] = [
  {
    text: 'Dizzy in the mornings since starting sertraline. Not sure it’s working, and I almost took an extra dose at lunch.',
    short: 'Dizzy in the mornings since starting sertraline. Almost took an extra dose.',
    tags: ['Side effect', 'Doubt'],
    meta: 'Today · Sertraline',
    isNew: true,
  },
  {
    text: 'Sleeping better since starting sertraline. Noticed this week.',
    short: 'Sleeping better since starting sertraline. Noticed this week.',
    tags: ['Improving'],
    meta: 'Today · from check-in',
  },
  {
    text: 'Why do I still feel tired on lisinopril?',
    short: 'Why do I still feel tired on lisinopril?',
    tags: ['Side effect'],
    meta: 'Nov 28 · Saved from MyMeds',
  },
  {
    text: 'My sertraline refill is always “too early.” Can my refills line up on one day?',
    short: 'Can my refills line up on one day?',
    tags: ['Timing'],
    meta: 'Nov 25 · Sertraline',
  },
  {
    text: 'Is there a lower-cost option for atorvastatin?',
    short: 'Is there a lower-cost option for atorvastatin?',
    tags: ['Cost'],
    meta: 'Nov 20 · Atorvastatin',
  },
];

export const medNames = ['Sertraline', 'Lisinopril', 'Metformin', 'Atorvastatin'] as const;

export const doseTimes = [
  '7:00 AM · Wake up',
  '8:30 AM · Breakfast',
  '12:00 PM · Lunch',
  '6:00 PM · Dinner',
  '10:00 PM · Bedtime',
] as const;
