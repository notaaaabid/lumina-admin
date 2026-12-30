'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Pencil,
  Archive,
  RotateCcw,
  Users,
  CheckCircle2,
  BookOpen,
  X,
  AlertCircle,
  Save,
  Shuffle,
  ListOrdered,
  Trash2
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { QuestionEditorModal, type QuestionSaveData } from '@/components/questions/QuestionEditorModal';
import { moveArrayItem } from '@/components/questions/questionPayload';
import { useToast } from '@/context/ToastContext';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  CONTENT_ACTIVITY_LABELS,
  LEVEL_LABELS,
  SUBJECT_LABELS,
  type AdminContentLessonDetail,
  type AdminContentLessonListItem,
  type ContentActivity,
  type DeleteContentLessonPreview,
  type LearningLevel,
  type SubjectCode,
} from '@/types';

const LEVELS: LearningLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const SUBJECTS: SubjectCode[] = ['MATH', 'ENGLISH', 'GENERAL_KNOWLEDGE', 'LIFE_SKILLS'];
const REFRESH_NOTE = 'Students see this the next time their app refreshes.';

type PendingNavigation =
  | { type: 'level'; value: LearningLevel }
  | { type: 'subject'; value: SubjectCode }
  | { type: 'lesson'; value: string };

type ArchiveTarget =
  | { kind: 'lesson'; lesson: AdminContentLessonDetail }
  | { kind: 'activity'; activity: ContentActivity };

export default function QuestionsPage() {
  const api = useAdminApi();
  const { showToast } = useToast();

  // Master lesson catalog state
  const [lessons, setLessons] = useState<AdminContentLessonListItem[]>([]);
  const [contentVersion, setContentVersion] = useState<number | null>(null);
  const [isLessonsLoading, setIsLessonsLoading] = useState(true);
  const [lessonsError, setLessonsError] = useState<string | null>(null);

  // Filters & selection
  const [activeLevel, setActiveLevel] = useState<LearningLevel>('BEGINNER');
  const [activeSubject, setActiveSubject] = useState<SubjectCode>('MATH');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // Lesson detail state
  const [lessonDetail, setLessonDetail] = useState<AdminContentLessonDetail | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Lesson title edit state
  const [titleDraft, setTitleDraft] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  // Reorder & restore busy state
  const [isReorderingActivities, setIsReorderingActivities] = useState(false);
  const [restoringTargetId, setRestoringTargetId] = useState<string | null>(null);

  // Archive confirmation modal state
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  // Delete lesson modal state
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<AdminContentLessonDetail | null>(null);
  const [deletePreview, setDeletePreview] = useState<DeleteContentLessonPreview | null>(null);
  const [isDeletePreviewLoading, setIsDeletePreviewLoading] = useState(false);
  const [deletePreviewError, setDeletePreviewError] = useState<string | null>(null);
  const [deletePreviewRetrySeed, setDeletePreviewRetrySeed] = useState(0);
  const [deleteTitleInput, setDeleteTitleInput] = useState('');
  const [deleteSubmitError, setDeleteSubmitError] = useState<string | null>(null);
  const [isDeletingLesson, setIsDeletingLesson] = useState(false);

  // Add lesson modal state
  const [isAddLessonOpen, setIsAddLessonOpen] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonTopic, setNewLessonTopic] = useState('');
  const [newLessonMinutes, setNewLessonMinutes] = useState('5');
  const [newLessonDescription, setNewLessonDescription] = useState('');
  const [addLessonError, setAddLessonError] = useState<string | null>(null);
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [isDiscardNewLessonOpen, setIsDiscardNewLessonOpen] = useState(false);

  // Question editor modal state
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ContentActivity | null>(null);
  const [questionSaveError, setQuestionSaveError] = useState<string | null>(null);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);

  // Unsaved title switch warning
  const [pendingNav, setPendingNav] = useState<PendingNavigation | null>(null);

  const loadAllLessons = useCallback(async () => {
    setIsLessonsLoading(true);
    setLessonsError(null);
    try {
      const res = await api.getContentLessons();
      setLessons(res.items);
      setContentVersion(res.contentVersion);
    } catch (err) {
      setLessonsError(
        err instanceof ApiError ? err.message : 'Unable to load lessons.'
      );
    } finally {
      setIsLessonsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getContentLessons();
        if (cancelled) return;
        setLessons(res.items);
        setContentVersion(res.contentVersion);
        setLessonsError(null);
      } catch (err) {
        if (cancelled) return;
        setLessonsError(
          err instanceof ApiError ? err.message : 'Unable to load lessons.'
        );
      } finally {
        if (!cancelled) {
          setIsLessonsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const bucketLessons = useMemo(() => {
    return lessons
      .filter((l) => l.level === activeLevel && l.subject === activeSubject)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }, [lessons, activeLevel, activeSubject]);

  const levelCounts = useMemo(() => {
    const counts: Record<LearningLevel, number> = {
      BEGINNER: 0,
      INTERMEDIATE: 0,
      ADVANCED: 0,
    };
    for (const lesson of lessons) {
      counts[lesson.level] += 1;
    }
    return counts;
  }, [lessons]);

  const subjectCountsInLevel = useMemo(() => {
    const counts: Record<SubjectCode, number> = {
      MATH: 0,
      ENGLISH: 0,
      GENERAL_KNOWLEDGE: 0,
      LIFE_SKILLS: 0,
    };
    for (const lesson of lessons) {
      if (lesson.level === activeLevel) {
        counts[lesson.subject] += 1;
      }
    }
    return counts;
  }, [lessons, activeLevel]);

  // Keep selectedLessonId aligned with active (level, subject) bucket
  const effectiveSelectedId = useMemo(() => {
    if (bucketLessons.length === 0) return null;
    if (selectedLessonId && bucketLessons.some((l) => l.id === selectedLessonId)) {
      return selectedLessonId;
    }
    return bucketLessons[0].id;
  }, [bucketLessons, selectedLessonId]);

  const loadLessonDetail = useCallback(
    async (lessonId: string) => {
      setIsDetailLoading(true);
      setDetailError(null);
      try {
        const detail = await api.getContentLessonById(lessonId);
        setLessonDetail(detail);
        setTitleDraft(detail.title);
        setTitleError(null);
      } catch (err) {
        setDetailError(
          err instanceof ApiError ? err.message : 'Unable to load lesson detail.'
        );
      } finally {
        setIsDetailLoading(false);
      }
    },
    [api]
  );

  useEffect(() => {
    if (!effectiveSelectedId) return;

    let cancelled = false;
    (async () => {
      try {
        const detail = await api.getContentLessonById(effectiveSelectedId);
        if (cancelled) return;
        setLessonDetail(detail);
        setTitleDraft(detail.title);
        setTitleError(null);
        setDetailError(null);
      } catch (err) {
        if (cancelled) return;
        setDetailError(
          err instanceof ApiError ? err.message : 'Unable to load lesson detail.'
        );
      } finally {
        if (!cancelled) {
          setIsDetailLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api, effectiveSelectedId]);

  const effectiveDetailLoading =
    isDetailLoading ||
    (Boolean(effectiveSelectedId) &&
      lessonDetail?.id !== effectiveSelectedId &&
      !detailError);

  const isTitleDirty = Boolean(
    lessonDetail && titleDraft.trim() !== lessonDetail.title.trim()
  );

  const isNewLessonDirty = Boolean(
    isAddLessonOpen &&
      (newLessonTitle.trim() !== '' ||
        newLessonTopic.trim() !== '' ||
        newLessonMinutes.trim() !== '5' ||
        newLessonDescription.trim() !== '')
  );

  // Warn browser refresh/close when unsaved title exists
  useEffect(() => {
    if (!isTitleDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isTitleDirty]);

  const applyNavigation = useCallback((nav: PendingNavigation) => {
    setDetailError(null);
    if (nav.type === 'level') {
      setActiveLevel(nav.value);
      setSelectedLessonId(null);
    } else if (nav.type === 'subject') {
      setActiveSubject(nav.value);
      setSelectedLessonId(null);
    } else {
      setSelectedLessonId(nav.value);
    }
  }, []);

  const requestNavigation = (nav: PendingNavigation) => {
    if (isSavingTitle || isReorderingActivities) return;
    if (nav.type === 'lesson' && nav.value === effectiveSelectedId) return;
    if (isTitleDirty) {
      setPendingNav(nav);
      return;
    }
    applyNavigation(nav);
  };

  const syncListSummaryFromDetail = useCallback((detail: AdminContentLessonDetail) => {
    setLessons((prev) =>
      prev.map((item) =>
        item.id === detail.id
          ? {
              ...item,
              title: detail.title,
              isActive: detail.isActive,
              orderIndex: detail.orderIndex,
              version: detail.version,
              activityCount: detail.activityCount,
              activeActivityCount: detail.activeActivityCount,
              progressCount: detail.progressCount,
              completedCount: detail.completedCount,
              attemptCount: detail.attemptCount,
              updatedAt: detail.updatedAt,
            }
          : item
      )
    );
  }, []);

  const handleSaveTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonDetail || isSavingTitle || !isTitleDirty) return;

    const trimmed = titleDraft.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      setTitleError('Lesson title must be between 3 and 120 characters.');
      return;
    }

    setIsSavingTitle(true);
    setTitleError(null);
    try {
      const updated = await api.updateContentLesson(lessonDetail.id, { title: trimmed });
      setLessonDetail(updated);
      setTitleDraft(updated.title);
      syncListSummaryFromDetail(updated);
      showToast({
        type: 'success',
        title: 'Lesson title updated',
        message: REFRESH_NOTE,
      });
    } catch (err) {
      setTitleError(
        err instanceof ApiError ? err.message : 'Unable to save lesson title.'
      );
    } finally {
      setIsSavingTitle(false);
    }
  };

  const closeAddLessonModal = useCallback(() => {
    if (isCreatingLesson) return;
    if (isNewLessonDirty) {
      setIsDiscardNewLessonOpen(true);
      return;
    }
    setIsAddLessonOpen(false);
    setAddLessonError(null);
  }, [isCreatingLesson, isNewLessonDirty]);

  const closeDeleteLessonModal = useCallback(() => {
    if (isDeletingLesson) return;
    setDeleteLessonTarget(null);
    setDeletePreview(null);
    setIsDeletePreviewLoading(false);
    setDeletePreviewError(null);
    setDeleteTitleInput('');
    setDeleteSubmitError(null);
  }, [isDeletingLesson]);

  // Fetch delete preview whenever the Delete Lesson modal opens
  useEffect(() => {
    if (!deleteLessonTarget) return;
    let cancelled = false;

    (async () => {
      try {
        const preview = await api.getLessonDeletePreview(deleteLessonTarget.id);
        if (!cancelled) {
          setDeletePreview(preview);
          setDeletePreviewError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setDeletePreviewError(
            err instanceof ApiError
              ? err.message
              : 'Unable to load deletion impact preview.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsDeletePreviewLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api, deleteLessonTarget, deletePreviewRetrySeed]);

  // Escape closes Delete Lesson modal without changes
  useEffect(() => {
    if (!deleteLessonTarget) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDeleteLessonModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteLessonTarget, closeDeleteLessonModal]);

  useEffect(() => {
    if (!isAddLessonOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (isDiscardNewLessonOpen) {
        setIsDiscardNewLessonOpen(false);
        return;
      }
      closeAddLessonModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAddLessonOpen, isDiscardNewLessonOpen, closeAddLessonModal]);

  const handleOpenAddLesson = () => {
    setNewLessonTitle('');
    setNewLessonTopic('');
    setNewLessonMinutes('5');
    setNewLessonDescription('');
    setAddLessonError(null);
    setIsAddLessonOpen(true);
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreatingLesson) return;

    const trimmedTitle = newLessonTitle.trim();
    const trimmedTopic = newLessonTopic.trim();
    const trimmedDesc = newLessonDescription.trim();
    const parsedMinutes = Number(newLessonMinutes);

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setAddLessonError('Lesson title must be between 3 and 120 characters.');
      return;
    }
    if (trimmedTopic && (trimmedTopic.length < 2 || trimmedTopic.length > 120)) {
      setAddLessonError('Topic must be between 2 and 120 characters when provided.');
      return;
    }
    if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 120) {
      setAddLessonError('Estimated minutes must be a whole number from 1 to 120.');
      return;
    }
    if (trimmedDesc.length > 500) {
      setAddLessonError('Description cannot exceed 500 characters.');
      return;
    }

    setIsCreatingLesson(true);
    setAddLessonError(null);
    try {
      const created = await api.createContentLesson({
        subject: activeSubject,
        level: activeLevel,
        title: trimmedTitle,
        topic: trimmedTopic || undefined,
        estimatedMinutes: parsedMinutes,
        description: trimmedDesc || undefined,
      });

      setIsAddLessonOpen(false);
      setSelectedLessonId(created.id);
      setLessonDetail(created);
      setTitleDraft(created.title);
      await loadAllLessons();
      showToast({
        type: 'success',
        title: 'Lesson added at the end of the level',
        message: `Add at least one active question to publish it. ${REFRESH_NOTE}`,
      });
    } catch (err) {
      setAddLessonError(
        err instanceof ApiError ? err.message : 'Could not create lesson.'
      );
    } finally {
      setIsCreatingLesson(false);
    }
  };

  const handleOpenAddQuestion = () => {
    setEditingActivity(null);
    setQuestionSaveError(null);
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditQuestion = (act: ContentActivity) => {
    setEditingActivity(act);
    setQuestionSaveError(null);
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (data: QuestionSaveData) => {
    if (!lessonDetail || isSavingQuestion) return;
    setIsSavingQuestion(true);
    setQuestionSaveError(null);

    try {
      if (editingActivity) {
        await api.updateContentActivity(editingActivity.id, data);
        showToast({
          type: 'success',
          title: 'Question updated',
          message: REFRESH_NOTE,
        });
      } else {
        await api.createLessonActivity(lessonDetail.id, data);
        showToast({
          type: 'success',
          title: 'Question added',
          message: REFRESH_NOTE,
        });
      }

      setIsQuestionModalOpen(false);
      setEditingActivity(null);
      await Promise.all([loadLessonDetail(lessonDetail.id), loadAllLessons()]);
    } catch (err) {
      setQuestionSaveError(
        err instanceof ApiError ? err.message : 'Failed to save question.'
      );
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const sortedActivities = useMemo(() => {
    if (!lessonDetail) return [];
    return [...lessonDetail.activities].sort((a, b) => a.orderIndex - b.orderIndex);
  }, [lessonDetail]);

  const handleMoveActivity = async (index: number, direction: -1 | 1) => {
    if (!lessonDetail || isReorderingActivities) return;
    const reordered = moveArrayItem(sortedActivities, index, direction);
    if (reordered === sortedActivities) return;

    setIsReorderingActivities(true);
    try {
      const updated = await api.reorderLessonActivities(lessonDetail.id, {
        orderedIds: reordered.map((a) => a.id),
      });
      setLessonDetail(updated);
      syncListSummaryFromDetail(updated);
      showToast({
        type: 'success',
        title: 'Question order saved',
        message: REFRESH_NOTE,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not reorder questions',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsReorderingActivities(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget || isArchiving) return;
    setIsArchiving(true);
    setArchiveError(null);
    try {
      if (archiveTarget.kind === 'lesson') {
        const updated = await api.archiveContentLesson(archiveTarget.lesson.id);
        setLessonDetail(updated);
        syncListSummaryFromDetail(updated);
        showToast({
          type: 'success',
          title: 'Lesson archived',
          message: REFRESH_NOTE,
        });
      } else {
        await api.archiveContentActivity(archiveTarget.activity.id);
        if (lessonDetail) {
          await Promise.all([loadLessonDetail(lessonDetail.id), loadAllLessons()]);
        }
        showToast({
          type: 'success',
          title: 'Question archived',
          message: REFRESH_NOTE,
        });
      }
      setArchiveTarget(null);
    } catch (err) {
      setArchiveError(
        err instanceof ApiError ? err.message : 'Archive request failed.'
      );
    } finally {
      setIsArchiving(false);
    }
  };

  const handleRestoreLesson = async () => {
    if (!lessonDetail || restoringTargetId) return;
    if (lessonDetail.activeActivityCount === 0) {
      showToast({
        type: 'warning',
        title: 'Add an active question first',
        message: 'A lesson requires at least 1 active question before it can be restored for students.',
      });
      return;
    }

    setRestoringTargetId(lessonDetail.id);
    try {
      const updated = await api.restoreContentLesson(lessonDetail.id);
      setLessonDetail(updated);
      syncListSummaryFromDetail(updated);
      showToast({
        type: 'success',
        title: 'Lesson restored',
        message: REFRESH_NOTE,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not restore lesson',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setRestoringTargetId(null);
    }
  };

  const handleRestoreActivity = async (activity: ContentActivity) => {
    if (!lessonDetail || restoringTargetId) return;
    setRestoringTargetId(activity.id);
    try {
      await api.restoreContentActivity(activity.id);
      await Promise.all([loadLessonDetail(lessonDetail.id), loadAllLessons()]);
      showToast({
        type: 'success',
        title: 'Question restored',
        message: REFRESH_NOTE,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not restore question',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setRestoringTargetId(null);
    }
  };

  const handleOpenDeleteLessonModal = (lesson: AdminContentLessonDetail) => {
    setDeletePreview(null);
    setDeletePreviewError(null);
    setDeleteTitleInput('');
    setDeleteSubmitError(null);
    setIsDeletePreviewLoading(true);
    setDeleteLessonTarget(lesson);
  };

  const deleteExpectedTitle = deletePreview?.title || deleteLessonTarget?.title || '';
  const isDeleteTitleMatch =
    deleteExpectedTitle.trim().length > 0 &&
    deleteTitleInput.trim() === deleteExpectedTitle.trim();
  const canConfirmDeleteLesson =
    Boolean(deleteLessonTarget) &&
    !isDeletingLesson &&
    !isDeletePreviewLoading &&
    !deletePreviewError &&
    Boolean(deletePreview) &&
    isDeleteTitleMatch;

  const handleDeleteLessonConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteLessonTarget || !canConfirmDeleteLesson || isDeletingLesson) return;

    setIsDeletingLesson(true);
    setDeleteSubmitError(null);
    try {
      const res = await api.deleteContentLesson(deleteLessonTarget.id, {
        confirmTitle: deleteTitleInput.trim(),
      });

      const resultLabel = res.result === 'DELETED' ? 'Deleted' : 'Archived';
      showToast({
        type: 'success',
        title: `Lesson ${resultLabel}`,
        message: `${
          res.result === 'DELETED'
            ? 'Permanently deleted.'
            : 'Archived and hidden from students.'
        } ${REFRESH_NOTE}`,
      });

      setLessons((prev) => prev.filter((item) => item.id !== res.id));
      setContentVersion(res.contentVersion);
      setSelectedLessonId((prev) => (prev === res.id ? null : prev));
      setLessonDetail((prev) => (prev?.id === res.id ? null : prev));

      setDeleteLessonTarget(null);
      setDeletePreview(null);
      setDeletePreviewError(null);
      setDeleteTitleInput('');
      setDeleteSubmitError(null);
    } catch (err) {
      setDeleteSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Could not delete lesson. Nothing was changed.'
      );
    } finally {
      setIsDeletingLesson(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Page Header */}
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Questions' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Questions &amp; Curriculum
              </h1>
              <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
                Browse lessons by level and subject, edit prompts, reorder questions, and preview the calm student experience.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-ink tabular-nums">
                {lessons.length} total lessons
              </span>
              {contentVersion !== null && (
                <span className="text-xs font-normal px-3 py-1.5 rounded-full bg-surface-subtle border border-border-subtle text-text-muted tabular-nums">
                  Content v{contentVersion}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Level Tabs + Subject Selector */}
        <div className="ref-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              role="tablist"
              aria-label="Select learning level"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-subtle border border-border-subtle flex-wrap w-max max-w-full"
            >
              {LEVELS.map((level) => {
                const isActive = activeLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => requestNavigation({ type: 'level', value: level })}
                    className={`px-4 py-2 rounded-full text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-ink text-text-inverse font-medium'
                        : 'text-text-muted hover:text-ink font-normal'
                    }`}
                  >
                    <span>{LEVEL_LABELS[level]}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive ? 'text-text-inverse/80' : 'text-text-muted'
                      }`}
                    >
                      ({levelCounts[level]})
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-normal text-text-muted tabular-nums">
              {bucketLessons.length} {bucketLessons.length === 1 ? 'lesson' : 'lessons'} in {LEVEL_LABELS[activeLevel]} • {SUBJECT_LABELS[activeSubject]}
            </span>
          </div>

          {/* Subject Selector inside each level tab */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Select subject">
            {SUBJECTS.map((subject) => {
              const isSelected = activeSubject === subject;
              const count = subjectCountsInLevel[subject];
              return (
                <button
                  key={subject}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => requestNavigation({ type: 'subject', value: subject })}
                  className={`p-3.5 rounded-[16px] border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-accent text-ink border-accent-border'
                      : 'bg-surface-subtle text-ink border-border-subtle hover:bg-surface-hover'
                  }`}
                >
                  <span className="text-xs font-medium truncate">
                    {SUBJECT_LABELS[subject]}
                  </span>
                  <span
                    className={`text-[11px] tabular-nums shrink-0 px-2 py-0.5 rounded-full border ${
                      isSelected
                        ? 'bg-surface text-ink border-accent-border font-medium'
                        : 'bg-surface text-text-muted border-border-subtle font-normal'
                    }`}
                  >
                    {count} {count === 1 ? 'lesson' : 'lessons'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        {isLessonsLoading ? (
          <LoadingSkeleton type="table" rows={6} />
        ) : lessonsError ? (
          <EmptyState
            variant="error"
            title="Could not load curriculum lessons"
            description={lessonsError}
            actionText="Retry"
            onAction={() => void loadAllLessons()}
          />
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left Pane: Lessons List */}
            <div className="xl:col-span-5 ref-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-medium text-ink">
                    {SUBJECT_LABELS[activeSubject]} Lessons
                  </h2>
                  <p className="text-xs font-normal text-text-muted">
                    {bucketLessons.length} {bucketLessons.length === 1 ? 'lesson' : 'lessons'} in {LEVEL_LABELS[activeLevel]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddLesson}
                  className="ref-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Add lesson</span>
                </button>
              </div>

              {bucketLessons.length === 0 ? (
                <div className="p-6 rounded-[16px] bg-surface-subtle border border-border-subtle text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-surface border border-border-subtle flex items-center justify-center mx-auto text-text-muted">
                    <BookOpen className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">No lessons yet</p>
                    <p className="text-xs text-text-muted font-normal">
                      Add the first {SUBJECT_LABELS[activeSubject]} lesson for {LEVEL_LABELS[activeLevel]}.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2" role="list" aria-label="Lessons list">
                  {bucketLessons.map((lesson) => {
                    const isSelected = lesson.id === effectiveSelectedId;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => requestNavigation({ type: 'lesson', value: lesson.id })}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`w-full text-left p-3.5 rounded-[16px] border transition-colors cursor-pointer space-y-2 ${
                          isSelected
                            ? 'bg-surface border-ink shadow-[var(--shadow-card)]'
                            : 'bg-surface-subtle/60 border-border-subtle hover:bg-surface-subtle hover:border-border-strong'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full text-[11px] font-medium flex items-center justify-center shrink-0 tabular-nums mt-0.5 ${
                                isSelected
                                  ? 'bg-ink text-text-inverse'
                                  : 'bg-surface border border-border-subtle text-ink'
                              }`}
                            >
                              {lesson.orderIndex}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ink truncate">
                                {lesson.title}
                              </p>
                              <p className="text-[11px] text-text-muted font-normal mt-0.5 tabular-nums">
                                {lesson.activeActivityCount} active question{lesson.activeActivityCount === 1 ? '' : 's'}
                                {lesson.activityCount !== lesson.activeActivityCount
                                  ? ` (${lesson.activityCount} total)`
                                  : ''}
                                {' • '}
                                {lesson.progressCount} student{lesson.progressCount === 1 ? '' : 's'}
                              </p>
                            </div>
                          </div>

                          <StatusBadge
                            status={lesson.isActive ? 'ACTIVE' : 'DISABLED'}
                            customLabel={lesson.isActive ? 'Active' : 'Archived'}
                            size="sm"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Pane: Lesson Detail */}
            <div className="xl:col-span-7">
              {!effectiveSelectedId ? (
                <EmptyState
                  title="Select or add a lesson"
                  description="Choose a lesson on the left to manage its title, questions, ordering, and archive status."
                  actionText="Add lesson"
                  onAction={handleOpenAddLesson}
                />
              ) : effectiveDetailLoading ? (
                <LoadingSkeleton type="profile" />
              ) : detailError || !lessonDetail ? (
                <EmptyState
                  variant="error"
                  title="Could not load lesson details"
                  description={detailError || 'An unexpected error occurred.'}
                  actionText="Retry"
                  onAction={() => void loadLessonDetail(effectiveSelectedId)}
                />
              ) : (
                <div className="ref-card-lg p-5 sm:p-6 space-y-5">
                  {/* Lesson Title Edit + Archive/Restore Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-divider">
                    <form onSubmit={handleSaveTitle} className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <label htmlFor="lesson-title-input" className="text-xs font-normal text-text-muted">
                          Lesson #{lessonDetail.orderIndex} title
                        </label>
                        <StatusBadge
                          status={lessonDetail.isActive ? 'ACTIVE' : 'DISABLED'}
                          customLabel={lessonDetail.isActive ? 'Active' : 'Archived'}
                          size="sm"
                        />
                        {isTitleDirty && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning-light text-warning-text border border-warning-border">
                            Unsaved title
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          id="lesson-title-input"
                          type="text"
                          minLength={3}
                          maxLength={120}
                          disabled={isSavingTitle}
                          value={titleDraft}
                          onChange={(e) => {
                            setTitleDraft(e.target.value);
                            if (titleError) setTitleError(null);
                          }}
                          className="flex-1 px-3.5 py-2 ref-input text-sm"
                        />
                        <button
                          type="submit"
                          disabled={!isTitleDirty || isSavingTitle}
                          className="ref-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{isSavingTitle ? 'Saving...' : 'Save title'}</span>
                        </button>
                      </div>

                      {titleError && (
                        <p role="alert" className="text-xs text-danger-text font-normal">
                          {titleError}
                        </p>
                      )}
                    </form>

                    <div className="flex items-center gap-2 shrink-0 sm:pt-6 flex-wrap">
                      {lessonDetail.isActive ? (
                        <button
                          type="button"
                          onClick={() => {
                            setArchiveError(null);
                            setArchiveTarget({ kind: 'lesson', lesson: lessonDetail });
                          }}
                          disabled={isArchiving || isDeletingLesson}
                          className="ref-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                        >
                          <Archive className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>Archive lesson</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRestoreLesson()}
                          disabled={restoringTargetId === lessonDetail.id || isDeletingLesson}
                          className="ref-btn-success px-4 py-2 text-xs inline-flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>
                            {restoringTargetId === lessonDetail.id ? 'Restoring...' : 'Restore lesson'}
                          </span>
                        </button>
                      )}

                      <div className="pl-2.5 ml-1 border-l border-border-subtle flex items-center">
                        <button
                          type="button"
                          onClick={() => handleOpenDeleteLessonModal(lessonDetail)}
                          disabled={isDeletingLesson || isSavingTitle || isArchiving}
                          className="ref-btn-danger px-4 py-2 text-xs inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>Delete lesson</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Student Progress Notice */}
                  <div className="p-3.5 rounded-[16px] bg-surface-subtle border border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 text-ink">
                      <Users className="w-4 h-4 text-text-muted shrink-0" strokeWidth={1.6} />
                      <span className="font-medium tabular-nums">
                        {lessonDetail.progressCount} student{lessonDetail.progressCount === 1 ? '' : 's'} have progress on this lesson
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-text-muted tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success-text" strokeWidth={1.6} />
                        {lessonDetail.completedCount} completed
                      </span>
                      <span>{lessonDetail.attemptCount} attempts</span>
                      <span>Est. {lessonDetail.estimatedMinutes} min</span>
                    </div>
                  </div>

                  {!lessonDetail.isActive && lessonDetail.activeActivityCount === 0 && (
                    <div className="p-3.5 rounded-[16px] bg-warning-light border border-warning-border text-xs text-warning-text font-normal">
                      This lesson currently has 0 active questions. Add or restore at least 1 active question before restoring it for students.
                    </div>
                  )}

                  {/* Questions List Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-medium text-ink">
                        Questions ({sortedActivities.length})
                      </h3>
                      <p className="text-xs font-normal text-text-muted">
                        Use the up and down controls to adjust question order.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddQuestion}
                      className="ref-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Add question</span>
                    </button>
                  </div>

                  {/* Ordered Questions List */}
                  {sortedActivities.length === 0 ? (
                    <div className="p-8 rounded-[16px] bg-surface-subtle border border-border-subtle text-center space-y-2">
                      <p className="text-sm font-medium text-ink">No questions in this lesson yet</p>
                      <p className="text-xs text-text-muted font-normal">
                        Add your first question to build this lesson.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {sortedActivities.map((act, idx) => {
                        const isLastActiveQuestion =
                          lessonDetail.isActive &&
                          act.isActive &&
                          lessonDetail.activeActivityCount <= 1;

                        return (
                          <div
                            key={act.id}
                            className={`p-4 rounded-[16px] border transition-colors space-y-3 ${
                              act.isActive
                                ? 'bg-surface border-border-subtle'
                                : 'bg-surface-subtle/70 border-border-subtle'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0 flex-1">
                                <span className="w-7 h-7 rounded-full bg-surface-subtle border border-border-subtle text-xs font-semibold text-ink flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                                  {idx + 1}
                                </span>
                                <div className="space-y-1.5 min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border-subtle text-ink">
                                      {CONTENT_ACTIVITY_LABELS[act.type]}
                                    </span>
                                    <span className="text-[11px] font-normal px-2.5 py-0.5 rounded-full bg-surface border border-border-subtle text-text-muted">
                                      {act.topic}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-normal px-2 py-0.5 rounded-full bg-surface border border-border-subtle text-text-muted">
                                      {act.optionOrder === 'RANDOM' ? (
                                        <>
                                          <Shuffle className="w-3 h-3" />
                                          <span>Random</span>
                                        </>
                                      ) : (
                                        <>
                                          <ListOrdered className="w-3 h-3" />
                                          <span>Fixed</span>
                                        </>
                                      )}
                                    </span>
                                    <StatusBadge
                                      status={act.isActive ? 'ACTIVE' : 'DISABLED'}
                                      customLabel={act.isActive ? 'Active' : 'Archived'}
                                      size="sm"
                                    />
                                  </div>

                                  <p className="text-sm font-medium text-ink leading-snug">
                                    {act.prompt}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => void handleMoveActivity(idx, -1)}
                                  disabled={idx === 0 || isReorderingActivities}
                                  aria-label={`Move question ${idx + 1} up`}
                                  title="Move up"
                                  className="ref-btn-secondary p-2"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleMoveActivity(idx, 1)}
                                  disabled={idx === sortedActivities.length - 1 || isReorderingActivities}
                                  aria-label={`Move question ${idx + 1} down`}
                                  title="Move down"
                                  className="ref-btn-secondary p-2"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditQuestion(act)}
                                  className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                >
                                  <Pencil className="w-3.5 h-3.5" strokeWidth={1.6} />
                                  <span>Edit</span>
                                </button>

                                {act.isActive ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setArchiveError(null);
                                      setArchiveTarget({ kind: 'activity', activity: act });
                                    }}
                                    disabled={isArchiving || isLastActiveQuestion}
                                    title={
                                      isLastActiveQuestion
                                        ? 'An active lesson needs at least one active question'
                                        : 'Archive question'
                                    }
                                    className="ref-btn-danger px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                  >
                                    <Archive className="w-3.5 h-3.5" strokeWidth={1.6} />
                                    <span>Archive</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => void handleRestoreActivity(act)}
                                    disabled={restoringTargetId === act.id}
                                    className="ref-btn-success px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                                    <span>
                                      {restoringTargetId === act.id ? 'Restoring...' : 'Restore'}
                                    </span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Lesson Modal */}
      {isAddLessonOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lesson-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 sm:p-7 max-w-md w-full space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-center justify-between border-b border-divider pb-3">
              <div>
                <h3 id="add-lesson-modal-title" className="text-lg font-medium text-ink">
                  Add Lesson
                </h3>
                <p className="text-xs text-text-muted font-normal mt-0.5">
                  Added at the end of {LEVEL_LABELS[activeLevel]} • {SUBJECT_LABELS[activeSubject]}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAddLessonModal}
                disabled={isCreatingLesson}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-4">
              <div>
                <label htmlFor="new-lesson-title" className="block text-xs font-normal text-text-muted mb-1.5">
                  Lesson title (3–120 chars)
                </label>
                <input
                  id="new-lesson-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  disabled={isCreatingLesson}
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="e.g. Counting by Tens"
                  className="w-full px-3.5 py-2.5 ref-input text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-lesson-topic" className="block text-xs font-normal text-text-muted mb-1.5">
                    Topic (optional, 2–120 chars)
                  </label>
                  <input
                    id="new-lesson-topic"
                    type="text"
                    maxLength={120}
                    disabled={isCreatingLesson}
                    value={newLessonTopic}
                    onChange={(e) => setNewLessonTopic(e.target.value)}
                    placeholder="e.g. place-value"
                    className="w-full px-3.5 py-2.5 ref-input text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="new-lesson-minutes" className="block text-xs font-normal text-text-muted mb-1.5">
                    Estimated minutes (1–120)
                  </label>
                  <input
                    id="new-lesson-minutes"
                    type="number"
                    min={1}
                    max={120}
                    disabled={isCreatingLesson}
                    value={newLessonMinutes}
                    onChange={(e) => setNewLessonMinutes(e.target.value)}
                    className="w-full px-3.5 py-2.5 ref-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-lesson-description" className="block text-xs font-normal text-text-muted mb-1.5">
                  Description (optional, max 500 chars)
                </label>
                <textarea
                  id="new-lesson-description"
                  rows={2}
                  maxLength={500}
                  disabled={isCreatingLesson}
                  value={newLessonDescription}
                  onChange={(e) => setNewLessonDescription(e.target.value)}
                  placeholder="Brief overview for faculty..."
                  className="w-full px-3.5 py-2.5 ref-input text-xs resize-none"
                />
              </div>

              {addLessonError && (
                <div
                  role="alert"
                  className="p-3 rounded-[12px] bg-danger-light border border-danger-border flex items-center gap-2 text-xs text-danger-text"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{addLessonError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeAddLessonModal}
                  disabled={isCreatingLesson}
                  className="ref-btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingLesson}
                  className="ref-btn-primary px-5 py-2 text-xs"
                >
                  {isCreatingLesson ? 'Creating...' : 'Create lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Question Editor Modal with Live Preview */}
      {isQuestionModalOpen && (
        <QuestionEditorModal
          key={editingActivity?.id || 'new-question'}
          isOpen={isQuestionModalOpen}
          activity={editingActivity}
          existingActivities={sortedActivities}
          defaultTopic={lessonDetail?.topic}
          isSaving={isSavingQuestion}
          serverError={questionSaveError}
          onClose={() => {
            setIsQuestionModalOpen(false);
            setEditingActivity(null);
            setQuestionSaveError(null);
          }}
          onSave={handleSaveQuestion}
        />
      )}

      {/* Archive Confirmation Modal (Lesson or Question) */}
      <ConfirmationModal
        isOpen={Boolean(archiveTarget)}
        onClose={() => {
          if (isArchiving) return;
          setArchiveTarget(null);
          setArchiveError(null);
        }}
        onConfirm={() => void handleConfirmArchive()}
        title={
          archiveTarget?.kind === 'lesson'
            ? 'Archive lesson?'
            : 'Archive question?'
        }
        message={
          archiveError
            ? `Error: ${archiveError}`
            : archiveTarget?.kind === 'lesson'
              ? `${archiveTarget.lesson.progressCount} student(s) currently have progress on "${archiveTarget.lesson.title}" (${archiveTarget.lesson.completedCount} completed). Archiving hides this lesson from students while preserving existing progress.`
              : `This will archive "${archiveTarget?.activity.prompt}" so students no longer see it when opening this lesson. Existing attempt history is preserved.`
        }
        confirmText={
          archiveTarget?.kind === 'lesson' ? 'Archive lesson' : 'Archive question'
        }
        cancelText="Cancel"
        variant="danger"
        isLoading={isArchiving}
      />

      {/* Delete Lesson Modal */}
      {deleteLessonTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-lesson-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 sm:p-7 max-w-md w-full space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-start justify-between gap-3 border-b border-divider pb-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-danger-light text-danger-text border border-danger-border flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 id="delete-lesson-modal-title" className="text-lg font-medium text-ink">
                    Delete lesson
                  </h3>
                  <p className="text-xs text-text-muted font-normal mt-1">
                    {deleteLessonTarget.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDeleteLessonModal}
                disabled={isDeletingLesson}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDeleteLessonConfirm} className="space-y-4">
              {isDeletePreviewLoading ? (
                <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-2" aria-live="polite">
                  <div className="h-4 w-3/4 rounded bg-surface border border-border-subtle" />
                  <div className="h-12 w-full rounded-xl bg-surface border border-border-subtle" />
                  <p className="text-xs text-text-muted font-normal">
                    Checking student progress and activity history...
                  </p>
                </div>
              ) : deletePreviewError ? (
                <div role="alert" className="p-4 rounded-[16px] bg-danger-light border border-danger-border space-y-2.5">
                  <p className="text-xs font-medium text-danger-text">
                    {deletePreviewError}
                  </p>
                  <p className="text-[11px] font-normal text-danger-text">
                    Nothing was changed.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDeletePreviewLoading(true);
                      setDeletePreviewError(null);
                      setDeletePreviewRetrySeed((n) => n + 1);
                    }}
                    disabled={isDeletingLesson}
                    className="ref-btn-secondary px-3 py-1.5 text-xs"
                  >
                    Retry preview
                  </button>
                </div>
              ) : deletePreview ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-1">
                    <p className="text-xs font-medium text-ink tabular-nums">
                      {deletePreview.studentsWithProgress} students have progress on this lesson
                    </p>
                    <p className="text-[11px] text-text-muted font-normal tabular-nums">
                      {deletePreview.attemptsCount} attempt{deletePreview.attemptsCount === 1 ? '' : 's'} • {deletePreview.xpEvents} XP event{deletePreview.xpEvents === 1 ? '' : 's'}
                    </p>
                  </div>

                  {deletePreview.canHardDelete ? (
                    <div className="p-3.5 rounded-[16px] bg-danger-light border border-danger-border text-xs font-medium text-danger-text">
                      This lesson will be permanently deleted
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-[16px] bg-warning-light border border-warning-border text-xs font-medium text-warning-text">
                      This lesson has student history, so it will be archived and hidden from students.
                    </div>
                  )}
                </div>
              ) : null}

              <div>
                <label htmlFor="delete-lesson-confirm-title" className="block text-xs font-normal text-text-muted mb-1.5">
                  Type <span className="font-medium text-ink">{deleteExpectedTitle}</span> to confirm
                </label>
                <input
                  id="delete-lesson-confirm-title"
                  type="text"
                  disabled={isDeletingLesson}
                  value={deleteTitleInput}
                  onChange={(e) => setDeleteTitleInput(e.target.value)}
                  placeholder={deleteExpectedTitle}
                  autoComplete="off"
                  className="w-full px-3.5 py-2.5 ref-input text-xs"
                />
              </div>

              {deleteSubmitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-[12px] bg-danger-light border border-danger-border space-y-1"
                >
                  <p className="text-xs font-medium text-danger-text">
                    {deleteSubmitError}
                  </p>
                  <p className="text-[11px] font-normal text-danger-text">
                    Nothing was changed.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closeDeleteLessonModal}
                  disabled={isDeletingLesson}
                  className="ref-btn-secondary px-4 py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canConfirmDeleteLesson}
                  className="rounded-full bg-danger-text text-text-inverse border border-danger-text font-medium px-5 py-2.5 text-xs transition-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isDeletingLesson ? 'Deleting...' : 'Delete lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unsaved Lesson Title Warning Modal */}
      <ConfirmationModal
        isOpen={Boolean(pendingNav)}
        onClose={() => setPendingNav(null)}
        onConfirm={() => {
          if (pendingNav) {
            applyNavigation(pendingNav);
          }
          setPendingNav(null);
        }}
        title="Discard unsaved lesson title?"
        message="You edited the current lesson title without saving. Switching away will discard that change."
        confirmText="Discard & switch"
        cancelText="Keep editing"
        variant="warning"
      />

      {/* Unsaved New Lesson Warning Modal */}
      <ConfirmationModal
        isOpen={isDiscardNewLessonOpen}
        onClose={() => setIsDiscardNewLessonOpen(false)}
        onConfirm={() => {
          setIsDiscardNewLessonOpen(false);
          setIsAddLessonOpen(false);
          setAddLessonError(null);
        }}
        title="Discard new lesson draft?"
        message="Closing this dialog will discard the lesson details you entered."
        confirmText="Discard draft"
        cancelText="Keep editing"
        variant="warning"
      />
    </AdminLayout>
  );
}
