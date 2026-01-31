/**
 * Prompt Service (Simplified — no Firebase)
 *
 * Returns hardcoded defaults from promptDefaults.ts.
 * In the full Qawaid app this supports Firestore overrides;
 * here we just serve the defaults directly.
 */

import {
  DEFAULT_ANALYZE_PROMPT,
  DEFAULT_REWRITE_PROMPT,
  DEFAULT_SHIFT_POV_PROMPT,
  DEFAULT_SUMMARIZE_PROMPT,
  DEFAULT_CHARACTER_CHAT_PROMPT,
  DEFAULT_GENERATE_TITLE_PROMPT,
  DEFAULT_CRITIQUE_REWRITE_PROMPT,
  DEFAULT_ADVICE_PROMPT,
  DEFAULT_REFLECT_PROMPT,
  DEFAULT_CHUNKING_PROMPT,
  DEFAULT_SENSORY_PROMPT,
  DEFAULT_WRITING_CRITIQUE_PROMPT,
  DEFAULT_RT_SPELLING_PROMPT,
  DEFAULT_RT_GRAMMAR_PROMPT,
  DEFAULT_RT_PUNCTUATION_PROMPT,
  DEFAULT_RT_STYLE_PROMPT,
  DEFAULT_RT_TONE_PROMPT,
  DEFAULT_RT_COMBINED_PROMPT,
} from './promptDefaults';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PromptKey =
  | 'analyze'
  | 'rewrite'
  | 'shiftPOV'
  | 'summarize'
  | 'characterChat'
  | 'generateTitle'
  | 'critiqueRewrite'
  | 'advice'
  | 'reflect'
  | 'chunking'
  | 'sensory'
  | 'writingCritique'
  | 'rtSpelling'
  | 'rtGrammar'
  | 'rtPunctuation'
  | 'rtStyle'
  | 'rtTone'
  | 'rtCombined';

interface PromptKeyConfig {
  firestoreField: string;
  hardcodedDefault: string;
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

export const PROMPT_KEY_MAP: Record<PromptKey, PromptKeyConfig> = {
  analyze:          { firestoreField: 'promptAnalyze',          hardcodedDefault: DEFAULT_ANALYZE_PROMPT },
  rewrite:          { firestoreField: 'promptRewrite',          hardcodedDefault: DEFAULT_REWRITE_PROMPT },
  shiftPOV:         { firestoreField: 'promptShiftPOV',         hardcodedDefault: DEFAULT_SHIFT_POV_PROMPT },
  summarize:        { firestoreField: 'promptSummarize',        hardcodedDefault: DEFAULT_SUMMARIZE_PROMPT },
  characterChat:    { firestoreField: 'promptCharacterChat',    hardcodedDefault: DEFAULT_CHARACTER_CHAT_PROMPT },
  generateTitle:    { firestoreField: 'promptGenerateTitle',    hardcodedDefault: DEFAULT_GENERATE_TITLE_PROMPT },
  critiqueRewrite:  { firestoreField: 'promptCritiqueRewrite',  hardcodedDefault: DEFAULT_CRITIQUE_REWRITE_PROMPT },
  advice:           { firestoreField: 'promptAdvice',           hardcodedDefault: DEFAULT_ADVICE_PROMPT },
  reflect:          { firestoreField: 'promptReflect',          hardcodedDefault: DEFAULT_REFLECT_PROMPT },
  chunking:         { firestoreField: 'promptChunking',         hardcodedDefault: DEFAULT_CHUNKING_PROMPT },
  sensory:          { firestoreField: 'promptSensory',          hardcodedDefault: DEFAULT_SENSORY_PROMPT },
  writingCritique:  { firestoreField: 'writingCritiquePrompt',  hardcodedDefault: DEFAULT_WRITING_CRITIQUE_PROMPT },
  rtSpelling:       { firestoreField: 'promptRtSpelling',       hardcodedDefault: DEFAULT_RT_SPELLING_PROMPT },
  rtGrammar:        { firestoreField: 'promptRtGrammar',        hardcodedDefault: DEFAULT_RT_GRAMMAR_PROMPT },
  rtPunctuation:    { firestoreField: 'promptRtPunctuation',    hardcodedDefault: DEFAULT_RT_PUNCTUATION_PROMPT },
  rtStyle:          { firestoreField: 'promptRtStyle',          hardcodedDefault: DEFAULT_RT_STYLE_PROMPT },
  rtTone:           { firestoreField: 'promptRtTone',           hardcodedDefault: DEFAULT_RT_TONE_PROMPT },
  rtCombined:       { firestoreField: 'promptRtCombined',       hardcodedDefault: DEFAULT_RT_COMBINED_PROMPT },
};

// ---------------------------------------------------------------------------
// Service (simplified — returns hardcoded defaults only)
// ---------------------------------------------------------------------------

class PromptService {
  getPrompt(key: PromptKey): string {
    return PROMPT_KEY_MAP[key].hardcodedDefault;
  }
}

export const promptService = new PromptService();
