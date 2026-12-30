'use client';

import React, { useState } from 'react';
import { HelpCircle, Lightbulb, BookOpen, Shuffle, ListOrdered } from 'lucide-react';
import { CONTENT_ACTIVITY_LABELS } from '@/types';
import type { QuestionFormState } from './questionPayload';

interface QuestionPreviewProps {
  form: QuestionFormState;
}

export function QuestionPreview({ form }: QuestionPreviewProps) {
  const [selectedMcId, setSelectedMcId] = useState<string | null>(null);
  const [selectedTf, setSelectedTf] = useState<boolean | null>(null);
  const [fillDraft, setFillDraft] = useState('');
  const [showHint, setShowHint] = useState(false);

  const promptText = form.prompt.trim() || 'Your question prompt will appear here...';
  const topicText = form.topic.trim() || 'topic';
  const hintText = form.hint.trim();
  const tipText = form.tip.trim();

  return (
    <div className="rounded-[20px] bg-app-bg border border-border-subtle p-4 sm:p-5 space-y-4">
      {/* Header metadata bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-[11px] font-medium text-ink">
            <BookOpen className="w-3 h-3 text-text-muted" strokeWidth={1.6} />
            <span>{topicText}</span>
          </span>
          <span className="text-[11px] font-normal text-text-muted">
            {CONTENT_ACTIVITY_LABELS[form.type]}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-text-muted">
          {form.optionOrder === 'RANDOM' ? (
            <>
              <Shuffle className="w-3 h-3" strokeWidth={1.6} />
              <span>Shuffled options</span>
            </>
          ) : (
            <>
              <ListOrdered className="w-3 h-3" strokeWidth={1.6} />
              <span>Fixed order</span>
            </>
          )}
        </span>
      </div>

      {/* Main Student Question Card (calm styling, no scoring) */}
      <div className="rounded-[20px] bg-surface border border-border-subtle p-5 space-y-4 shadow-[var(--shadow-card)]">
        <p className="text-base font-medium text-ink leading-relaxed">
          {promptText}
        </p>

        {tipText && (
          <div className="p-3 rounded-[14px] bg-surface-subtle border border-divider flex items-start gap-2.5 text-xs text-text-muted font-normal leading-relaxed">
            <Lightbulb className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.6} />
            <span>{tipText}</span>
          </div>
        )}

        {/* Type-specific student view */}
        {form.type === 'MULTIPLE_CHOICE' && (
          <div className="space-y-2" role="radiogroup" aria-label="Preview answer options">
            {form.mcOptions.map((option, idx) => {
              const isSelected = selectedMcId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedMcId(option.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-4 py-3 rounded-[14px] border text-sm transition-colors flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft border-ink text-ink font-medium'
                      : 'bg-surface border-border-subtle hover:bg-surface-subtle text-ink font-normal'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-surface-subtle border border-border-subtle text-xs font-medium text-ink flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">
                    {option.text.trim() || `Option ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {form.type === 'TRUE_FALSE' && (
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Preview True or False">
            {[
              { label: 'True', value: true },
              { label: 'False', value: false },
            ].map((choice) => {
              const isSelected = selectedTf === choice.value;
              return (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => setSelectedTf(choice.value)}
                  aria-pressed={isSelected}
                  className={`px-4 py-3.5 rounded-[14px] border text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft border-ink text-ink font-medium'
                      : 'bg-surface border-border-subtle hover:bg-surface-subtle text-ink font-normal'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        )}

        {form.type === 'FILL_IN' && (
          <div className="space-y-3">
            {form.fillSentenceWithBlank.trim() && (
              <div className="p-3.5 rounded-[14px] bg-surface-subtle border border-divider text-sm text-ink font-normal leading-relaxed">
                {form.fillSentenceWithBlank.trim()}
              </div>
            )}
            <div>
              <label htmlFor="preview-fill-input" className="block text-xs font-normal text-text-muted mb-1.5">
                Student response field
              </label>
              <input
                id="preview-fill-input"
                type="text"
                value={fillDraft}
                onChange={(e) => setFillDraft(e.target.value)}
                placeholder="Type your answer..."
                className="w-full px-3.5 py-2.5 ref-input text-sm"
              />
            </div>
          </div>
        )}

        {form.type === 'MATCH' && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <span className="block text-[11px] font-medium text-text-muted">
                Column A
              </span>
              {form.matchPairs.map((pair, idx) => (
                <div
                  key={`${pair.id}-left`}
                  className="px-3.5 py-2.5 rounded-[12px] bg-surface-subtle border border-border-subtle text-xs font-normal text-ink"
                >
                  {pair.left.trim() || `Prompt ${idx + 1}`}
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <span className="block text-[11px] font-medium text-text-muted">
                Column B
              </span>
              {form.matchPairs.map((pair, idx) => (
                <div
                  key={`${pair.id}-right`}
                  className="px-3.5 py-2.5 rounded-[12px] bg-surface border border-border-subtle text-xs font-normal text-ink"
                >
                  {pair.right.trim() || `Match ${idx + 1}`}
                </div>
              ))}
            </div>
          </div>
        )}

        {form.type === 'ORDER' && (
          <div className="space-y-2">
            {form.orderItems.map((item, idx) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 rounded-[12px] bg-surface-subtle border border-border-subtle flex items-center gap-3 text-xs text-ink"
              >
                <span className="w-5 h-5 rounded-full bg-surface border border-border-subtle text-[11px] font-medium flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <span className="font-normal">
                  {item.text.trim() || `Step ${idx + 1}`}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Calm hint toggle preview */}
        {hintText && (
          <div className="pt-1 border-t border-divider space-y-2">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:underline cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.6} />
              <span>{showHint ? 'Hide hint' : 'Need a calm hint?'}</span>
            </button>
            {showHint && (
              <p className="p-3 rounded-[12px] bg-accent-soft border border-accent-border text-xs text-ink font-normal leading-relaxed">
                {hintText}
              </p>
            )}
          </div>
        )}
      </div>

      <p className="text-[11px] text-text-muted font-normal text-center">
        Student view preview (calm mode, no scoring)
      </p>
    </div>
  );
}
