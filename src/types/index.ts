export type SubjectCode = 'MATH' | 'ENGLISH' | 'GENERAL_KNOWLEDGE' | 'LIFE_SKILLS';

export type LearningLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export type TeacherStatus = 'ACTIVE' | 'INACTIVE' | 'DISABLED';

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type BookingStatus = 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  REQUESTED: 'Requested',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export type AssignmentStatus =
  | 'DRAFT'
  | 'ASSIGNED'
  | 'SUBMITTED'
  | 'REVIEWED'
  | 'VERIFIED'
  | 'REJECTED';

export type XpReason =
  | 'ENROLLMENT'
  | 'LESSON_COMPLETE'
  | 'ONBOARDING_ASSESSMENT'
  | 'PERFECT_ASSESSMENT'
  | 'ASSIGNMENT_VERIFIED'
  | 'LEVEL_CLEAR'
  | 'ACHIEVEMENT'
  | 'STREAK_7'
  | 'STREAK_30'
  | 'OTHER';

export type NotificationType =
  | 'SYSTEM'
  | 'ASSIGNMENT'
  | 'SESSION'
  | 'ACHIEVEMENT'
  | 'XP'
  | 'MESSAGE';

export type ContentActivityType =
  | 'MULTIPLE_CHOICE'
  | 'TRUE_FALSE'
  | 'FILL_IN'
  | 'MATCH'
  | 'ORDER';

export type OptionOrder = 'FIXED' | 'RANDOM';

export const CONTENT_ACTIVITY_LABELS: Record<ContentActivityType, string> = {
  MULTIPLE_CHOICE: 'Multiple Choice',
  TRUE_FALSE: 'True / False',
  FILL_IN: 'Fill in the Blank',
  MATCH: 'Match Pairs',
  ORDER: 'Put in Order',
};

export const SUBJECT_LABELS: Record<SubjectCode, string> = {
  MATH: 'Mathematics',
  ENGLISH: 'English',
  GENERAL_KNOWLEDGE: 'General Knowledge',
  LIFE_SKILLS: 'Life Skills',
};

export const LEVEL_LABELS: Record<LearningLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export interface AdminStatsResponse {
  studentsCount: number;
  teachersCount: number;
  pendingApplicationsCount: number;
  submittedAssignmentsCount: number;
  lessonsCompletedTodayCount: number;
  totalXpAwarded: number;
  lessonsCompletedLast7DaysBySubject: Record<SubjectCode, number>;
}

export interface AdminLastActive {
  day: string;
  time: string;
}

export interface AdminStudentSummary {
  id: string;
  name: string | null;
  email: string;
  learningLevel: LearningLevel;
  totalXp: number;
  lessonsCompleted: number;
  lastActive: AdminLastActive | null;
  status: string;
}

export interface AdminStudentListResponse {
  items: AdminStudentSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface XpTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: XpReason;
  description: string | null;
  sourceId: string | null;
  eventKey: string;
  day: string;
  createdAt: string;
}

export interface AdminStudentDetailResponse {
  student: {
    id: string;
    email: string;
    name?: string | null;
    role?: UserRole;
    totalXp?: number;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
    [key: string]: unknown;
  };
  profile: {
    id?: string;
    userId?: string;
    learningLevel?: LearningLevel;
    goals?: string[];
    dailyGoalMinutes?: number;
    timezone?: string;
    onboardingAssessmentCompleted?: boolean;
    reducedMotion?: boolean;
    highContrast?: boolean;
    dyslexiaFont?: boolean;
    soundEffects?: boolean;
    captionsEnabled?: boolean;
    fontScale?: number;
    sensoryPreferences?: Record<string, unknown>;
    [key: string]: unknown;
  } | null;
  progressBySubject: Array<Record<string, unknown> | string>;
  recentXpTransactions: XpTransaction[];
  recentSessions: Array<Record<string, unknown> | string>;
  recentAttemptsSummary: Record<string, unknown>;
}

export interface AdminTeacher {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  subjects: SubjectCode[];
  status: TeacherStatus;
  qualifications: string | null;
  experienceYears?: number | null;
  isVerified: boolean;
  disabledAt?: string | null;
  disabledReason?: string | null;
  revokedAt?: string | null;
  revokedBy?: string | null;
  revokeReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTeacherListResponse {
  items: AdminTeacher[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProvisionTeacherPayload {
  email: string;
  name: string;
  subjects: SubjectCode[];
}

export interface ProvisionTeacherResponse {
  teacher: AdminTeacher;
  instructions: string;
  createdInClerk: boolean;
}

export interface RevokeTeacherPreviewResponse {
  teacherName: string | null;
  email: string;
  upcomingBookings: number;
  pendingAssignments: number;
  activeStudents: number;
}

export interface RevokeTeacherPayload {
  confirm?: boolean;
  confirmEmail?: string;
  reason?: string;
}

export interface RevokeTeacherResponse {
  revoked: boolean;
  alreadyRevoked: boolean;
  teacherId: string;
  role: UserRole;
  status: TeacherStatus;
  disabledAt?: string | null;
  disabledReason?: string | null;
  revokedAt?: string | null;
  revokedBy?: string | null;
  revokeReason?: string | null;
  revokedSessionCount: number;
  cancelledBookingsCount: number;
  notifiedStudentsCount: number;
  teacher: AdminTeacher;
}

export interface RestoreTeacherPayload {
  confirm: boolean;
  confirmEmail: string;
  reason: string;
}

export interface RestoreTeacherResponse {
  restored: boolean;
  alreadyRestored: boolean;
  teacherId: string;
  role: UserRole;
  status: TeacherStatus;
  teacher: AdminTeacher;
}

export interface DeactivateTeacherPayload {
  confirm?: boolean;
}

export interface DeactivateTeacherResponse {
  deactivated: boolean;
  teacherId: string;
  role: UserRole;
  status: TeacherStatus;
  upcomingBookingsCount: number;
}

export interface ActivateTeacherResponse {
  activated: boolean;
  teacherId: string;
  role: UserRole;
  status: TeacherStatus;
}

export interface TeacherApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  qualifications: string;
  experienceYears: number;
  subjects: SubjectCode[];
  coverNote: string | null;
  status: ApplicationStatus;
  rejectionReason: string | null;
  reviewedBy: string | null;
  createdDay: string;
  createdAt: string;
  reviewedDay: string | null;
  reviewedAt: string | null;
}

export interface AdminTeacherApplicationListResponse {
  items: TeacherApplication[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApproveTeacherApplicationResponse {
  application: TeacherApplication;
  teacher: AdminTeacher;
  alreadyApproved: boolean;
}

export interface RejectReasonPayload {
  reason: string;
}

export interface AdminAssignment {
  id: string;
  teacherId: string;
  studentId: string;
  title: string;
  description: string | null;
  subject: SubjectCode;
  level: LearningLevel;
  lessonId: string | null;
  status: AssignmentStatus;
  submissionText: string | null;
  submissionUrl: string | null;
  feedback: string | null;
  verifiedBy: string | null;
  submittedDay: string | null;
  submittedAt: string | null;
  reviewedDay: string | null;
  reviewedAt: string | null;
  student: {
    id?: string;
    name?: string | null;
    email?: string;
  } | null;
  teacher: {
    id?: string;
    name?: string | null;
    email?: string;
  } | null;
}

export interface AdminAssignmentListResponse {
  items: AdminAssignment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface VerifyAssignmentResponse {
  assignment: AdminAssignment;
  xpAwarded: boolean;
  xpAmount: number;
  alreadyVerified: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  eventKey: string | null;
  readAt: string | null;
  day: string;
  createdAt: string;
}

export interface NotificationListResponse {
  items: NotificationItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface MarkAllReadResponse {
  updatedCount: number;
}

export interface DeleteNotificationResponse {
  deleted: boolean;
  id: string;
}

export interface ContentActivity {
  id: string;
  lessonId: string;
  orderIndex: number;
  type: ContentActivityType;
  prompt: string;
  topic: string;
  hint: string | null;
  explanation: string | null;
  tip: string | null;
  payload: Record<string, unknown>;
  optionOrder: OptionOrder;
  isActive: boolean;
  version: number;
}

export interface AdminContentLessonListItem {
  id: string;
  subject: SubjectCode;
  level: LearningLevel;
  orderIndex: number;
  title: string;
  description: string | null;
  topic: string | null;
  estimatedMinutes: number;
  isActive: boolean;
  version: number;
  activityCount: number;
  activeActivityCount: number;
  progressCount: number;
  completedCount: number;
  attemptCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminContentLessonListResponse {
  contentVersion: number;
  items: AdminContentLessonListItem[];
}

export interface AdminContentLessonDetail extends AdminContentLessonListItem {
  activities: ContentActivity[];
}

export interface CreateContentActivityPayload {
  type: ContentActivityType;
  prompt: string;
  topic: string;
  hint?: string;
  explanation?: string;
  tip?: string;
  payload: Record<string, unknown>;
  optionOrder?: OptionOrder;
  orderIndex?: number;
}

export interface UpdateContentActivityPayload {
  type?: ContentActivityType;
  prompt?: string;
  topic?: string;
  hint?: string | null;
  explanation?: string | null;
  tip?: string | null;
  payload?: Record<string, unknown>;
  optionOrder?: OptionOrder;
  orderIndex?: number;
}

export interface CreateContentLessonPayload {
  subject: SubjectCode;
  level: LearningLevel;
  title: string;
  description?: string;
  topic?: string;
  estimatedMinutes?: number;
  orderIndex?: number;
  isActive?: boolean;
  activities?: CreateContentActivityPayload[];
}

export interface UpdateContentLessonPayload {
  title?: string;
  description?: string;
  topic?: string;
  estimatedMinutes?: number;
  orderIndex?: number;
  isActive?: boolean;
}

export interface ReorderLessonsPayload {
  subject: SubjectCode;
  level: LearningLevel;
  orderedIds: string[];
}

export interface ReorderActivitiesPayload {
  orderedIds: string[];
}

export interface HardDeleteResponse {
  deleted: boolean;
  id: string;
  contentVersion: number;
}

export interface DeleteContentLessonPreview {
  title: string;
  studentsWithProgress: number;
  attemptsCount: number;
  xpEvents: number;
  canHardDelete: boolean;
}

export interface DeleteContentLessonPayload {
  confirmTitle: string;
}

export interface DeleteContentLessonResult {
  result: 'DELETED' | 'ARCHIVED';
  id: string;
  contentVersion: number;
  reason: string;
}

export interface AdminBookingParticipant {
  id: string;
  name: string | null;
  email: string;
}

export interface AdminBookingItem {
  id: string;
  teacher: AdminBookingParticipant;
  student: AdminBookingParticipant;
  subject: SubjectCode;
  day: string;
  startTime: string;
  endTime: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: BookingStatus;
  createdAt: string;
}

export interface AdminBookingListResponse {
  items: AdminBookingItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminSessionItem {
  id: string;
  teacher: AdminBookingParticipant;
  student: AdminBookingParticipant;
  subject: SubjectCode;
  day: string;
  startTime: string;
  endTime: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: BookingStatus;
  feedbackSubmitted: boolean;
  engagementScore: number | null;
  feedbackSubmittedAt: AdminLastActive | null;
}

export interface AdminSessionListResponse {
  items: AdminSessionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
