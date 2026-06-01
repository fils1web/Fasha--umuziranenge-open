export const API_URL = 'https://api.fashaumuziranenge.rw/v1';
export const API_TIMEOUT = 15000;
export const MAX_CHILDREN = 6;
export const DAILY_TIME_CAP_MS = 120 * 60 * 1000;
export const EARLY_CHILDHOOD_SESSION_MS = 5 * 60 * 1000;
export const MIDDLE_CHILDHOOD_SESSION_MS = 20 * 60 * 1000;

export const IMIGONGO_COLORS = {
  black: '#1A1A1A',
  red: '#B83A2A',
  redLight: '#E85D3A',
  white: '#FFFFFF',
  cream: '#FFF8F0',
  gold: '#D4A017',
  goldLight: '#F0D060',
  earth: '#6B3A2A',
  earthLight: '#A0724A',
  brown: '#4A2A1A',
  charcoal: '#2D2D2D',
  gray: '#888888',
  grayLight: '#D0C8C0',
  grayBg: '#F5F0EB',
};

export const AGE_TIER_COLORS = {
  EARLY_CHILDHOOD: { bg: '#FFF8F0', accent: '#D4A017', text: '#6B3A2A' },
  MIDDLE_CHILDHOOD: { bg: '#FDF0E8', accent: '#B83A2A', text: '#4A2A1A' },
  EARLY_ADOLESCENCE: { bg: '#F5EBE5', accent: '#8B1A1A', text: '#1A1A1A' },
  LATE_ADOLESCENCE: { bg: '#EBE0D8', accent: '#1A1A1A', text: '#1A1A1A' },
};
export const REWARD_RATE_LEARN_TO_SOCIAL = 6;
export const REWARD_RATE_LESSON_TO_ENTERTAINMENT = 1;
export const OTP_RESEND_SECONDS = 60;
export const MIN_PIN_LENGTH = 4;
export const MAX_PIN_LENGTH = 6;
export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 20;
export const OTP_LENGTH = 6;
export const CHAT_AGE_GATES = {
  EARLY_CHILDHOOD: 0,
  MIDDLE_CHILDHOOD: 10 * 60 * 1000,
  EARLY_ADOLESCENCE: 30 * 60 * 1000,
  LATE_ADOLESCENCE: 30 * 60 * 1000,
};
export const SYNC_WIFI_ONLY = true;
export const SYNC_CHARGING_ONLY = true;
export const WEBVIEW_ENABLED = false;
export const MAX_UPLOAD_SIZE_BYTES = 0;

export const AGE_TIERS = {
  EARLY_CHILDHOOD: 'EARLY_CHILDHOOD',
  MIDDLE_CHILDHOOD: 'MIDDLE_CHILDHOOD',
  EARLY_ADOLESCENCE: 'EARLY_ADOLESCENCE',
  LATE_ADOLESCENCE: 'LATE_ADOLESCENCE',
};

export const SUBJECTS = [
  { id: 'kin', label: 'Kinyarwanda', icon: 'book' },
  { id: 'en', label: 'English', icon: 'language' },
  { id: 'math', label: 'Mathematics', icon: 'calculate' },
  { id: 'science', label: 'Science', icon: 'biotech' },
  { id: 'social', label: 'Social Studies', icon: 'public' },
  { id: 'ict', label: 'ICT', icon: 'computer' },
];

export const GRADES = [
  'P1', 'P2', 'P3', 'P4', 'P5', 'P6',
  'S1', 'S2', 'S3', 'S4', 'S5', 'S6',
];

export const FEELING_ICONS = [
  { id: 'happy', emoji: '😊', labelEn: 'Happy', labelKin: 'Nishimiye' },
  { id: 'sad', emoji: '😢', labelEn: 'Sad', labelKin: 'Ntonzwa' },
  { id: 'angry', emoji: '😠', labelEn: 'Angry', labelKin: 'Ndarakaye' },
  { id: 'worried', emoji: '😟', labelEn: 'Worried', labelKin: 'Nahangayikishijwe' },
  { id: 'calm', emoji: '😌', labelEn: 'Calm', labelKin: 'Ndanuje amahoro' },
  { id: 'excited', emoji: '🤩', labelEn: 'Excited', labelKin: 'Ndanezerewe' },
  { id: 'tired', emoji: '😴', labelEn: 'Tired', labelKin: 'Narambiwe' },
  { id: 'scared', emoji: '😨', labelEn: 'Scared', labelKin: 'Nafite ubwoba' },
];
