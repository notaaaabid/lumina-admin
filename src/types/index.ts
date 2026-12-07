export type SubjectType = 'Mathematics' | 'English' | 'General Knowledge' | 'Life Skills';

export type ActivityType = 
  | 'multiple_choice' 
  | 'image_choice' 
  | 'matching' 
  | 'ordering' 
  | 'true_false' 
  | 'simple_input' 
  | 'audio_activity';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type StudentStatus = 'active' | 'inactive' | 'needs_review';

export interface StudentGoal {
  id: string;
  title: string;
  targetDate: string;
  progressPercentage: number;
  category: SubjectType;
}

export interface LearningPreference {
  sensoryPreference: 'Visual' | 'Auditory' | 'Tactile/Kinesthetic' | 'Combined';
  pace: 'Self-Paced' | 'Structured' | 'Extended Time';
  attentionSpanMinutes: number;
  reinforcerType: 'Visual Badges' | 'Sound Chimes' | 'Interactive Mini-Games' | 'Stars & XP';
  breakIntervalMinutes: number;
  highContrastNeeded: boolean;
  reducedMotion: boolean;
}

export interface AssessmentResult {
  id: string;
  title: string;
  subject: SubjectType;
  date: string;
  score: number;
  totalScore: number;
  trend: 'improving' | 'steady' | 'needs_support';
  areasOfStrength: string[];
  areasForGrowth: string[];
}

export interface ActivityHistoryItem {
  id: string;
  activityTitle: string;
  subject: SubjectType;
  date: string;
  score: number;
  xpEarned: number;
  durationMinutes: number;
  status: 'completed' | 'in_progress' | 'interrupted';
}

export interface StudentSessionItem {
  id: string;
  teacherName: string;
  teacherAvatar: string;
  subject: SubjectType;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  teacherNotes?: string;
  studentMood?: 'Happy' | 'Calm' | 'Restless' | 'Overwhelmed';
}

export interface StudentFeedbackItem {
  id: string;
  author: string;
  role: 'Teacher' | 'Parent' | 'Behavioral Specialist' | 'Special Needs Educator';
  date: string;
  comment: string;
  rating: number;
}

export interface StudentAIRecommendation {
  id: string;
  recommendation: string;
  reason: string;
  targetSkill: string;
  difficulty: DifficultyLevel;
  date: string;
  subject: SubjectType;
  status: 'active' | 'in_progress' | 'applied';
}

export interface Student {
  id: string;
  name: string;
  avatar: string;
  age: number;
  learningLevel: 'Early Learner' | 'Foundational' | 'Intermediate' | 'Functional Life Skills';
  subjects: SubjectType[];
  overallProgress: number; // 0-100
  streakDays: number;
  totalXp: number;
  completedActivitiesCount: number;
  lastActive: string;
  status: StudentStatus;
  guardianName: string;
  guardianContact: string;
  currentGoal: StudentGoal;
  learningProfile: LearningPreference;
  assessmentResults: AssessmentResult[];
  activityHistory: ActivityHistoryItem[];
  teacherSessions: StudentSessionItem[];
  feedback: StudentFeedbackItem[];
  aiRecommendations: StudentAIRecommendation[];
  subjectProgress: Record<SubjectType, number>;
}

export type TeacherStatus = 'active' | 'pending' | 'disabled' | 'on_leave';

export interface Teacher {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
  specialization: string; // e.g. "BCBA Certified", "Special Needs Educator", "Speech & Language Therapist", "Occupational Therapist"
  subjects: SubjectType[];
  totalSessions: number;
  rating: number; // e.g. 4.9
  status: TeacherStatus;
  qualifications: string[];
  experienceYears: number;
  availability: string; // e.g. "Mon-Thu (9 AM - 2 PM)"
  bio: string;
  joinedDate: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface TeacherApplication {
  id: string;
  applicantName: string;
  avatar: string;
  email: string;
  phone: string;
  applicationDate: string;
  qualifications: string[];
  experienceYears: number;
  subjects: SubjectType[];
  specialization: string;
  availability: string;
  status: ApplicationStatus;
  submittedDocuments: {
    name: string;
    verified: boolean;
    url?: string;
  }[];
  coverNote: string;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface Subject {
  id: string;
  name: SubjectType;
  description: string;
  iconName: string;
  colorHex: string;
  topicsCount: number;
  activitiesCount: number;
  isEnabled: boolean;
  order: number;
}

export interface Topic {
  id: string;
  subjectId: string;
  subjectName: SubjectType;
  title: string;
  description: string;
  activitiesCount: number;
  difficulty: DifficultyLevel;
  isEnabled: boolean;
  order: number;
}

export interface LearningActivity {
  id: string;
  title: string;
  subject: SubjectType;
  topicId: string;
  topicTitle: string;
  activityType: ActivityType;
  difficulty: DifficultyLevel;
  instructions: string;
  contentPrompt: string;
  options?: string[]; // for choice / ordering
  correctAnswer: string;
  pointsXp: number;
  durationMinutes: number;
  status: 'published' | 'draft' | 'archived';
  sensoryFriendly: boolean;
  audioPromptAvailable: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  activityId?: string;
  assessmentId?: string;
  subject: SubjectType;
  topicTitle: string;
  prompt: string;
  type: ActivityType;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: DifficultyLevel;
  xp: number;
}

export interface Assessment {
  id: string;
  title: string;
  subject: SubjectType;
  topicTitle: string;
  difficulty: DifficultyLevel;
  numberOfQuestions: number;
  durationMinutes: number;
  status: 'active' | 'draft' | 'archived';
  createdDate: string;
  passingScore: number;
  questions: Question[];
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled' | 'rescheduled';

export interface Booking {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  subject: SubjectType;
  date: string;
  time: string;
  durationMinutes: number;
  status: BookingStatus;
  location: 'Virtual Classroom' | 'In-Person Resource Center';
  notes?: string;
}

export interface Session {
  id: string;
  bookingId: string;
  studentName: string;
  studentAvatar: string;
  teacherName: string;
  teacherAvatar: string;
  subject: SubjectType;
  dateTime: string;
  durationMinutes: number;
  sessionStatus: 'completed' | 'in_progress' | 'missed';
  teacherFeedback: string;
  studentEngagementScore: number; // 1-5
  nextSteps: string;
}

export interface AIRecommendationItem {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  recommendation: string;
  subject: SubjectType;
  difficulty: DifficultyLevel;
  reason: string;
  targetSkill: string;
  date: string;
  status: 'pending' | 'accepted' | 'completed' | 'dismissed';
  performanceInputs: {
    recentAccuracy: number; // percentage
    completedActivities: number;
    frustrationTriggersIdentified: string[];
    assessmentTrend: string;
  };
  recommendationOutcome?: string;
}

export type NotificationCategory = 
  | 'Teacher Approvals' 
  | 'Session Reminders' 
  | 'Feedback' 
  | 'Achievements' 
  | 'System Notifications';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  recipientRole: 'Admin' | 'All Staff' | 'Teacher' | 'Guardian';
  category: NotificationCategory;
  date: string;
  status: 'unread' | 'read';
  actionUrl?: string;
}

export interface MobileAppSettings {
  learning: {
    dailyLearningGoalMinutes: number;
    xpRewardsMultiplier: number;
    defaultDifficulty: DifficultyLevel;
    streakProtectionEnabled: boolean;
  };
  ai: {
    aiRecommendationsEnabled: boolean;
    aiAssistantEnabled: boolean;
    adaptiveDifficultyEnabled: boolean;
    contentSafetyFilterStrict: boolean;
  };
  accessibility: {
    audioInstructionsDefault: boolean;
    reducedAnimationDefault: boolean;
    highContrastDefault: boolean;
    textSizeDefault: 'Medium' | 'Large' | 'Extra Large';
    screenReaderOptimized: boolean;
    sensoryBreakPromptMinutes: number;
  };
  subjects: {
    mathematicsEnabled: boolean;
    englishEnabled: boolean;
    generalKnowledgeEnabled: boolean;
    lifeSkillsEnabled: boolean;
  };
  notifications: {
    sessionReminders: boolean;
    achievements: boolean;
    teacherFeedback: boolean;
    learningReminders: boolean;
    systemNotifications: boolean;
  };
  lastUpdated: string;
  updatedBy: string;
}

export interface AdminSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  ipAddress: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Administrator' | 'Education Coordinator' | 'Staff Lead';
  avatar: string;
  twoFactorEnabled: boolean;
  lastLogin: string;
}
