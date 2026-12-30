'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  AlertCircle
} from 'lucide-react';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { QuestionPreview } from './QuestionPreview';
import {
  buildActivityPayload,
  createInitialQuestionForm,
  detectPayloadConventions,
  moveArrayItem,
  validateQuestionForm,
  type QuestionFormState,
} from './questionPayload';
import type { ContentActivity, ContentActivityType, OptionOrder } from '@/types';

const ACTIVITY_TYPE_OPTIONS: Array<{ value: ContentActivityType; label: string }> = [
  { value: 'MULTIPLE_CHOICE', label: 'Multiple Choice' },
  { value: 'TRUE_FALSE', label: 'True / False' },
  { value: 'FILL_IN', label: 'Fill in the Blank' },
  { value: 'MATCH', label: 'Match Pairs' },
  { value: 'ORDER', label: 'Put in Order' },
];

export interface QuestionSaveData {
  type: ContentActivityType;
  prompt: string;
  topic: string;
  hint?: string;
  explanation?: string;
  tip?: string;
  payload: Record<string, unknown>;
  optionOrder: OptionOrder;
}

interface QuestionEditorModalProps {
  isOpen: boolean;
  activity: ContentActivity | null;
  existingActivities: ContentActivity[];
  defaultTopic?: string | null;
  isSaving: boolean;
  serverError: string | null;
  onClose: () => void;
  onSave: (data: QuestionSaveData) => Promise<void>;
}

export function QuestionEditorModal({
  isOpen,
  activity,
  existingActivities,
  defaultTopic,
  isSaving,
  serverError,
  onClose,
  onSave,
}: QuestionEditorModalProps) {
  const initialSnapshot = useMemo(
    () => createInitialQuestionForm(activity, defaultTopic),
    [activity, defaultTopic]
  );

  const [form, setForm] = useState<QuestionFormState>(initialSnapshot);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);

  const conventions = useMemo(
    () => detectPayloadConventions(existingActivities, activity),
    [existingActivities, activity]
  );

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialSnapshot),
    [form, initialSnapshot]
  );

  const handleRequestClose = React.useCallback(() => {
    if (isSaving) return;
    if (isDirty) {
      setIsDiscardModalOpen(true);
      return;
    }
    onClose();
  }, [isSaving, isDirty, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (isDiscardModalOpen) {
        setIsDiscardModalOpen(false);
        return;
      }
      handleRequestClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDiscardModalOpen, handleRequestClose]);

  if (!isOpen) return null;

  const isEditMode = Boolean(activity);

  const handleAddMcOption = () => {
    if (form.mcOptions.length >= 4 || isSaving) return;
    const nextNum = form.mcOptions.length + 1;
    let candidateId = `opt_${Date.now()}_${nextNum}`;
    while (form.mcOptions.some((o) => o.id === candidateId)) {
      candidateId = `${candidateId}_x`;
    }
    setForm((prev) => ({
      ...prev,
      mcOptions: [...prev.mcOptions, { id: candidateId, text: '' }],
    }));
  };

  const handleRemoveMcOption = (id: string) => {
    if (form.mcOptions.length <= 2 || isSaving) return;
    setForm((prev) => {
      const remaining = prev.mcOptions.filter((o) => o.id !== id);
      const nextCorrect = remaining.some((o) => o.id === prev.mcCorrectOptionId)
        ? prev.mcCorrectOptionId
        : remaining[0]?.id || '';
      return {
        ...prev,
        mcOptions: remaining,
        mcCorrectOptionId: nextCorrect,
      };
    });
  };

  const handleAddFillAnswer = () => {
    if (isSaving) return;
    setForm((prev) => ({
      ...prev,
      fillAcceptedAnswers: [...prev.fillAcceptedAnswers, ''],
    }));
  };

  const handleRemoveFillAnswer = (idx: number) => {
    if (form.fillAcceptedAnswers.length <= 1 || isSaving) return;
    setForm((prev) => ({
      ...prev,
      fillAcceptedAnswers: prev.fillAcceptedAnswers.filter((_, i) => i !== idx),
    }));
  };

  const handleAddMatchPair = () => {
    if (isSaving) return;
    const nextId = `pair_${Date.now()}_${form.matchPairs.length + 1}`;
    setForm((prev) => ({
      ...prev,
      matchPairs: [...prev.matchPairs, { id: nextId, left: '', right: '' }],
    }));
  };

  const handleRemoveMatchPair = (id: string) => {
    if (form.matchPairs.length <= 2 || isSaving) return;
    setForm((prev) => ({
      ...prev,
      matchPairs: prev.matchPairs.filter((p) => p.id !== id),
    }));
  };

  const handleAddOrderItem = () => {
    if (isSaving) return;
    const nextId = `item_${Date.now()}_${form.orderItems.length + 1}`;
    setForm((prev) => ({
      ...prev,
      orderItems: [...prev.orderItems, { id: nextId, text: '' }],
    }));
  };

  const handleRemoveOrderItem = (id: string) => {
    if (form.orderItems.length <= 2 || isSaving) return;
    setForm((prev) => ({
      ...prev,
      orderItems: prev.orderItems.filter((item) => item.id !== id),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const errors = validateQuestionForm(form);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    const payload = buildActivityPayload(form, conventions);

    await onSave({
      type: form.type,
      prompt: form.prompt.trim(),
      topic: form.topic.trim(),
      hint: form.hint.trim() || (isEditMode ? '' : undefined),
      explanation: form.explanation.trim() || (isEditMode ? '' : undefined),
      tip: form.tip.trim() || (isEditMode ? '' : undefined),
      payload,
      optionOrder: form.optionOrder,
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="question-editor-modal-title"
      >
        <div className="bg-surface rounded-[24px] border border-border-subtle max-w-5xl w-full max-h-[92vh] flex flex-col shadow-[var(--shadow-elevated)] overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-divider flex items-center justify-between gap-3 shrink-0">
            <div>
              <h3 id="question-editor-modal-title" className="text-lg font-medium text-ink">
                {isEditMode ? 'Edit Question' : 'Add Question'}
              </h3>
              <p className="text-xs text-text-muted font-normal mt-0.5">
                Configure question content and preview how it appears calmly to students.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestClose}
              disabled={isSaving}
              aria-label="Close question editor"
              className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Question Editor Fields */}
              <div className="lg:col-span-7 space-y-5">
                {/* Type & Topic Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="question-type-select" className="block text-xs font-normal text-text-muted mb-1.5">
                      Question type
                    </label>
                    <select
                      id="question-type-select"
                      value={form.type}
                      disabled={isSaving}
                      onChange={(e) => {
                        setValidationErrors([]);
                        setForm((prev) => ({
                          ...prev,
                          type: e.target.value as ContentActivityType,
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 ref-input text-xs"
                    >
                      {ACTIVITY_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="question-topic-input" className="block text-xs font-normal text-text-muted mb-1.5">
                      Topic (2–120 chars)
                    </label>
                    <input
                      id="question-topic-input"
                      type="text"
                      maxLength={120}
                      disabled={isSaving}
                      value={form.topic}
                      onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
                      placeholder="e.g. counting-tens"
                      className="w-full px-3.5 py-2.5 ref-input text-xs"
                    />
                  </div>
                </div>

                {/* Prompt */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="question-prompt-input" className="text-xs font-normal text-text-muted">
                      Prompt (3–500 chars)
                    </label>
                    <span className="text-[11px] text-text-muted tabular-nums">
                      {form.prompt.trim().length}/500
                    </span>
                  </div>
                  <textarea
                    id="question-prompt-input"
                    rows={3}
                    maxLength={500}
                    disabled={isSaving}
                    value={form.prompt}
                    onChange={(e) => setForm((prev) => ({ ...prev, prompt: e.target.value }))}
                    placeholder="Write a clear, calm question prompt..."
                    className="w-full px-3.5 py-2.5 ref-input text-xs resize-none"
                  />
                </div>

                {/* Type-specific Payload Editor */}
                {form.type === 'MULTIPLE_CHOICE' && (
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">
                        Options (2 to 4) &amp; correct answer
                      </span>
                      <button
                        type="button"
                        onClick={handleAddMcOption}
                        disabled={form.mcOptions.length >= 4 || isSaving}
                        className="ref-btn-secondary px-3 py-1 text-xs inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add option</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {form.mcOptions.map((option, idx) => {
                        const isCorrect = form.mcCorrectOptionId === option.id;
                        return (
                          <div key={option.id} className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 text-xs text-ink shrink-0 cursor-pointer">
                              <input
                                type="radio"
                                name="mc-correct-option"
                                checked={isCorrect}
                                disabled={isSaving}
                                aria-label={`Mark option ${idx + 1} as correct`}
                                onChange={() =>
                                  setForm((prev) => ({ ...prev, mcCorrectOptionId: option.id }))
                                }
                                className="w-4 h-4 accent-ink"
                              />
                              <span className="text-[11px] font-medium">Correct</span>
                            </label>

                            <div className="flex-1">
                              <label htmlFor={`mc-option-input-${option.id}`} className="sr-only">
                                Option {idx + 1} text
                              </label>
                              <input
                                id={`mc-option-input-${option.id}`}
                                type="text"
                                disabled={isSaving}
                                value={option.text}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm((prev) => ({
                                    ...prev,
                                    mcOptions: prev.mcOptions.map((o) =>
                                      o.id === option.id ? { ...o, text: val } : o
                                    ),
                                  }));
                                }}
                                placeholder={`Option ${idx + 1}`}
                                className="w-full px-3 py-2 ref-input text-xs"
                              />
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    mcOptions: moveArrayItem(prev.mcOptions, idx, -1),
                                  }))
                                }
                                disabled={idx === 0 || isSaving}
                                aria-label={`Move option ${idx + 1} up`}
                                className="ref-btn-secondary p-1.5"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    mcOptions: moveArrayItem(prev.mcOptions, idx, 1),
                                  }))
                                }
                                disabled={idx === form.mcOptions.length - 1 || isSaving}
                                aria-label={`Move option ${idx + 1} down`}
                                className="ref-btn-secondary p-1.5"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveMcOption(option.id)}
                                disabled={form.mcOptions.length <= 2 || isSaving}
                                aria-label={`Remove option ${idx + 1}`}
                                className="ref-btn-danger p-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {form.type === 'TRUE_FALSE' && (
                  <fieldset className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-2.5">
                    <legend className="text-xs font-medium text-ink px-1">
                      Correct answer
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'True', value: true },
                        { label: 'False', value: false },
                      ].map((choice) => {
                        const checked = form.tfCorrect === choice.value;
                        return (
                          <label
                            key={choice.label}
                            className={`p-3 rounded-[12px] border text-xs font-medium flex items-center gap-2.5 cursor-pointer transition-colors ${
                              checked
                                ? 'bg-accent text-ink border-accent-border'
                                : 'bg-surface text-ink border-border-subtle hover:bg-surface-hover'
                            }`}
                          >
                            <input
                              type="radio"
                              name="tf-correct-answer"
                              checked={checked}
                              disabled={isSaving}
                              onChange={() => setForm((prev) => ({ ...prev, tfCorrect: choice.value }))}
                              className="w-4 h-4 accent-ink"
                            />
                            <span>{choice.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {form.type === 'FILL_IN' && (
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-3.5">
                    <div>
                      <label htmlFor="fill-sentence-input" className="block text-xs font-normal text-text-muted mb-1.5">
                        Sentence with blank (optional, e.g. &quot;Water freezes at ___ degrees Celsius.&quot;)
                      </label>
                      <input
                        id="fill-sentence-input"
                        type="text"
                        disabled={isSaving}
                        value={form.fillSentenceWithBlank}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fillSentenceWithBlank: e.target.value }))
                        }
                        placeholder="Optional sentence showing ___"
                        className="w-full px-3.5 py-2.5 ref-input text-xs"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">
                          Accepted answers (at least 1)
                        </span>
                        <button
                          type="button"
                          onClick={handleAddFillAnswer}
                          disabled={isSaving}
                          className="ref-btn-secondary px-3 py-1 text-xs inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add answer</span>
                        </button>
                      </div>

                      {form.fillAcceptedAnswers.map((answer, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <label htmlFor={`fill-answer-${idx}`} className="sr-only">
                            Accepted answer {idx + 1}
                          </label>
                          <input
                            id={`fill-answer-${idx}`}
                            type="text"
                            disabled={isSaving}
                            value={answer}
                            onChange={(e) => {
                              const val = e.target.value;
                              setForm((prev) => ({
                                ...prev,
                                fillAcceptedAnswers: prev.fillAcceptedAnswers.map((a, i) =>
                                  i === idx ? val : a
                                ),
                              }));
                            }}
                            placeholder={`Accepted answer ${idx + 1}`}
                            className="flex-1 px-3 py-2 ref-input text-xs"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                fillAcceptedAnswers: moveArrayItem(prev.fillAcceptedAnswers, idx, -1),
                              }))
                            }
                            disabled={idx === 0 || isSaving}
                            aria-label={`Move accepted answer ${idx + 1} up`}
                            className="ref-btn-secondary p-1.5"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                fillAcceptedAnswers: moveArrayItem(prev.fillAcceptedAnswers, idx, 1),
                              }))
                            }
                            disabled={idx === form.fillAcceptedAnswers.length - 1 || isSaving}
                            aria-label={`Move accepted answer ${idx + 1} down`}
                            className="ref-btn-secondary p-1.5"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFillAnswer(idx)}
                            disabled={form.fillAcceptedAnswers.length <= 1 || isSaving}
                            aria-label={`Remove accepted answer ${idx + 1}`}
                            className="ref-btn-danger p-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {form.type === 'MATCH' && (
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">
                        Matching pairs (at least 2)
                      </span>
                      <button
                        type="button"
                        onClick={handleAddMatchPair}
                        disabled={isSaving}
                        className="ref-btn-secondary px-3 py-1 text-xs inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add pair</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {form.matchPairs.map((pair, idx) => (
                        <div key={pair.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-5">
                            <label htmlFor={`match-left-${pair.id}`} className="sr-only">
                              Pair {idx + 1} left prompt
                            </label>
                            <input
                              id={`match-left-${pair.id}`}
                              type="text"
                              disabled={isSaving}
                              value={pair.left}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  matchPairs: prev.matchPairs.map((p) =>
                                    p.id === pair.id ? { ...p, left: val } : p
                                  ),
                                }));
                              }}
                              placeholder={`Left ${idx + 1}`}
                              className="w-full px-3 py-2 ref-input text-xs"
                            />
                          </div>

                          <div className="sm:col-span-5">
                            <label htmlFor={`match-right-${pair.id}`} className="sr-only">
                              Pair {idx + 1} right match
                            </label>
                            <input
                              id={`match-right-${pair.id}`}
                              type="text"
                              disabled={isSaving}
                              value={pair.right}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  matchPairs: prev.matchPairs.map((p) =>
                                    p.id === pair.id ? { ...p, right: val } : p
                                  ),
                                }));
                              }}
                              placeholder={`Right ${idx + 1}`}
                              className="w-full px-3 py-2 ref-input text-xs"
                            />
                          </div>

                          <div className="sm:col-span-2 flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  matchPairs: moveArrayItem(prev.matchPairs, idx, -1),
                                }))
                              }
                              disabled={idx === 0 || isSaving}
                              aria-label={`Move pair ${idx + 1} up`}
                              className="ref-btn-secondary p-1.5"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  matchPairs: moveArrayItem(prev.matchPairs, idx, 1),
                                }))
                              }
                              disabled={idx === form.matchPairs.length - 1 || isSaving}
                              aria-label={`Move pair ${idx + 1} down`}
                              className="ref-btn-secondary p-1.5"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveMatchPair(pair.id)}
                              disabled={form.matchPairs.length <= 2 || isSaving}
                              aria-label={`Remove pair ${idx + 1}`}
                              className="ref-btn-danger p-1.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {form.type === 'ORDER' && (
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">
                        Items in the correct order (at least 2)
                      </span>
                      <button
                        type="button"
                        onClick={handleAddOrderItem}
                        disabled={isSaving}
                        className="ref-btn-secondary px-3 py-1 text-xs inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add item</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {form.orderItems.map((item, idx) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-surface border border-border-subtle text-xs font-medium text-ink flex items-center justify-center shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <label htmlFor={`order-item-${item.id}`} className="sr-only">
                            Order item {idx + 1}
                          </label>
                          <input
                            id={`order-item-${item.id}`}
                            type="text"
                            disabled={isSaving}
                            value={item.text}
                            onChange={(e) => {
                              const val = e.target.value;
                              setForm((prev) => ({
                                ...prev,
                                orderItems: prev.orderItems.map((it) =>
                                  it.id === item.id ? { ...it, text: val } : it
                                ),
                              }));
                            }}
                            placeholder={`Step ${idx + 1}`}
                            className="flex-1 px-3 py-2 ref-input text-xs"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                orderItems: moveArrayItem(prev.orderItems, idx, -1),
                              }))
                            }
                            disabled={idx === 0 || isSaving}
                            aria-label={`Move item ${idx + 1} up`}
                            className="ref-btn-secondary p-1.5"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                orderItems: moveArrayItem(prev.orderItems, idx, 1),
                              }))
                            }
                            disabled={idx === form.orderItems.length - 1 || isSaving}
                            aria-label={`Move item ${idx + 1} down`}
                            className="ref-btn-secondary p-1.5"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveOrderItem(item.id)}
                            disabled={form.orderItems.length <= 2 || isSaving}
                            aria-label={`Remove item ${idx + 1}`}
                            className="ref-btn-danger p-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Option Order Control */}
                <fieldset className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-2.5">
                  <legend className="text-xs font-medium text-ink px-1">
                    Option order
                  </legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {([
                      { value: 'FIXED', label: 'Fixed' },
                      { value: 'RANDOM', label: 'Random' },
                    ] as Array<{ value: OptionOrder; label: string }>).map((opt) => {
                      const active = form.optionOrder === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`px-3.5 py-2.5 rounded-[12px] border text-xs font-medium flex items-center gap-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'bg-ink text-text-inverse border-ink'
                              : 'bg-surface text-ink border-border-subtle hover:bg-surface-hover'
                          }`}
                        >
                          <input
                            type="radio"
                            name="question-option-order"
                            checked={active}
                            disabled={isSaving}
                            onChange={() => setForm((prev) => ({ ...prev, optionOrder: opt.value }))}
                            className="w-4 h-4 accent-ink"
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-text-muted font-normal">
                    Random shuffles the options every time a student opens the lesson
                  </p>
                </fieldset>

                {/* Support Fields: Hint, Explanation, Tip */}
                <div className="space-y-3">
                  <div>
                    <label htmlFor="question-hint-input" className="block text-xs font-normal text-text-muted mb-1">
                      Hint (optional, max 500 chars)
                    </label>
                    <input
                      id="question-hint-input"
                      type="text"
                      maxLength={500}
                      disabled={isSaving}
                      value={form.hint}
                      onChange={(e) => setForm((prev) => ({ ...prev, hint: e.target.value }))}
                      placeholder="Gentle nudge shown when the student asks for a hint"
                      className="w-full px-3.5 py-2 ref-input text-xs"
                    />
                  </div>

                  <div>
                    <label htmlFor="question-explanation-input" className="block text-xs font-normal text-text-muted mb-1">
                      Explanation (optional, max 500 chars)
                    </label>
                    <textarea
                      id="question-explanation-input"
                      rows={2}
                      maxLength={500}
                      disabled={isSaving}
                      value={form.explanation}
                      onChange={(e) => setForm((prev) => ({ ...prev, explanation: e.target.value }))}
                      placeholder="Calm explanation of why the answer works"
                      className="w-full px-3.5 py-2 ref-input text-xs resize-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="question-tip-input" className="block text-xs font-normal text-text-muted mb-1">
                      Tip (optional, max 500 chars)
                    </label>
                    <input
                      id="question-tip-input"
                      type="text"
                      maxLength={500}
                      disabled={isSaving}
                      value={form.tip}
                      onChange={(e) => setForm((prev) => ({ ...prev, tip: e.target.value }))}
                      placeholder="Helpful study reminder for the student"
                      className="w-full px-3.5 py-2 ref-input text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Live Student Preview */}
              <div className="lg:col-span-5 space-y-3">
                <div className="sticky top-0 space-y-3">
                  <span className="block text-xs font-medium text-ink">
                    Live Student Preview
                  </span>
                  <QuestionPreview form={form} />
                </div>
              </div>
            </div>

            {/* Client & Server Error Display */}
            {(validationErrors.length > 0 || serverError) && (
              <div
                role="alert"
                className="mt-5 p-4 rounded-[16px] bg-danger-light border border-danger-border space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-danger-text">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{serverError ? 'Could not save question' : 'Please review these fields'}</span>
                </div>
                {serverError && (
                  <p className="text-xs text-danger-text font-normal">{serverError}</p>
                )}
                {validationErrors.length > 0 && (
                  <ul className="list-disc pl-5 text-xs text-danger-text font-normal space-y-0.5">
                    {validationErrors.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-divider flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleRequestClose}
                disabled={isSaving}
                className="ref-btn-secondary px-4 py-2.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="ref-btn-primary px-5 py-2.5 text-xs"
              >
                {isSaving ? 'Saving...' : isEditMode ? 'Save question' : 'Create question'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDiscardModalOpen}
        onClose={() => setIsDiscardModalOpen(false)}
        onConfirm={() => {
          setIsDiscardModalOpen(false);
          onClose();
        }}
        title="Discard unsaved changes?"
        message="You have unsaved changes in this question. Closing now will discard them."
        confirmText="Discard changes"
        cancelText="Keep editing"
        variant="warning"
      />
    </>
  );
}
