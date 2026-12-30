import { useCallback, useMemo } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import type {
  ActivateTeacherResponse,
  AdminAssignment,
  AdminAssignmentListResponse,
  AdminBookingListResponse,
  AdminContentLessonDetail,
  AdminContentLessonListResponse,
  AdminSessionListResponse,
  AdminStatsResponse,
  AdminStudentDetailResponse,
  AdminStudentListResponse,
  AdminTeacher,
  AdminTeacherApplicationListResponse,
  AdminTeacherListResponse,
  ApplicationStatus,
  ApproveTeacherApplicationResponse,
  AssignmentStatus,
  BookingStatus,
  ContentActivity,
  CreateContentActivityPayload,
  CreateContentLessonPayload,
  DeactivateTeacherPayload,
  DeactivateTeacherResponse,
  DeleteContentLessonPayload,
  DeleteContentLessonPreview,
  DeleteContentLessonResult,
  DeleteNotificationResponse,
  LearningLevel,
  MarkAllReadResponse,
  NotificationItem,
  NotificationListResponse,
  ProvisionTeacherPayload,
  ProvisionTeacherResponse,
  RejectReasonPayload,
  ReorderActivitiesPayload,
  ReorderLessonsPayload,
  RestoreTeacherPayload,
  RestoreTeacherResponse,
  RevokeTeacherPayload,
  RevokeTeacherPreviewResponse,
  RevokeTeacherResponse,
  SubjectCode,
  TeacherApplication,
  TeacherStatus,
  UnreadCountResponse,
  UpdateContentActivityPayload,
  UpdateContentLessonPayload,
  VerifyAssignmentResponse,
} from '@/types';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  isNetworkError: boolean;

  constructor(status: number, message: string, options?: { isNetworkError?: boolean }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = Boolean(options?.isNetworkError);
  }
}

export type TokenGetter = () => Promise<string | null>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiRequest<T>(
  path: string,
  getToken: TokenGetter,
  options: RequestOptions = {},
  handlers?: {
    onUnauthorized?: () => void;
    onForbidden?: () => void;
  }
): Promise<T> {
  const token = await getToken();
  if (!token) {
    handlers?.onUnauthorized?.();
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  const url = buildUrl(path, options.query);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'Unable to reach the Lumina server. Check your connection and try again.', {
      isNetworkError: true,
    });
  }

  if (response.status === 401) {
    handlers?.onUnauthorized?.();
    throw new ApiError(401, 'Your session is invalid or expired. Please sign in again.');
  }

  if (response.status === 403) {
    handlers?.onForbidden?.();
    throw new ApiError(403, 'Administrator privileges are required for this action.');
  }

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errJson = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(errJson?.message)) {
        errorMessage = errJson.message.join(', ');
      } else if (typeof errJson?.message === 'string') {
        errorMessage = errJson.message;
      }
    } catch {
      // keep generic status message when body is not JSON
    }
    throw new ApiError(response.status, errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function createAdminApi(
  getToken: TokenGetter,
  handlers?: {
    onUnauthorized?: () => void;
    onForbidden?: () => void;
  }
) {
  const req = <T,>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, getToken, options, handlers);

  return {
    getStats: () => req<AdminStatsResponse>('/admin/stats'),

    getStudents: (params?: {
      page?: number;
      limit?: number;
      search?: string;
      level?: LearningLevel;
    }) =>
      req<AdminStudentListResponse>('/admin/students', {
        query: params,
      }),

    getStudentById: (id: string) =>
      req<AdminStudentDetailResponse>(`/admin/students/${encodeURIComponent(id)}`),

    getTeachers: (params?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: TeacherStatus;
    }) =>
      req<AdminTeacherListResponse>('/admin/teachers', {
        query: params,
      }),

    getTeacherById: (id: string) =>
      req<AdminTeacher>(`/admin/teachers/${encodeURIComponent(id)}`),

    provisionTeacher: (payload: ProvisionTeacherPayload) =>
      req<ProvisionTeacherResponse>('/admin/teachers', {
        method: 'POST',
        body: payload,
      }),

    getTeacherRevokePreview: (id: string) =>
      req<RevokeTeacherPreviewResponse>(`/admin/teachers/${encodeURIComponent(id)}/revoke-preview`),

    revokeTeacher: (id: string, payload?: RevokeTeacherPayload) =>
      req<RevokeTeacherResponse>(`/admin/teachers/${encodeURIComponent(id)}/revoke`, {
        method: 'POST',
        body: payload ?? {},
      }),

    restoreTeacher: (id: string, payload: RestoreTeacherPayload) =>
      req<RestoreTeacherResponse>(`/admin/teachers/${encodeURIComponent(id)}/restore`, {
        method: 'POST',
        body: payload,
      }),

    deactivateTeacher: (id: string, payload?: DeactivateTeacherPayload) =>
      req<DeactivateTeacherResponse>(`/admin/teachers/${encodeURIComponent(id)}/deactivate`, {
        method: 'POST',
        body: payload ?? {},
      }),

    activateTeacher: (id: string) =>
      req<ActivateTeacherResponse>(`/admin/teachers/${encodeURIComponent(id)}/activate`, {
        method: 'POST',
      }),

    getTeacherApplications: (params?: {
      page?: number;
      limit?: number;
      status?: ApplicationStatus;
    }) =>
      req<AdminTeacherApplicationListResponse>('/admin/teacher-applications', {
        query: params,
      }),

    approveTeacherApplication: (id: string) =>
      req<ApproveTeacherApplicationResponse>(
        `/admin/teacher-applications/${encodeURIComponent(id)}/approve`,
        { method: 'POST' }
      ),

    rejectTeacherApplication: (id: string, payload: RejectReasonPayload) =>
      req<TeacherApplication>(
        `/admin/teacher-applications/${encodeURIComponent(id)}/reject`,
        {
          method: 'POST',
          body: payload,
        }
      ),

    getAssignments: (params?: {
      page?: number;
      limit?: number;
      status?: AssignmentStatus;
    }) =>
      req<AdminAssignmentListResponse>('/admin/assignments', {
        query: params,
      }),

    getAssignmentById: (id: string) =>
      req<AdminAssignment>(`/admin/assignments/${encodeURIComponent(id)}`),

    verifyAssignment: (id: string) =>
      req<VerifyAssignmentResponse>(
        `/admin/assignments/${encodeURIComponent(id)}/verify`,
        { method: 'POST' }
      ),

    rejectAssignment: (id: string, payload: RejectReasonPayload) =>
      req<AdminAssignment>(
        `/admin/assignments/${encodeURIComponent(id)}/reject`,
        {
          method: 'POST',
          body: payload,
        }
      ),

    getNotifications: (params?: {
      unread?: boolean;
      limit?: number;
      cursor?: string;
    }) =>
      req<NotificationListResponse>('/notifications', {
        query: params,
      }),

    getUnreadNotificationCount: () =>
      req<UnreadCountResponse>('/notifications/unread-count'),

    markNotificationRead: (id: string) =>
      req<NotificationItem>(`/notifications/${encodeURIComponent(id)}/read`, {
        method: 'PATCH',
        body: { readAt: new Date().toISOString() },
      }),

    markAllNotificationsRead: () =>
      req<MarkAllReadResponse>('/notifications/mark-all-read', {
        method: 'POST',
      }),

    deleteNotification: (id: string) =>
      req<DeleteNotificationResponse>(`/notifications/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),

    getContentLessons: (params?: { subject?: SubjectCode; level?: LearningLevel }) =>
      req<AdminContentLessonListResponse>('/admin/content/lessons', {
        query: params,
      }),

    createContentLesson: (payload: CreateContentLessonPayload) =>
      req<AdminContentLessonDetail>('/admin/content/lessons', {
        method: 'POST',
        body: payload,
      }),

    reorderContentLessons: (payload: ReorderLessonsPayload) =>
      req<AdminContentLessonListResponse>('/admin/content/lessons/reorder', {
        method: 'POST',
        body: payload,
      }),

    getContentLessonById: (id: string) =>
      req<AdminContentLessonDetail>(`/admin/content/lessons/${encodeURIComponent(id)}`),

    getLessonDeletePreview: (id: string) =>
      req<DeleteContentLessonPreview>(
        `/admin/content/lessons/${encodeURIComponent(id)}/delete-preview`
      ),

    deleteContentLesson: (id: string, payload: DeleteContentLessonPayload) =>
      req<DeleteContentLessonResult>(
        `/admin/content/lessons/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          body: payload,
        }
      ),

    updateContentLesson: (id: string, payload: UpdateContentLessonPayload) =>
      req<AdminContentLessonDetail>(`/admin/content/lessons/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: payload,
      }),

    archiveContentLesson: (id: string) =>
      req<AdminContentLessonDetail>(`/admin/content/lessons/${encodeURIComponent(id)}/archive`, {
        method: 'POST',
      }),

    restoreContentLesson: (id: string) =>
      req<AdminContentLessonDetail>(`/admin/content/lessons/${encodeURIComponent(id)}/restore`, {
        method: 'POST',
      }),

    reorderLessonActivities: (lessonId: string, payload: ReorderActivitiesPayload) =>
      req<AdminContentLessonDetail>(`/admin/content/lessons/${encodeURIComponent(lessonId)}/reorder`, {
        method: 'POST',
        body: payload,
      }),

    createLessonActivity: (lessonId: string, payload: CreateContentActivityPayload) =>
      req<ContentActivity>(`/admin/content/lessons/${encodeURIComponent(lessonId)}/activities`, {
        method: 'POST',
        body: payload,
      }),

    updateContentActivity: (id: string, payload: UpdateContentActivityPayload) =>
      req<ContentActivity>(`/admin/content/activities/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: payload,
      }),

    archiveContentActivity: (id: string) =>
      req<ContentActivity>(`/admin/content/activities/${encodeURIComponent(id)}/archive`, {
        method: 'POST',
      }),

    restoreContentActivity: (id: string) =>
      req<ContentActivity>(`/admin/content/activities/${encodeURIComponent(id)}/restore`, {
        method: 'POST',
      }),

    getBookings: (params?: {
      page?: number;
      limit?: number;
      status?: BookingStatus;
      teacherId?: string;
      fromDay?: string;
      toDay?: string;
    }) =>
      req<AdminBookingListResponse>('/admin/bookings', {
        query: params,
      }),

    getSessions: (params?: {
      page?: number;
      limit?: number;
      teacherId?: string;
      fromDay?: string;
      toDay?: string;
    }) =>
      req<AdminSessionListResponse>('/admin/sessions', {
        query: params,
      }),
  };
}

export function useAdminApi() {
  const { getToken } = useAuth();
  const router = useRouter();

  const onUnauthorized = useCallback(() => {
    router.replace('/admin/login');
  }, [router]);

  const onForbidden = useCallback(() => {
    router.replace('/admin/permission-denied');
  }, [router]);

  return useMemo(
    () =>
      createAdminApi(() => getToken(), {
        onUnauthorized,
        onForbidden,
      }),
    [getToken, onUnauthorized, onForbidden]
  );
}
