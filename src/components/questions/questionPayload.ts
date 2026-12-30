import type { ContentActivity, ContentActivityType, OptionOrder } from '@/types';

export interface McOptionDraft {
  id: string;
  text: string;
}

export interface MatchPairDraft {
  id: string;
  left: string;
  right: string;
}

export interface OrderItemDraft {
  id: string;
  text: string;
}

export interface QuestionFormState {
  type: ContentActivityType;
  prompt: string;
  topic: string;
  hint: string;
  explanation: string;
  tip: string;
  optionOrder: OptionOrder;
  mcOptions: McOptionDraft[];
  mcCorrectOptionId: string;
  tfCorrect: boolean;
  fillSentenceWithBlank: string;
  fillAcceptedAnswers: string[];
  matchPairs: MatchPairDraft[];
  orderItems: OrderItemDraft[];
}

export interface PayloadConventions {
  mcTextKey: 'text' | 'label';
  mcUsesStrings: boolean;
  matchIncludeId: boolean;
  matchLeftKey: string;
  matchRightKey: string;
  orderAsObjects: boolean;
  orderTextKey: 'text' | 'label';
}

export function detectPayloadConventions(
  activities: ContentActivity[],
  currentActivity?: ContentActivity | null
): PayloadConventions {
  const candidates = currentActivity
    ? [currentActivity, ...activities.filter((a) => a.id !== currentActivity.id)]
    : activities;

  let mcTextKey: 'text' | 'label' = 'text';
  let mcUsesStrings = false;
  for (const act of candidates) {
    if (act.type !== 'MULTIPLE_CHOICE') continue;
    const opts = Array.isArray(act.payload?.options) ? act.payload.options : [];
    const first = opts[0];
    if (typeof first === 'string') {
      mcUsesStrings = true;
      break;
    }
    if (first && typeof first === 'object') {
      if ('label' in first && !('text' in first)) {
        mcTextKey = 'label';
      } else {
        mcTextKey = 'text';
      }
      break;
    }
  }

  let matchIncludeId = true;
  let matchLeftKey = 'left';
  let matchRightKey = 'right';
  for (const act of candidates) {
    if (act.type !== 'MATCH') continue;
    const pairs = Array.isArray(act.payload?.pairs) ? act.payload.pairs : [];
    const first = pairs[0];
    if (first && typeof first === 'object') {
      const obj = first as Record<string, unknown>;
      matchIncludeId = typeof obj.id === 'string';
      if ('left' in obj && 'right' in obj) {
        matchLeftKey = 'left';
        matchRightKey = 'right';
      } else if ('prompt' in obj && 'answer' in obj) {
        matchLeftKey = 'prompt';
        matchRightKey = 'answer';
      } else if ('term' in obj && 'match' in obj) {
        matchLeftKey = 'term';
        matchRightKey = 'match';
      }
      break;
    }
  }

  let orderAsObjects = false;
  let orderTextKey: 'text' | 'label' = 'text';
  for (const act of candidates) {
    if (act.type !== 'ORDER') continue;
    const items = Array.isArray(act.payload?.items) ? act.payload.items : [];
    const first = items[0];
    if (first && typeof first === 'object') {
      orderAsObjects = true;
      orderTextKey = 'label' in first && !('text' in first) ? 'label' : 'text';
      break;
    }
    if (typeof first === 'string') {
      orderAsObjects = false;
      break;
    }
  }

  return {
    mcTextKey,
    mcUsesStrings,
    matchIncludeId,
    matchLeftKey,
    matchRightKey,
    orderAsObjects,
    orderTextKey,
  };
}

function readStringValue(val: unknown): string {
  return typeof val === 'string' ? val : '';
}

function extractMcOptionText(opt: unknown): { id: string; text: string } {
  if (typeof opt === 'string') {
    return { id: opt, text: opt };
  }
  if (opt && typeof opt === 'object') {
    const obj = opt as Record<string, unknown>;
    const text =
      readStringValue(obj.text) ||
      readStringValue(obj.label) ||
      readStringValue(obj.value) ||
      readStringValue(obj.title);
    const id = readStringValue(obj.id) || text;
    return { id, text };
  }
  return { id: '', text: '' };
}

export function createInitialQuestionForm(
  activity?: ContentActivity | null,
  defaultTopic?: string | null
): QuestionFormState {
  const payload = activity?.payload || {};

  // MULTIPLE_CHOICE defaults / parse
  const rawMcOptions = Array.isArray(payload.options) ? payload.options : [];
  const parsedMcOptions: McOptionDraft[] =
    rawMcOptions.length >= 2
      ? rawMcOptions.slice(0, 4).map((opt, idx) => {
          const parsed = extractMcOptionText(opt);
          return {
            id: parsed.id || `opt_${idx + 1}`,
            text: parsed.text,
          };
        })
      : [
          { id: 'opt_1', text: '' },
          { id: 'opt_2', text: '' },
        ];
  const rawCorrectOptId = readStringValue(payload.correctOptionId);
  const mcCorrectOptionId = parsedMcOptions.some((o) => o.id === rawCorrectOptId)
    ? rawCorrectOptId
    : parsedMcOptions[0]?.id || 'opt_1';

  // TRUE_FALSE defaults / parse
  let tfCorrect = true;
  if (typeof payload.correct === 'boolean') {
    tfCorrect = payload.correct;
  } else if (typeof payload.correctOptionId === 'string') {
    tfCorrect = payload.correctOptionId.toLowerCase() !== 'false';
  }

  // FILL_IN defaults / parse
  const fillSentenceWithBlank = readStringValue(payload.sentenceWithBlank);
  const rawAccepted = Array.isArray(payload.acceptedAnswers)
    ? payload.acceptedAnswers.map((a) => (typeof a === 'string' ? a : String(a ?? '')))
    : [];
  const fillAcceptedAnswers = rawAccepted.length > 0 ? rawAccepted : [''];

  // MATCH defaults / parse
  const rawPairs = Array.isArray(payload.pairs) ? payload.pairs : [];
  const parsedPairs: MatchPairDraft[] =
    rawPairs.length >= 2
      ? rawPairs.map((pair, idx) => {
          if (pair && typeof pair === 'object') {
            const obj = pair as Record<string, unknown>;
            const left =
              readStringValue(obj.left) ||
              readStringValue(obj.prompt) ||
              readStringValue(obj.term) ||
              readStringValue(obj.a);
            const right =
              readStringValue(obj.right) ||
              readStringValue(obj.answer) ||
              readStringValue(obj.match) ||
              readStringValue(obj.b);
            return {
              id: readStringValue(obj.id) || `pair_${idx + 1}`,
              left,
              right,
            };
          }
          return { id: `pair_${idx + 1}`, left: '', right: '' };
        })
      : [
          { id: 'pair_1', left: '', right: '' },
          { id: 'pair_2', left: '', right: '' },
        ];

  // ORDER defaults / parse
  const rawOrderItems = Array.isArray(payload.items) ? payload.items : [];
  const parsedOrderItems: OrderItemDraft[] =
    rawOrderItems.length >= 2
      ? rawOrderItems.map((item, idx) => {
          if (typeof item === 'string') {
            return { id: `item_${idx + 1}`, text: item };
          }
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            const text =
              readStringValue(obj.text) ||
              readStringValue(obj.label) ||
              readStringValue(obj.title);
            return {
              id: readStringValue(obj.id) || `item_${idx + 1}`,
              text,
            };
          }
          return { id: `item_${idx + 1}`, text: '' };
        })
      : [
          { id: 'item_1', text: '' },
          { id: 'item_2', text: '' },
        ];

  return {
    type: activity?.type || 'MULTIPLE_CHOICE',
    prompt: activity?.prompt || '',
    topic: activity?.topic || defaultTopic || '',
    hint: activity?.hint || '',
    explanation: activity?.explanation || '',
    tip: activity?.tip || '',
    optionOrder: activity?.optionOrder || 'FIXED',
    mcOptions: parsedMcOptions,
    mcCorrectOptionId,
    tfCorrect,
    fillSentenceWithBlank,
    fillAcceptedAnswers,
    matchPairs: parsedPairs,
    orderItems: parsedOrderItems,
  };
}

export function validateQuestionForm(form: QuestionFormState): string[] {
  const errors: string[] = [];
  const prompt = form.prompt.trim();
  const topic = form.topic.trim();

  if (prompt.length < 3 || prompt.length > 500) {
    errors.push('Prompt must be between 3 and 500 characters.');
  }
  if (topic.length < 2 || topic.length > 120) {
    errors.push('Topic must be between 2 and 120 characters.');
  }
  if (form.hint.trim().length > 500) {
    errors.push('Hint cannot exceed 500 characters.');
  }
  if (form.explanation.trim().length > 500) {
    errors.push('Explanation cannot exceed 500 characters.');
  }
  if (form.tip.trim().length > 500) {
    errors.push('Tip cannot exceed 500 characters.');
  }

  switch (form.type) {
    case 'MULTIPLE_CHOICE': {
      if (form.mcOptions.length < 2 || form.mcOptions.length > 4) {
        errors.push('Multiple choice questions require 2 to 4 options.');
      }
      const trimmedOpts = form.mcOptions.map((o) => o.text.trim());
      if (trimmedOpts.some((t) => t.length === 0)) {
        errors.push('Every answer option must have text.');
      }
      if (!form.mcOptions.some((o) => o.id === form.mcCorrectOptionId)) {
        errors.push('Select which option is the correct answer.');
      }
      break;
    }
    case 'TRUE_FALSE': {
      if (typeof form.tfCorrect !== 'boolean') {
        errors.push('Choose whether the correct answer is True or False.');
      }
      break;
    }
    case 'FILL_IN': {
      const nonEmptyAnswers = form.fillAcceptedAnswers.map((a) => a.trim()).filter(Boolean);
      if (nonEmptyAnswers.length === 0) {
        errors.push('Provide at least one accepted answer.');
      }
      if (form.fillAcceptedAnswers.some((a) => a.trim().length === 0)) {
        errors.push('Remove or fill any blank accepted-answer rows.');
      }
      break;
    }
    case 'MATCH': {
      if (form.matchPairs.length < 2) {
        errors.push('Match questions require at least 2 pairs.');
      }
      if (form.matchPairs.some((p) => !p.left.trim() || !p.right.trim())) {
        errors.push('Every pair must have both a left prompt and a right match.');
      }
      break;
    }
    case 'ORDER': {
      if (form.orderItems.length < 2) {
        errors.push('Order questions require at least 2 items.');
      }
      if (form.orderItems.some((item) => !item.text.trim())) {
        errors.push('Every item in the order list must have text.');
      }
      break;
    }
  }

  return errors;
}

export function buildActivityPayload(
  form: QuestionFormState,
  conventions: PayloadConventions
): Record<string, unknown> {
  switch (form.type) {
    case 'MULTIPLE_CHOICE': {
      if (conventions.mcUsesStrings) {
        const selectedOpt = form.mcOptions.find((o) => o.id === form.mcCorrectOptionId);
        return {
          options: form.mcOptions.map((o) => o.text.trim()),
          correctOptionId: selectedOpt ? selectedOpt.text.trim() : form.mcOptions[0]?.text.trim() || '',
        };
      }
      return {
        options: form.mcOptions.map((o) => ({
          id: o.id,
          [conventions.mcTextKey]: o.text.trim(),
        })),
        correctOptionId: form.mcCorrectOptionId,
      };
    }
    case 'TRUE_FALSE':
      return {
        correct: form.tfCorrect,
      };
    case 'FILL_IN': {
      const result: Record<string, unknown> = {
        acceptedAnswers: form.fillAcceptedAnswers.map((a) => a.trim()).filter(Boolean),
      };
      const sentence = form.fillSentenceWithBlank.trim();
      if (sentence) {
        result.sentenceWithBlank = sentence;
      }
      return result;
    }
    case 'MATCH':
      return {
        pairs: form.matchPairs.map((pair) => {
          const obj: Record<string, unknown> = {
            [conventions.matchLeftKey]: pair.left.trim(),
            [conventions.matchRightKey]: pair.right.trim(),
          };
          if (conventions.matchIncludeId) {
            obj.id = pair.id;
          }
          return obj;
        }),
      };
    case 'ORDER':
      return {
        items: form.orderItems.map((item) =>
          conventions.orderAsObjects
            ? { id: item.id, [conventions.orderTextKey]: item.text.trim() }
            : item.text.trim()
        ),
      };
  }
}

export function moveArrayItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, moved);
  return copy;
}
