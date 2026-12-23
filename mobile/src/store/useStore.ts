import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../lib/api';
import {
  clearAuthSession,
  loadAuthToken,
  loadCachedAuthUser,
  saveAuthSession,
} from '../lib/secureToken';
import { ONBOARDING_STEPS, TOTAL_ONBOARDING_STEPS } from '../lib/onboarding';
import {
  AREA_METADATA,
  SCREENING_KIT_INTRO,
  ScreeningArea,
  formatSummaryLine,
  getAreasForTestType,
  getQuestionsForTestType,
  getResultLevel,
} from '../lib/screeningKit';

export interface Child {
  id: string;
  full_name: string;
  dob: string;
  class_grade: string;
  gender?: 'Boy' | 'Girl' | 'Other' | string;
  school_name?: string;
  preferred_language?: string;
  about?: string;
  avatar_url?: string;
  age: number;
}

export interface ProgressPoint {
  date: string;
  test_type?: string;
  dyslexia?: number | null;
  dysgraphia?: number | null;
  dyscalculia?: number | null;
}

export interface ScreeningAreaResult {
  area: ScreeningArea;
  title: string;
  card_label: string;
  short_title: string;
  score: number;
  max_score: number;
  level: 'Few signs' | 'Some signs' | 'Many signs';
  next_step: string;
  short_next_step: string;
}

export interface ScreeningDetails {
  child_name: string;
  age: number | string;
  class_grade: string;
  language_of_instruction: string;
  date: string;
  respondent_name: string;
  respondent_role: string;
  known_duration: string;
}

export interface SignNoticed {
  id: string;
  number: number;
  area: ScreeningArea;
  area_title: string;
  question: string;
}

export interface ScreeningReport {
  id: string;
  child_id: string;
  child_name: string;
  test_type: string;
  test_date: string;
  test_time?: string;
  created_at?: string;
  assessed_areas?: ScreeningArea[];
  dyslexia_score: number | null;
  dysgraphia_score: number | null;
  dyscalculia_score: number | null;
  area_results?: Record<string, ScreeningAreaResult>;
  details?: ScreeningDetails;
  signs_noticed?: SignNoticed[];
  strengths?: string;
  next_steps?: string[];
  notice?: string;
  parent_consent?: boolean;
  score_scale?: 'points_30' | string;
  is_demo?: boolean;
  has_report?: boolean;
  progress_history: ProgressPoint[];
  attempts?: ScreeningReport[];
  summary: string;
  summary_lines?: string[];
}

export interface SubmitScreeningPayload {
  child_id: string;
  test_type: string;
  answers: Record<
    string,
    {
      area: ScreeningArea;
      number: number;
      question: string;
      value: 0 | 1 | 2;
      label: string;
    }
  >;
  details: ScreeningDetails;
  strengths: string;
  parent_consent: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Parent' | 'Teacher' | string;
  avatar_url?: string;
  phone?: string;
  bio?: string;
  isGuest?: boolean;
}

export type ScreenType =
  | 'get-started'
  | 'signup'
  | 'verify-otp'
  | 'signin'
  | 'home'
  | 'children'
  | 'child-detail'
  | 'choose-test'
  | 'test-runner'
  | 'screening-report'
  | 'exercise-games'
  | 'game-runner'
  | 'services'
  | 'service-detail'
  | 'more'
  | 'add-child'
  | 'edit-child'
  | 'profile-view'
  | 'about-us'
  | 'acknowledgement'
  | 'contact-us';

export type NavTab = 'home' | 'children' | 'services' | 'more';

export interface PendingOtpVerification {
  verificationId: string;
  contactType: 'email' | 'phone';
  contactValue: string;
  maskedTarget: string;
  deliveryMode: 'email' | 'sms' | 'demo' | string;
  devOtp?: string | null;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
}

interface AppState {
  currentScreen: ScreenType;
  history: ScreenType[];
  activeNavTab: NavTab;
  user: User;
  children: Child[];
  selectedChildId: string;
  selectedTestType: string;
  selectedGameCategory: string;
  selectedServiceId: string;
  activeReport: ScreeningReport | null;
  screeningHistory: ScreeningReport[];
  editingChildId: string | null;
  notificationsCount: number;
  showOnboardingTour: boolean;
  onboardingStep: number;
  pendingOtpVerification: PendingOtpVerification | null;
  isRestoringSession: boolean;

  setScreen: (screen: ScreenType) => void;
  goBack: () => void;
  setActiveNavTab: (tab: NavTab) => void;
  setSelectedChildId: (id: string) => void;
  setSelectedTestType: (type: string) => void;
  setSelectedGameCategory: (category: string) => void;
  setSelectedServiceId: (id: string) => void;
  setEditingChildId: (id: string | null) => void;

  startOnboardingTour: () => void;
  nextOnboardingStep: () => void;
  prevOnboardingStep: () => void;
  setOnboardingStep: (step: number) => void;
  completeOnboardingTour: (destination?: ScreenType) => void;

  enterGuestMode: () => void;
  exitGuestMode: () => void;
  logoutUser: () => void;
  requestSignUpOtp: (userData: {
    name: string;
    contactType: 'email' | 'phone';
    email?: string;
    phone?: string;
    password: string;
    role: string;
  }) => Promise<PendingOtpVerification>;
  resendSignUpOtp: () => Promise<PendingOtpVerification>;
  verifySignUpOtp: (otp: string) => Promise<void>;
  signUpUser: (userData: {
    name: string;
    email?: string;
    phone?: string;
    password?: string;
    role: string;
  }) => Promise<void>;
  signInUser: (credentials: {
    email?: string;
    phone?: string;
    identifier?: string;
    password?: string;
  }) => Promise<void>;
  updateUserProfile: (profileData: Partial<User>) => Promise<void>;
  uploadAvatar: (fileDataUrl: string) => Promise<void>;
  removeAvatar: () => Promise<void>;
  addChild: (childData: Partial<Child>) => Promise<void>;
  updateChild: (id: string, childData: Partial<Child>) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;

  submitScreeningTest: (payload: SubmitScreeningPayload) => Promise<ScreeningReport>;
  loadScreeningReport: (childId: string) => Promise<void>;
  selectScreeningAttempt: (attemptId: string) => void;
  deleteScreeningAttempt: (attemptId: string) => Promise<void>;
  deleteChildScreenings: (childId: string) => Promise<void>;
  updateScores: (dyslexia: number, dysgraphia: number, dyscalculia: number) => void;
  gamesSummary: any | null;
  loadGamesSummary: () => Promise<void>;
  restoreSession: () => Promise<void>;
  loadFromBackend: () => Promise<void>;
}

export const DEMO_CHILDREN: Child[] = [
  {
    id: 'child_demo_aarav',
    full_name: 'Aarav',
    dob: '14 / 04 / 2016',
    class_grade: '3',
    gender: 'Boy',
    school_name: 'Delhi Public School',
    preferred_language: 'English, Hindi',
    about: 'Curious, imaginative and loves building blocks and painting.',
    avatar_url: '/assets/aarav.png',
    age: 8,
  },
  {
    id: 'child_demo_anaya',
    full_name: 'Anaya',
    dob: '22 / 08 / 2014',
    class_grade: '5',
    gender: 'Girl',
    school_name: "St. Xavier's Academy",
    preferred_language: 'English',
    about: 'Enjoys storytelling, nature and animal facts.',
    avatar_url: '/assets/anaya.png',
    age: 10,
  },
];

function buildDemoAreaResults(
  scores: Partial<Record<ScreeningArea, number>>
): Record<string, ScreeningAreaResult> {
  const out: Record<string, ScreeningAreaResult> = {};
  (Object.keys(scores) as ScreeningArea[]).forEach((area) => {
    const score = scores[area] ?? 0;
    const lvl = getResultLevel(score);
    const meta = AREA_METADATA[area];
    out[area] = {
      area,
      title: meta.title,
      card_label: meta.cardLabel,
      short_title: meta.shortTitle,
      score,
      max_score: 30,
      level: lvl.level,
      next_step: lvl.nextStep,
      short_next_step: lvl.shortNextStep,
    };
  });
  return out;
}

export const DEMO_REPORT: ScreeningReport = {
  id: 'scr_demo_aarav',
  child_id: 'child_demo_aarav',
  child_name: 'Aarav',
  test_type: 'All-in-One Test',
  test_date: '10 Jan 2025',
  test_time: '10:30 AM',
  created_at: '2025-01-10T10:30:00',
  assessed_areas: ['dyslexia', 'dysgraphia', 'dyscalculia'],
  dyslexia_score: 21,
  dysgraphia_score: 13,
  dyscalculia_score: 5,
  area_results: buildDemoAreaResults({
    dyslexia: 21,
    dysgraphia: 13,
    dyscalculia: 5,
  }),
  details: {
    child_name: 'Aarav',
    age: 8,
    class_grade: '3',
    language_of_instruction: 'English, Hindi',
    date: '10 Jan 2025',
    respondent_name: 'Guest Explorer',
    respondent_role: 'Parent',
    known_duration: 'More than 5 years',
  },
  signs_noticed: [
    {
      id: 'dys_1',
      number: 1,
      area: 'dyslexia',
      area_title: AREA_METADATA.dyslexia.title,
      question: 'Reads much more slowly than classmates.',
    },
    {
      id: 'dys_4',
      number: 4,
      area: 'dyslexia',
      area_title: AREA_METADATA.dyslexia.title,
      question: 'Confuses similar-looking letters or words (b/d, was/saw).',
    },
    {
      id: 'dyg_4',
      number: 4,
      area: 'dysgraphia',
      area_title: AREA_METADATA.dysgraphia.title,
      question: 'Writes letters of uneven size.',
    },
  ],
  strengths:
    'Curious, imaginative, remembers stories heard aloud very well, and loves building blocks and painting.',
  next_steps: [
    'Reading: Book an assessment with a clinical or educational psychologist.',
    'Writing: Talk to the teacher, give extra support, repeat in 3 months.',
    'Maths: Keep an eye on progress.',
    SCREENING_KIT_INTRO.visionHearingStep,
  ],
  notice: SCREENING_KIT_INTRO.reportNotice,
  parent_consent: true,
  score_scale: 'points_30',
  is_demo: true,
  has_report: true,
  progress_history: [
    {
      date: '10 Jan',
      test_type: 'All-in-One Test',
      dyslexia: 21,
      dysgraphia: 13,
      dyscalculia: 5,
    },
  ],
  summary:
    'Reading: many signs (21/30). We recommend an assessment by a qualified specialist. Writing: some signs (13/30). Talk to the teacher, give extra support, repeat in 3 months. Maths: few signs (5/30). Keep an eye on progress.',
};

const LOCAL_SCREENINGS_KEY = 'sld_care_screening_attempts_v1';

async function readLocalAttempts(): Promise<ScreeningReport[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_SCREENINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalAttempts(attempts: ScreeningReport[]): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCAL_SCREENINGS_KEY, JSON.stringify(attempts));
  } catch {
    // ignore storage errors
  }
}

function buildProgressHistory(attempts: ScreeningReport[]): ProgressPoint[] {
  const chronological = [...attempts].sort((a, b) =>
    (a.created_at || '').localeCompare(b.created_at || '')
  );
  return chronological.map((item, idx) => {
    const shortDate = item.test_date
      ? item.test_date.split(' ').slice(0, 2).join(' ')
      : `Test ${idx + 1}`;
    return {
      date: chronological.length > 1 ? `${shortDate} #${idx + 1}` : shortDate,
      test_type: item.test_type,
      dyslexia: item.dyslexia_score,
      dysgraphia: item.dysgraphia_score,
      dyscalculia: item.dyscalculia_score,
    };
  });
}

function evaluateAttemptLocally(payload: SubmitScreeningPayload): ScreeningReport {
  const assessedAreas = getAreasForTestType(payload.test_type);
  const questions = getQuestionsForTestType(payload.test_type);

  const scores: Record<ScreeningArea, number | null> = {
    dyslexia: null,
    dysgraphia: null,
    dyscalculia: null,
  };
  const areaResults: Record<string, ScreeningAreaResult> = {};
  const signsNoticed: SignNoticed[] = [];
  const summaryLines: string[] = [];
  const nextSteps: string[] = [];

  for (const area of assessedAreas) {
    const areaQs = questions.filter((q) => q.area === area);
    let total = 0;
    for (const q of areaQs) {
      const ans = payload.answers[q.id];
      const val = ans?.value ?? 0;
      total += val;
      if (val === 2) {
        signsNoticed.push({
          id: q.id,
          number: q.number,
          area,
          area_title: AREA_METADATA[area].title,
          question: q.text,
        });
      }
    }
    const lvl = getResultLevel(total);
    scores[area] = total;
    areaResults[area] = {
      area,
      title: AREA_METADATA[area].title,
      card_label: AREA_METADATA[area].cardLabel,
      short_title: AREA_METADATA[area].shortTitle,
      score: total,
      max_score: 30,
      level: lvl.level,
      next_step: lvl.nextStep,
      short_next_step: lvl.shortNextStep,
    };
    summaryLines.push(formatSummaryLine(area, total));
    nextSteps.push(`${AREA_METADATA[area].shortTitle}: ${lvl.nextStep}.`);
  }

  nextSteps.push(SCREENING_KIT_INTRO.visionHearingStep);

  const now = new Date();
  const dateFormatted =
    payload.details?.date ||
    now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  const timeFormatted = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return {
    id: `scr_${payload.child_id}_${Date.now()}`,
    child_id: payload.child_id,
    child_name: payload.details?.child_name || 'Learner',
    test_type: payload.test_type,
    test_date: dateFormatted,
    test_time: timeFormatted,
    created_at: now.toISOString(),
    assessed_areas: assessedAreas,
    dyslexia_score: scores.dyslexia,
    dysgraphia_score: scores.dysgraphia,
    dyscalculia_score: scores.dyscalculia,
    area_results: areaResults,
    details: payload.details,
    signs_noticed: signsNoticed,
    strengths: payload.strengths.trim(),
    next_steps: nextSteps,
    notice: SCREENING_KIT_INTRO.reportNotice,
    parent_consent: payload.parent_consent,
    score_scale: 'points_30',
    has_report: true,
    progress_history: [],
    summary: summaryLines.join(' '),
    summary_lines: summaryLines,
  };
}

function calculateAge(dobStr: string): number {
  try {
    if (!dobStr) return 8;
    if (dobStr.includes('/')) {
      const parts = dobStr.split('/').map((s) => s.trim());
      if (parts.length === 3) {
        const year = parseInt(parts[2], 10);
        if (!isNaN(year) && year > 1900 && year <= 2026) {
          return Math.max(3, 2026 - year);
        }
      }
    }
    if (dobStr.includes('-')) {
      const parts = dobStr.split('-');
      const year = parseInt(parts[0], 10);
      if (!isNaN(year) && year > 1900 && year <= 2026) {
        return Math.max(3, 2026 - year);
      }
    }
  } catch {
    // fallback
  }
  return 8;
}

export const useStore = create<AppState>((set, get) => ({
  currentScreen: 'get-started',
  history: [],
  activeNavTab: 'home',
  user: {
    id: 'usr_default',
    name: '',
    email: '',
    role: 'Parent',
    avatar_url: '',
    phone: '',
    bio: '',
    isGuest: false,
  },
  children: [],
  selectedChildId: '',
  selectedTestType: 'All-in-One Test',
  selectedGameCategory: 'dyslexia',
  selectedServiceId: 'counselling',
  activeReport: null,
  screeningHistory: [],
  editingChildId: null,
  notificationsCount: 2,
  showOnboardingTour: false,
  onboardingStep: 0,
  pendingOtpVerification: null,
  gamesSummary: null,
  isRestoringSession: true,

  setScreen: (screen) => {
    const { currentScreen, history, user } = get();
    if (currentScreen === screen) return;

    const isAuthenticated = Boolean(
      user.isGuest ||
        (user.email && user.email.length > 0) ||
        (user.phone && user.phone.length > 0)
    );
    const cleanHistory = isAuthenticated
      ? history.filter(
          (s) =>
            s !== 'signin' &&
            s !== 'signup' &&
            s !== 'verify-otp' &&
            s !== 'get-started'
        )
      : history;

    const isNavTab =
      screen === 'home' ||
      screen === 'children' ||
      screen === 'services' ||
      screen === 'more';

    set({
      history: [...cleanHistory, currentScreen],
      currentScreen: screen,
      ...(isNavTab ? { activeNavTab: screen as NavTab } : {}),
    });
  },

  goBack: () => {
    const {
      history,
      currentScreen,
      user,
      showOnboardingTour,
      onboardingStep,
      prevOnboardingStep,
    } = get();
    if (showOnboardingTour && onboardingStep > 0) {
      prevOnboardingStep();
      return;
    }
    const isAuthenticated = Boolean(
      user.isGuest ||
        (user.email && user.email.length > 0) ||
        (user.phone && user.phone.length > 0)
    );
    const validHistory = isAuthenticated
      ? history.filter(
          (s) =>
            s !== 'signin' &&
            s !== 'signup' &&
            s !== 'verify-otp' &&
            s !== 'get-started' &&
            s !== currentScreen
        )
      : history.filter((s) => s !== currentScreen);

    if (validHistory.length > 0) {
      const prev = validHistory[validHistory.length - 1];
      const newHistory = validHistory.slice(0, validHistory.length - 1);
      const isNavTab =
        prev === 'home' ||
        prev === 'children' ||
        prev === 'services' ||
        prev === 'more';

      set({
        currentScreen: prev,
        history: newHistory,
        ...(isNavTab ? { activeNavTab: prev as NavTab } : {}),
      });
    } else if (isAuthenticated) {
      if (currentScreen !== 'home') {
        set({ currentScreen: 'home', activeNavTab: 'home', history: [] });
      }
    } else if (currentScreen === 'verify-otp') {
      set({ currentScreen: 'signup', history: [] });
    } else {
      set({ currentScreen: 'get-started', history: [] });
    }
  },

  setActiveNavTab: (tab) => {
    const { currentScreen, history, user, showOnboardingTour } = get();
    if (showOnboardingTour && (tab === 'home' || tab === 'children')) {
      get().setOnboardingStep(tab === 'home' ? 0 : 1);
      return;
    }
    if (currentScreen === tab) {
      set({ activeNavTab: tab });
      return;
    }
    const isAuthenticated = Boolean(
      user.isGuest ||
        (user.email && user.email.length > 0) ||
        (user.phone && user.phone.length > 0)
    );
    const cleanHistory = isAuthenticated
      ? history.filter(
          (s) =>
            s !== 'signin' &&
            s !== 'signup' &&
            s !== 'verify-otp' &&
            s !== 'get-started'
        )
      : history;
    set({
      history: [...cleanHistory, currentScreen],
      activeNavTab: tab,
      currentScreen: tab as ScreenType,
    });
  },

  setSelectedChildId: (id) => {
    set({ selectedChildId: id, activeReport: null, screeningHistory: [] });
    if (id) {
      get().loadScreeningReport(id);
    }
  },
  setSelectedTestType: (type) => set({ selectedTestType: type }),
  setSelectedGameCategory: (category) => set({ selectedGameCategory: category }),
  setSelectedServiceId: (id) => set({ selectedServiceId: id }),
  setEditingChildId: (id) => set({ editingChildId: id }),

  startOnboardingTour: () => {
    const first = ONBOARDING_STEPS[0];
    set({
      showOnboardingTour: true,
      onboardingStep: 0,
      currentScreen: first.screen,
      activeNavTab: first.navTab,
      history: [],
    });
  },

  setOnboardingStep: (step) => {
    const clamped = Math.max(0, Math.min(step, TOTAL_ONBOARDING_STEPS - 1));
    const target = ONBOARDING_STEPS[clamped];
    set({
      showOnboardingTour: true,
      onboardingStep: clamped,
      currentScreen: target.screen,
      activeNavTab: target.navTab,
    });
  },

  nextOnboardingStep: () => {
    const { onboardingStep, completeOnboardingTour, setOnboardingStep } = get();
    if (onboardingStep >= TOTAL_ONBOARDING_STEPS - 1) {
      completeOnboardingTour('home');
      return;
    }
    setOnboardingStep(onboardingStep + 1);
  },

  prevOnboardingStep: () => {
    const { onboardingStep, setOnboardingStep } = get();
    if (onboardingStep <= 0) return;
    setOnboardingStep(onboardingStep - 1);
  },

  completeOnboardingTour: (destination = 'home') => {
    const navTab: NavTab =
      destination === 'children' || destination === 'add-child'
        ? 'children'
        : destination === 'services'
          ? 'services'
          : destination === 'more'
            ? 'more'
            : 'home';
    set((state) => ({
      showOnboardingTour: false,
      onboardingStep: 0,
      selectedChildId: state.children.length > 0 ? state.children[0].id : '',
      activeReport: state.children.length > 0 ? state.activeReport : null,
      currentScreen: destination,
      activeNavTab: navTab,
      history: [],
    }));
  },

  enterGuestMode: () => {
    set({
      user: {
        id: 'usr_guest_demo',
        name: 'Guest Explorer',
        email: 'guest@sldcare.demo',
        role: 'Parent',
        avatar_url: '',
        phone: '',
        bio: 'Exploring SLD Care features in guest demo mode.',
        isGuest: true,
      },
      children: DEMO_CHILDREN,
      selectedChildId: DEMO_CHILDREN[0].id,
      activeReport: DEMO_REPORT,
      screeningHistory: [DEMO_REPORT],
      currentScreen: 'home',
      activeNavTab: 'home',
      history: [],
      showOnboardingTour: false,
      onboardingStep: 0,
    });
  },

  exitGuestMode: () => {
    set({
      user: {
        id: '',
        name: '',
        email: '',
        role: 'Parent',
        avatar_url: '',
        phone: '',
        bio: '',
        isGuest: false,
      },
      children: [],
      selectedChildId: '',
      activeReport: null,
      screeningHistory: [],
      history: [],
      currentScreen: 'signup',
      showOnboardingTour: false,
      onboardingStep: 0,
    });
  },

  logoutUser: () => {
    const logoutPromise = api.logout().catch(() => {});
    void logoutPromise.finally(() => {
      void clearAuthSession();
    });
    set({
      user: {
        id: '',
        name: '',
        email: '',
        role: 'Parent',
        avatar_url: '',
        phone: '',
        bio: '',
        isGuest: false,
      },
      children: [],
      selectedChildId: '',
      activeReport: null,
      screeningHistory: [],
      gamesSummary: null,
      history: [],
      currentScreen: 'signin',
      activeNavTab: 'home',
      showOnboardingTour: false,
      onboardingStep: 0,
      isRestoringSession: false,
    });
  },

  requestSignUpOtp: async (userData) => {
    const res = await api.requestSignUpOtp({
      name: userData.name.trim(),
      contact_type: userData.contactType,
      email: userData.email?.trim().toLowerCase() || '',
      phone: userData.phone?.trim() || '',
      password: userData.password,
      role: userData.role,
      avatar_url: '',
    });

    if (!res.success || !res.data?.verification_id) {
      throw new Error(
        res.error || 'Failed to send verification OTP. Please try again.'
      );
    }

    const pending: PendingOtpVerification = {
      verificationId: res.data.verification_id,
      contactType: res.data.contact_type,
      contactValue: res.data.contact_value,
      maskedTarget: res.data.masked_target,
      deliveryMode: res.data.delivery_mode || 'demo',
      devOtp: res.data.dev_otp ?? null,
      expiresInSeconds: res.data.expires_in_seconds ?? 300,
      resendCooldownSeconds: res.data.resend_cooldown_seconds ?? 30,
    };

    const { currentScreen, history } = get();
    set({
      pendingOtpVerification: pending,
      history: [...history.filter((s) => s !== 'verify-otp'), currentScreen],
      currentScreen: 'verify-otp',
    });

    return pending;
  },

  resendSignUpOtp: async () => {
    const current = get().pendingOtpVerification;
    if (!current?.verificationId) {
      throw new Error(
        'Verification session missing. Please enter your details again.'
      );
    }

    const res = await api.resendSignUpOtp({
      verification_id: current.verificationId,
    });

    if (!res.success || !res.data?.verification_id) {
      throw new Error(
        res.error || 'Could not resend OTP. Please try again.'
      );
    }

    const updated: PendingOtpVerification = {
      verificationId: res.data.verification_id,
      contactType: res.data.contact_type || current.contactType,
      contactValue: res.data.contact_value || current.contactValue,
      maskedTarget: res.data.masked_target || current.maskedTarget,
      deliveryMode: res.data.delivery_mode || 'demo',
      devOtp: res.data.dev_otp ?? null,
      expiresInSeconds: res.data.expires_in_seconds ?? 300,
      resendCooldownSeconds: res.data.resend_cooldown_seconds ?? 30,
    };

    set({ pendingOtpVerification: updated });
    return updated;
  },

  verifySignUpOtp: async (otp) => {
    const current = get().pendingOtpVerification;
    if (!current?.verificationId) {
      throw new Error('Verification session expired. Please sign up again.');
    }

    const res = await api.verifySignUpOtp({
      verification_id: current.verificationId,
      otp: otp.trim(),
    });

    if (!res.success || !res.data?.user) {
      throw new Error(
        res.error || 'Invalid OTP code. Please check and try again.'
      );
    }

    const createdUser = res.data.user;
    if (res.data?.token) {
      await saveAuthSession(res.data.token, { ...createdUser, isGuest: false });
    }
    set({
      user: {
        ...createdUser,
        avatar_url: createdUser.avatar_url || '',
        isGuest: false,
      },
      pendingOtpVerification: null,
      children: [],
      selectedChildId: '',
      activeReport: null,
      screeningHistory: [],
      currentScreen: 'home',
      activeNavTab: 'home',
      history: [],
      showOnboardingTour: true,
      onboardingStep: 0,
    });
  },

  signUpUser: async (userData) => {
    const res = await api.signUp({
      name: userData.name.trim(),
      email: userData.email?.trim().toLowerCase() || '',
      phone: userData.phone?.trim() || '',
      password: userData.password || 'password123',
      role: userData.role,
      avatar_url: '',
    });

    if (!res.success) {
      throw new Error(res.error || 'Failed to create account. Please try again.');
    }

    const createdUser = res.data?.user || {
      id: `usr_${Date.now()}`,
      name: userData.name.trim(),
      email: userData.email?.trim().toLowerCase() || '',
      role: userData.role,
      avatar_url: '',
      phone: userData.phone?.trim() || '',
      bio: '',
      isGuest: false,
    };

    if (res.data?.token) {
      await saveAuthSession(res.data.token, { ...createdUser, isGuest: false });
    }
    set({
      user: {
        ...createdUser,
        avatar_url: createdUser.avatar_url || '',
        isGuest: false,
      },
      pendingOtpVerification: null,
      children: [],
      selectedChildId: '',
      activeReport: null,
      currentScreen: 'home',
      activeNavTab: 'home',
      history: [],
      showOnboardingTour: true,
      onboardingStep: 0,
    });
  },

  signInUser: async (credentials) => {
    const rawIdentifier = (
      credentials.identifier ||
      credentials.email ||
      credentials.phone ||
      ''
    ).trim();
    const res = await api.signIn({
      identifier: rawIdentifier,
      email: rawIdentifier.includes('@')
        ? rawIdentifier.toLowerCase()
        : credentials.email?.trim().toLowerCase(),
      phone: !rawIdentifier.includes('@')
        ? rawIdentifier
        : credentials.phone?.trim(),
      password: credentials.password ?? '',
    });

    if (!res.success) {
      throw new Error(res.error || 'Invalid email/phone or password.');
    }

    if (res.data?.user) {
      const loggedUser = {
        ...res.data.user,
        avatar_url:
          res.data.user.avatar_url === '/assets/priya.png'
            ? ''
            : res.data.user.avatar_url || '',
        isGuest: false,
      };
      if (res.data.token) {
        await saveAuthSession(res.data.token, loggedUser);
      }

      let userChildren: Child[] = [];
      try {
        const chRes = await api.getChildren();
        if (chRes.success && chRes.data) {
          userChildren = chRes.data;
        }
      } catch {
        userChildren = [];
      }

      const firstChildId = userChildren.length > 0 ? userChildren[0].id : '';
      set({
        user: loggedUser,
        children: userChildren,
        selectedChildId: firstChildId,
        activeReport: null,
        screeningHistory: [],
        currentScreen: 'home',
        activeNavTab: 'home',
        history: [],
        showOnboardingTour: false,
        onboardingStep: 0,
      });
      if (firstChildId) {
        await get().loadScreeningReport(firstChildId);
      }
    }
  },

  updateUserProfile: async (profileData) => {
    set((state) => ({
      user: { ...state.user, ...profileData },
    }));
    if (!get().user.isGuest) {
      const res = await api.updateProfile(profileData);
      if (!res.success && res.error) {
        throw new Error(res.error);
      }
    }
  },

  uploadAvatar: async (fileDataUrl) => {
    set((state) => ({ user: { ...state.user, avatar_url: fileDataUrl } }));
    if (!get().user.isGuest) {
      try {
        await api.uploadAvatar(fileDataUrl);
      } catch (e) {
        console.warn('Backend avatar upload notice:', e);
      }
    }
  },

  removeAvatar: async () => {
    set((state) => ({ user: { ...state.user, avatar_url: '' } }));
    if (!get().user.isGuest) {
      try {
        await api.uploadAvatar('');
      } catch (e) {
        console.warn('Backend avatar remove notice:', e);
      }
    }
  },

  addChild: async (childData) => {
    const age = calculateAge(childData.dob || '');
    const gender = childData.gender || 'Boy';
    const avatar =
      childData.avatar_url ||
      (gender === 'Girl' ? '/assets/anaya.png' : '/assets/aarav.png');

    const newChild: Child = {
      id: `child_${Date.now()}`,
      full_name: childData.full_name || 'New Learner',
      dob: childData.dob || '15 / 05 / 2017',
      class_grade: childData.class_grade || '3',
      gender,
      school_name: childData.school_name || '',
      preferred_language: childData.preferred_language || 'English, Hindi',
      about: childData.about || '',
      avatar_url: avatar,
      age,
    };

    set((state) => ({
      children: [...state.children, newChild],
      selectedChildId: newChild.id,
      activeReport: null,
      screeningHistory: [],
      currentScreen: 'children',
      activeNavTab: 'children',
    }));

    if (!get().user.isGuest) {
      try {
        const createdRes = await api.createChild(newChild);
        if (createdRes.success && createdRes.data?.id) {
          const serverChild = createdRes.data;
          set((state) => ({
            children: state.children.map((c) =>
              c.id === newChild.id ? serverChild : c
            ),
            selectedChildId: serverChild.id,
          }));
        }
      } catch (e) {
        console.warn('Failed to sync child with backend:', e);
      }
    }
  },

  updateChild: async (id, childData) => {
    const calculatedAge = childData.dob ? calculateAge(childData.dob) : undefined;
    const finalData = { ...childData };
    if (finalData.gender && !finalData.avatar_url) {
      finalData.avatar_url =
        finalData.gender === 'Girl' ? '/assets/anaya.png' : '/assets/aarav.png';
    }

    set((state) => ({
      children: state.children.map((c) =>
        c.id === id
          ? {
              ...c,
              ...finalData,
              ...(calculatedAge ? { age: calculatedAge } : {}),
            }
          : c
      ),
      currentScreen: 'children',
      editingChildId: null,
    }));

    if (!get().user.isGuest) {
      try {
        await api.updateChild(id, finalData);
      } catch (e) {
        console.warn('Failed to update child on backend:', e);
      }
    }
  },

  deleteChild: async (id) => {
    set((state) => {
      const updated = state.children.filter((c) => c.id !== id);
      return {
        children: updated,
        selectedChildId: updated.length > 0 ? updated[0].id : '',
      };
    });

    if (!get().user.isGuest) {
      try {
        await api.deleteChild(id);
      } catch (e) {
        console.warn('Failed to delete child on backend:', e);
      }
    }
  },

  submitScreeningTest: async (payload) => {
    const localReport = evaluateAttemptLocally(payload);
    let savedReport: ScreeningReport = localReport;

    const res = await api.submitScreening(payload);
    if (res.success && res.data && res.data.id) {
      savedReport = res.data;
    }

    const allLocal = (await readLocalAttempts()).filter(
      (a) => a.id !== savedReport.id
    );
    const updatedLocal = [savedReport, ...allLocal];
    await writeLocalAttempts(updatedLocal);

    const childAttemptsFromBackend = Array.isArray(savedReport.attempts)
      ? savedReport.attempts
      : [];
    const childAttemptsFromLocal = updatedLocal.filter(
      (a) => a.child_id === payload.child_id
    );
    const mergedMap = new Map<string, ScreeningReport>();
    [...childAttemptsFromBackend, ...childAttemptsFromLocal].forEach((item) => {
      mergedMap.set(item.id, item);
    });
    const mergedAttempts = Array.from(mergedMap.values()).sort((a, b) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    );

    const finalReport: ScreeningReport = {
      ...savedReport,
      attempts: mergedAttempts,
      progress_history:
        savedReport.progress_history && savedReport.progress_history.length > 0
          ? savedReport.progress_history
          : buildProgressHistory(mergedAttempts),
    };

    set({
      activeReport: finalReport,
      screeningHistory: mergedAttempts,
    });

    return finalReport;
  },

  loadScreeningReport: async (childId) => {
    const targetId = childId || 'quick_test';
    const localForChild = (await readLocalAttempts()).filter(
      (a) => a.child_id === targetId
    );

    const res = await api.getScreeningReport(targetId);
    if (res.success && res.data) {
      const backendData = res.data;
      const backendAttempts: ScreeningReport[] = Array.isArray(backendData.attempts)
        ? backendData.attempts
        : backendData.has_report && backendData.id
          ? [backendData]
          : [];

      const mergedMap = new Map<string, ScreeningReport>();
      const combined = [...backendAttempts, ...localForChild];
      const hasReal = combined.some((item) => !item.is_demo);
      combined
        .filter((item) => (hasReal ? !item.is_demo : true))
        .forEach((item) => mergedMap.set(item.id, item));

      const mergedAttempts = Array.from(mergedMap.values()).sort((a, b) =>
        (b.created_at || '').localeCompare(a.created_at || '')
      );

      if (mergedAttempts.length > 0) {
        set({
          activeReport: {
            ...mergedAttempts[0],
            attempts: mergedAttempts,
            progress_history: buildProgressHistory(mergedAttempts),
          },
          screeningHistory: mergedAttempts,
        });
        return;
      }
    }

    if (localForChild.length > 0) {
      const sorted = [...localForChild].sort((a, b) =>
        (b.created_at || '').localeCompare(a.created_at || '')
      );
      set({
        activeReport: {
          ...sorted[0],
          attempts: sorted,
          progress_history: buildProgressHistory(sorted),
        },
        screeningHistory: sorted,
      });
      return;
    }

    if (get().user.isGuest && targetId.startsWith('child_demo_')) {
      set({ activeReport: DEMO_REPORT, screeningHistory: [DEMO_REPORT] });
      return;
    }

    set({ activeReport: null, screeningHistory: [] });
  },

  selectScreeningAttempt: (attemptId) => {
    set((state) => {
      const target = state.screeningHistory.find((a) => a.id === attemptId);
      if (!target) return state;
      return {
        activeReport: {
          ...target,
          attempts: state.screeningHistory,
          progress_history: buildProgressHistory(state.screeningHistory),
        },
      };
    });
  },

  deleteScreeningAttempt: async (attemptId) => {
    await api.deleteScreeningAttempt(attemptId);
    const updatedLocal = (await readLocalAttempts()).filter(
      (a) => a.id !== attemptId
    );
    await writeLocalAttempts(updatedLocal);

    set((state) => {
      const remaining = state.screeningHistory.filter((a) => a.id !== attemptId);
      const nextActive =
        remaining.length > 0
          ? {
              ...remaining[0],
              attempts: remaining,
              progress_history: buildProgressHistory(remaining),
            }
          : null;
      return {
        screeningHistory: remaining,
        activeReport: nextActive,
      };
    });
  },

  deleteChildScreenings: async (childId) => {
    await api.deleteChildScreenings(childId);
    const updatedLocal = (await readLocalAttempts()).filter(
      (a) => a.child_id !== childId
    );
    await writeLocalAttempts(updatedLocal);
    set({ activeReport: null, screeningHistory: [] });
  },

  updateScores: (dyslexia, dysgraphia, dyscalculia) => {
    set((state) => {
      const child =
        state.children.find((c) => c.id === state.selectedChildId) ||
        state.children[0];
      const newHistory = [
        ...(state.activeReport?.progress_history || []),
        { date: 'Today', dyslexia, dysgraphia, dyscalculia },
      ];
      return {
        activeReport: {
          id: `scr_${Date.now()}`,
          child_id: child?.id || 'child_custom',
          child_name: child?.full_name || 'Learner',
          test_type: state.selectedTestType,
          test_date: 'Today',
          dyslexia_score: dyslexia,
          dysgraphia_score: dysgraphia,
          dyscalculia_score: dyscalculia,
          progress_history: newHistory,
          summary: 'Screening completed.',
        },
      };
    });
  },

  loadGamesSummary: async () => {
    const { user } = get();
    const uid = user.isGuest
      ? 'guest_user'
      : user.id && user.id !== 'usr_default'
      ? String(user.id)
      : user.email?.trim().toLowerCase() || user.phone?.trim() || '';
    try {
      const res = await api.getGamesSummary(uid, '');
      if (res.success && res.data) {
        set({ gamesSummary: res.data });
      }
    } catch {
      // Ignore network errors and keep cached summary
    }
  },

  restoreSession: async () => {
    set({ isRestoringSession: true });
    try {
      const token = await loadAuthToken();
      if (!token) {
        set({ isRestoringSession: false });
        return;
      }

      const res = await api.restoreSession();
      if (res.success && res.data?.user) {
        const restoredUser = {
          ...res.data.user,
          avatar_url:
            res.data.user.avatar_url === '/assets/priya.png'
              ? ''
              : res.data.user.avatar_url || '',
          isGuest: false,
        };
        await saveAuthSession(token, restoredUser);

        let userChildren: Child[] = [];
        try {
          const chRes = await api.getChildren();
          if (chRes.success && chRes.data) {
            userChildren = chRes.data;
          }
        } catch {
          userChildren = [];
        }

        const firstChildId = userChildren.length > 0 ? userChildren[0].id : '';
        set({
          user: restoredUser,
          children: userChildren,
          selectedChildId: firstChildId,
          currentScreen: 'home',
          activeNavTab: 'home',
          history: [],
          showOnboardingTour: false,
          onboardingStep: 0,
          isRestoringSession: false,
        });
        if (firstChildId) {
          await get().loadScreeningReport(firstChildId);
        }
        await get().loadGamesSummary();
        return;
      }

      if (res.status === 401) {
        await clearAuthSession();
        set({ isRestoringSession: false, currentScreen: 'get-started' });
        return;
      }

      const cachedUser = await loadCachedAuthUser<User>();
      if (cachedUser && (cachedUser.id || cachedUser.email || cachedUser.phone)) {
        set({
          user: { ...cachedUser, isGuest: false },
          currentScreen: 'home',
          activeNavTab: 'home',
          history: [],
          showOnboardingTour: false,
          onboardingStep: 0,
          isRestoringSession: false,
        });
        return;
      }
    } catch {
      const cachedUser = await loadCachedAuthUser<User>();
      if (cachedUser && (cachedUser.id || cachedUser.email || cachedUser.phone)) {
        set({
          user: { ...cachedUser, isGuest: false },
          currentScreen: 'home',
          activeNavTab: 'home',
          history: [],
          showOnboardingTour: false,
          onboardingStep: 0,
          isRestoringSession: false,
        });
        return;
      }
    }
    set({ isRestoringSession: false });
  },

  loadFromBackend: async () => {
    if (get().user.isGuest) return;
    try {
      const meRes = await api.getMe();
      if (meRes.success && meRes.data && meRes.data.name) {
        set((state) => ({
          user: {
            ...state.user,
            ...meRes.data,
            avatar_url:
              meRes.data.avatar_url === '/assets/priya.png'
                ? ''
                : meRes.data.avatar_url || '',
          },
        }));
      }
      const chRes = await api.getChildren();
      if (chRes.success && chRes.data) {
        const firstChildId = chRes.data.length > 0 ? chRes.data[0].id : '';
        set({
          children: chRes.data,
          selectedChildId: firstChildId,
        });
        if (firstChildId) {
          await get().loadScreeningReport(firstChildId);
        }
      }
      await get().loadGamesSummary();
    } catch {
      // Keep local defaults
    }
  },
}));
