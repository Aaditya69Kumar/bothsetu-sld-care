import type { NavTab, ScreenType } from '../store/useStore';

export interface OnboardingStepConfig {
  id: string;
  screen: ScreenType;
  navTab: NavTab;
  badge: string;
  title: string;
  teacherTitle?: string;
  description: string;
  teacherDescription?: string;
}

export const ONBOARDING_STEPS: OnboardingStepConfig[] = [
  {
    id: 'home',
    screen: 'home',
    navTab: 'home',
    badge: 'Welcome Tour',
    title: 'Welcome to Your Home Hub',
    description:
      'Explore expert-curated videos on Dyslexia, Dysgraphia, and Dyscalculia. Tap Next above to tour the rest of the app.',
  },
  {
    id: 'children',
    screen: 'children',
    navTab: 'children',
    badge: 'Step: Profiles',
    title: 'Add & Manage Child Profiles',
    teacherTitle: 'Add & Manage Student Profiles',
    description:
      'Create a profile with "+ Add child". Here is a sample preview—tap "View profile" or Next to see what you can do inside.',
    teacherDescription:
      'Create a profile with "+ Add student". Here is a sample preview—tap "View profile" or Next to see what you can do inside.',
  },
  {
    id: 'child-detail',
    screen: 'child-detail',
    navTab: 'children',
    badge: 'Step: Child Hub',
    title: 'All Options After Selecting a Child',
    teacherTitle: 'All Options After Selecting a Student',
    description:
      'Inside a profile you can launch Screening Tests, play adaptive Exercise & Games, or explore Specialist Support Services.',
  },
  {
    id: 'choose-test',
    screen: 'choose-test',
    navTab: 'children',
    badge: 'Step: Screenings',
    title: 'Interactive Screening Tests',
    description:
      'Take an All-in-One assessment or focus on Dyslexia, Dysgraphia, or Dyscalculia to identify learning strengths and support areas.',
  },
  {
    id: 'screening-report',
    screen: 'screening-report',
    navTab: 'children',
    badge: 'Step: Reports',
    title: 'Detailed Reports & Progress Chart',
    description:
      'After testing, review domain risk levels, track progress trends over time, and download or print shareable reports.',
  },
  {
    id: 'exercise-games',
    screen: 'exercise-games',
    navTab: 'children',
    badge: 'Ready to Start',
    title: 'Adaptive Games & Quick Navigation',
    description:
      'Build reading, writing, and math skills with gamified exercises, and switch sections anytime using the bottom bar.',
  },
];

export const TOTAL_ONBOARDING_STEPS = ONBOARDING_STEPS.length;
