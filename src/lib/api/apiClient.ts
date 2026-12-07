import { 
  mockStudents, 
  mockTeachers, 
  mockTeacherApplications, 
  mockSubjects, 
  mockTopics, 
  mockActivities, 
  mockQuestions, 
  mockAssessments, 
  mockBookings, 
  mockSessions, 
  mockAIRecommendations, 
  mockNotifications, 
  mockMobileAppSettings, 
  mockAdminSessions, 
  mockAdminUser, 
  mockDashboardMetrics, 
  mockPlatformActivityData, 
  mockStudentProgressDistribution, 
  mockSubjectPerformance, 
  mockActivityCompletionData 
} from '@/lib/mock-data/mockData';

import { 
  Student, 
  Teacher, 
  TeacherApplication, 
  Subject, 
  Topic, 
  LearningActivity, 
  Assessment, 
  Booking, 
  Session, 
  AIRecommendationItem, 
  NotificationItem, 
  MobileAppSettings, 
  AdminSession, 
  AdminUser 
} from '@/types';

// In-memory runtime state clone (simulating live database table state)
let studentsState: Student[] = [...mockStudents];
let teachersState: Teacher[] = [...mockTeachers];
let applicationsState: TeacherApplication[] = [...mockTeacherApplications];
let subjectsState: Subject[] = [...mockSubjects];
let topicsState: Topic[] = [...mockTopics];
let activitiesState: LearningActivity[] = [...mockActivities];
let assessmentsState: Assessment[] = [...mockAssessments];
let bookingsState: Booking[] = [...mockBookings];
let sessionsState: Session[] = [...mockSessions];
let recommendationsState: AIRecommendationItem[] = [...mockAIRecommendations];
let notificationsState: NotificationItem[] = [...mockNotifications];
let appSettingsState: MobileAppSettings = { ...mockMobileAppSettings };
let adminSessionsState: AdminSession[] = [...mockAdminSessions];
let adminUserState: AdminUser = { ...mockAdminUser };

const delay = (ms: number = 150) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Base API Client configured for FastAPI / Supabase PostgreSQL readiness.
 * Supports configurable API_URL or falls back to in-memory store.
 */
export const apiClient = {
  get: async <T>(endpoint: string): Promise<T> => {
    // In production with FastAPI:
    // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`);
    // return res.json();
    await delay(120);
    return null as unknown as T;
  }
};

// Students Service
export const studentsService = {
  getAll: async (): Promise<Student[]> => {
    await delay(150);
    return [...studentsState];
  },
  getById: async (id: string): Promise<Student | undefined> => {
    await delay(120);
    return studentsState.find((s) => s.id === id);
  },
  updateStatus: async (id: string, status: Student['status']): Promise<Student> => {
    await delay(200);
    const index = studentsState.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Student not found');
    studentsState[index] = { ...studentsState[index], status };
    return studentsState[index];
  },
  delete: async (id: string): Promise<boolean> => {
    await delay(250);
    studentsState = studentsState.filter((s) => s.id !== id);
    return true;
  }
};

// Teachers Service
export const teachersService = {
  getAll: async (): Promise<Teacher[]> => {
    await delay(150);
    return [...teachersState];
  },
  getById: async (id: string): Promise<Teacher | undefined> => {
    await delay(120);
    return teachersState.find((t) => t.id === id);
  },
  updateStatus: async (id: string, status: Teacher['status']): Promise<Teacher> => {
    await delay(200);
    const index = teachersState.findIndex((t) => t.id === id);
    if (index === -1) throw new Error('Teacher not found');
    teachersState[index] = { ...teachersState[index], status };
    return teachersState[index];
  },
  delete: async (id: string): Promise<boolean> => {
    await delay(250);
    teachersState = teachersState.filter((t) => t.id !== id);
    return true;
  }
};

// Teacher Applications Service
export const applicationsService = {
  getAll: async (): Promise<TeacherApplication[]> => {
    await delay(150);
    return [...applicationsState];
  },
  approve: async (id: string): Promise<TeacherApplication> => {
    await delay(250);
    const index = applicationsState.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Application not found');
    applicationsState[index] = {
      ...applicationsState[index],
      status: 'approved',
      reviewedBy: adminUserState.name,
      reviewedAt: new Date().toISOString().split('T')[0],
    };
    return applicationsState[index];
  },
  reject: async (id: string, reason?: string): Promise<TeacherApplication> => {
    await delay(250);
    const index = applicationsState.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Application not found');
    applicationsState[index] = {
      ...applicationsState[index],
      status: 'rejected',
      rejectionReason: reason || 'Application did not meet current clinical criteria.',
      reviewedBy: adminUserState.name,
      reviewedAt: new Date().toISOString().split('T')[0],
    };
    return applicationsState[index];
  }
};

// Learning Content Service
export const contentService = {
  getSubjects: async (): Promise<Subject[]> => {
    await delay(100);
    return [...subjectsState];
  },
  toggleSubject: async (id: string, isEnabled: boolean): Promise<Subject> => {
    await delay(150);
    const index = subjectsState.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Subject not found');
    subjectsState[index] = { ...subjectsState[index], isEnabled };
    return subjectsState[index];
  },
  getTopics: async (subjectId?: string): Promise<Topic[]> => {
    await delay(100);
    if (subjectId) {
      return topicsState.filter((t) => t.subjectId === subjectId);
    }
    return [...topicsState];
  },
  createTopic: async (topicData: Omit<Topic, 'id'>): Promise<Topic> => {
    await delay(200);
    const newTopic: Topic = {
      ...topicData,
      id: `top-${Date.now()}`,
    };
    topicsState.unshift(newTopic);
    return newTopic;
  },
  getActivities: async (): Promise<LearningActivity[]> => {
    await delay(150);
    return [...activitiesState];
  },
  createActivity: async (activityData: Omit<LearningActivity, 'id' | 'createdAt'>): Promise<LearningActivity> => {
    await delay(250);
    const newActivity: LearningActivity = {
      ...activityData,
      id: `act-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    activitiesState.unshift(newActivity);
    return newActivity;
  },
  deleteActivity: async (id: string): Promise<boolean> => {
    await delay(200);
    activitiesState = activitiesState.filter((a) => a.id !== id);
    return true;
  },
  getAssessments: async (): Promise<Assessment[]> => {
    await delay(150);
    return [...assessmentsState];
  },
  duplicateAssessment: async (id: string): Promise<Assessment> => {
    await delay(200);
    const source = assessmentsState.find((a) => a.id === id);
    if (!source) throw new Error('Assessment not found');
    const duplicate: Assessment = {
      ...source,
      id: `ass-${Date.now()}`,
      title: `${source.title} (Copy)`,
      createdDate: new Date().toISOString().split('T')[0],
      status: 'draft',
    };
    assessmentsState.unshift(duplicate);
    return duplicate;
  },
  deleteAssessment: async (id: string): Promise<boolean> => {
    await delay(200);
    assessmentsState = assessmentsState.filter((a) => a.id !== id);
    return true;
  }
};

// Bookings and Sessions Service
export const sessionsService = {
  getBookings: async (): Promise<Booking[]> => {
    await delay(150);
    return [...bookingsState];
  },
  getSessions: async (): Promise<Session[]> => {
    await delay(150);
    return [...sessionsState];
  },
  updateBookingStatus: async (id: string, status: Booking['status']): Promise<Booking> => {
    await delay(200);
    const index = bookingsState.findIndex((b) => b.id === id);
    if (index === -1) throw new Error('Booking not found');
    bookingsState[index] = { ...bookingsState[index], status };
    return bookingsState[index];
  }
};

// AI Recommendations Service
export const aiService = {
  getRecommendations: async (): Promise<AIRecommendationItem[]> => {
    await delay(150);
    return [...recommendationsState];
  },
  updateStatus: async (id: string, status: AIRecommendationItem['status']): Promise<AIRecommendationItem> => {
    await delay(200);
    const index = recommendationsState.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Recommendation not found');
    recommendationsState[index] = { ...recommendationsState[index], status };
    return recommendationsState[index];
  }
};

// Reports Service
export const reportsService = {
  getMetrics: async () => {
    await delay(100);
    return {
      metrics: mockDashboardMetrics,
      platformActivity: mockPlatformActivityData,
      progressDistribution: mockStudentProgressDistribution,
      subjectPerformance: mockSubjectPerformance,
      activityCompletion: mockActivityCompletionData,
    };
  }
};

// App Settings Service (Mobile App Remote Configuration)
export const settingsService = {
  getMobileSettings: async (): Promise<MobileAppSettings> => {
    await delay(150);
    return { ...appSettingsState };
  },
  saveMobileSettings: async (settings: Partial<MobileAppSettings>): Promise<MobileAppSettings> => {
    // Simulating FastAPI PUT /api/v1/app-settings to Supabase
    await delay(450);
    appSettingsState = {
      ...appSettingsState,
      ...settings,
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      updatedBy: adminUserState.name,
    };
    return { ...appSettingsState };
  },
  getAdminSessions: async (): Promise<AdminSession[]> => {
    await delay(100);
    return [...adminSessionsState];
  },
  terminateSession: async (id: string): Promise<boolean> => {
    await delay(200);
    adminSessionsState = adminSessionsState.filter((s) => s.id !== id);
    return true;
  },
  getAdminUser: async (): Promise<AdminUser> => {
    await delay(100);
    return { ...adminUserState };
  },
  updateAdminProfile: async (name: string, email: string): Promise<AdminUser> => {
    await delay(250);
    adminUserState = { ...adminUserState, name, email };
    return { ...adminUserState };
  }
};

// Notifications Service
export const notificationsService = {
  getAll: async (): Promise<NotificationItem[]> => {
    await delay(120);
    return [...notificationsState];
  },
  markAsRead: async (id: string): Promise<void> => {
    await delay(100);
    const notif = notificationsState.find((n) => n.id === id);
    if (notif) notif.status = 'read';
  },
  markAllAsRead: async (): Promise<void> => {
    await delay(150);
    notificationsState = notificationsState.map((n) => ({ ...n, status: 'read' }));
  }
};
