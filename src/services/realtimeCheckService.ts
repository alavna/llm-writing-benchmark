/**
 * Real-time Check Service
 *
 * Fires parallel per-category requests (spelling, grammar, punctuation,
 * style, tone) directly browser-to-API. Each category has a short focused
 * prompt for fast responses. Results stream in as each category resolves.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConversationRole,
} from '@aws-sdk/client-bedrock-runtime';
import type { AnalysisIssue } from '../types';
import { IssueType, IssueSeverity } from '../types';
import { usageTrackingService } from './usageTrackingService';
import { promptService } from './promptService';
import type { PromptKey } from './promptService';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RealtimeCheckConfig {
  provider: 'gemini' | 'openai' | 'bedrock';
  model: string;
  apiKey: string;
  signal?: AbortSignal;
  // AWS Bedrock specific
  awsRegion?: string;
  awsAccessKeyId?: string;
  awsSecretAccessKey?: string;
}

export type CheckCategory = 'spelling' | 'grammar' | 'punctuation' | 'style' | 'tone';

/** Callback fired each time a category finishes — enables progressive UI updates. */
export type OnCategoryDone = (category: CheckCategory, issues: AnalysisIssue[]) => void;

// ---------------------------------------------------------------------------
// Category prompts — kept minimal for speed
// ---------------------------------------------------------------------------

// Re-export default prompts from shared module (used by SettingsModal for placeholders)
export {
  DEFAULT_RT_SPELLING_PROMPT,
  DEFAULT_RT_GRAMMAR_PROMPT,
  DEFAULT_RT_PUNCTUATION_PROMPT,
  DEFAULT_RT_STYLE_PROMPT,
  DEFAULT_RT_TONE_PROMPT,
  DEFAULT_RT_COMBINED_PROMPT,
} from './promptDefaults';

const RT_CATEGORY_TO_KEY: Record<CheckCategory, PromptKey> = {
  spelling: 'rtSpelling',
  grammar: 'rtGrammar',
  punctuation: 'rtPunctuation',
  style: 'rtStyle',
  tone: 'rtTone',
};

function getCategoryPrompt(category: CheckCategory): string {
  return promptService.getPrompt(RT_CATEGORY_TO_KEY[category]);
}

/**
 * Categories ordered by importance — spelling is checked first so results
 * appear on screen fastest, followed by grammar, punctuation, style, tone.
 */
export const ORDERED_CATEGORIES: CheckCategory[] = ['spelling', 'grammar', 'punctuation', 'style', 'tone'];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateId(): string {
  return `rt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function mapCategoryToType(cat: CheckCategory): IssueType {
  const map: Record<CheckCategory, IssueType> = {
    spelling: IssueType.SPELLING,
    grammar: IssueType.GRAMMAR,
    punctuation: IssueType.PUNCTUATION,
    style: IssueType.STYLE,
    tone: IssueType.TONE,
  };
  return map[cat];
}

function mapCategoryToSeverity(cat: CheckCategory): IssueSeverity {
  switch (cat) {
    case 'spelling':
    case 'grammar':
    case 'punctuation':
      return IssueSeverity.ERROR;
    case 'style':
      return IssueSeverity.WARNING;
    case 'tone':
      return IssueSeverity.INFO;
  }
}

function parseIssues(raw: string, category: CheckCategory, paragraphOffset: number): AnalysisIssue[] {
  try {
    const parsed = JSON.parse(raw);
    return (parsed.issues || []).map((issue: any) => ({
      id: generateId(),
      type: mapCategoryToType(category),
      severity: mapCategoryToSeverity(category),
      message: issue.message || '',
      suggestion: issue.replacement || '',
      original_text: issue.original_text || '',
      replacement: issue.replacement || '',
      offset_start: (issue.offset_start ?? 0) + paragraphOffset,
      offset_end: (issue.offset_end ?? 0) + paragraphOffset,
      source: 'realtime' as const,
    }));
  } catch {
    return [];
  }
}

/**
 * Parse issues from combined prompt response (issues include their own type).
 */
function parseCombinedIssues(raw: string, paragraphOffset: number): AnalysisIssue[] {
  try {
    // Try to extract JSON if wrapped in markdown code blocks
    let jsonStr = raw;
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
      console.log('[parseCombinedIssues] Extracted JSON from code block');
    }

    // Try to find JSON object if there's preamble text
    if (!jsonStr.trim().startsWith('{') && !jsonStr.trim().startsWith('[')) {
      const start = jsonStr.indexOf('{');
      if (start !== -1) {
        jsonStr = jsonStr.substring(start);
        console.log('[parseCombinedIssues] Extracted JSON starting at position', start);
      }
    }

    const parsed = JSON.parse(jsonStr);

    // Handle both formats: direct array [...] or object with issues property {issues: [...]}
    const issuesArray = Array.isArray(parsed) ? parsed : (parsed.issues || []);
    console.log('[parseCombinedIssues] Parsed successfully, issues count:', issuesArray.length);

    return issuesArray.map((issue: any) => {
      const category = (issue.type || 'grammar') as CheckCategory;
      return {
        id: generateId(),
        type: mapCategoryToType(category),
        severity: mapCategoryToSeverity(category),
        message: issue.message || '',
        suggestion: issue.replacement || '',
        original_text: issue.original_text || '',
        replacement: issue.replacement || '',
        offset_start: (issue.offset_start ?? 0) + paragraphOffset,
        offset_end: (issue.offset_end ?? 0) + paragraphOffset,
        source: 'realtime' as const,
      };
    });
  } catch (err) {
    console.error('[parseCombinedIssues] Failed to parse:', err, 'Raw input:', raw.substring(0, 500));
    return [];
  }
}

// ---------------------------------------------------------------------------
// Provider-specific single-category calls
// ---------------------------------------------------------------------------

async function callOpenAI(
  text: string,
  category: CheckCategory,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<AnalysisIssue[]> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: getCategoryPrompt(category) },
        { role: 'user', content: text },
      ],
      response_format: { type: 'json_object' },
    }),
    signal: config.signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `OpenAI ${response.status}`);
  }

  const data = await response.json();
  if (data.usage) {
    try {
      usageTrackingService.trackUsage({
        provider: 'openai',
        model: config.model,
        category: `realtime-${category}`,
        promptTokens: data.usage.prompt_tokens ?? 0,
        completionTokens: data.usage.completion_tokens ?? 0,
        totalTokens: (data.usage.prompt_tokens ?? 0) + (data.usage.completion_tokens ?? 0),
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  const content = data.choices?.[0]?.message?.content || '{"issues":[]}';
  return parseIssues(content, category, paragraphOffset);
}

async function callGemini(
  text: string,
  category: CheckCategory,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<AnalysisIssue[]> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({ model: config.model });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${getCategoryPrompt(category)}\n\nText:\n${text}` }] }],
    generationConfig: { responseMimeType: 'application/json' },
  });

  if (config.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  const response = await result.response;
  const raw = response.text();
  const usageMeta = response.usageMetadata;
  if (usageMeta) {
    try {
      usageTrackingService.trackUsage({
        provider: 'gemini',
        model: config.model,
        category: `realtime-${category}`,
        promptTokens: usageMeta.promptTokenCount ?? 0,
        completionTokens: usageMeta.candidatesTokenCount ?? 0,
        totalTokens: usageMeta.totalTokenCount ?? 0,
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  return parseIssues(raw, category, paragraphOffset);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Check a single category for a single text block.
 * Used by the hook to build a flattened priority queue across paragraphs.
 */
export async function checkSingleCategory(
  text: string,
  category: CheckCategory,
  config: RealtimeCheckConfig,
  paragraphOffset: number = 0,
): Promise<AnalysisIssue[]> {
  const callFn = config.provider === 'gemini' ? callGemini : callOpenAI;
  try {
    return await callFn(text, category, config, paragraphOffset);
  } catch (err: any) {
    if (err.name === 'AbortError') throw err;
    console.warn(`[realtimeCheck] ${category} failed:`, err.message);
    return [];
  }
}

/**
 * Fire parallel per-category checks for a single text block.
 * Calls `onCategoryDone` as each category resolves so the UI can update progressively.
 * Returns the full merged array when all categories finish.
 */
export async function checkTextParallel(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number = 0,
  onCategoryDone?: OnCategoryDone
): Promise<AnalysisIssue[]> {
  const allIssues: AnalysisIssue[] = [];

  const promises = ORDERED_CATEGORIES.map(async (category) => {
    const issues = await checkSingleCategory(text, category, config, paragraphOffset);
    allIssues.push(...issues);
    onCategoryDone?.(category, issues);
  });

  await Promise.all(promises);

  // Deduplicate: if multiple categories flag the same text span, keep only the first
  const seen = new Set<string>();
  return allIssues.filter(issue => {
    const key = `${issue.offset_start}:${issue.offset_end}:${issue.original_text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Legacy single-call API (kept for backward compat / Gemini single-call path).
 */
export async function checkText(
  text: string,
  config: RealtimeCheckConfig
): Promise<AnalysisIssue[]> {
  return checkTextParallel(text, config);
}

// ---------------------------------------------------------------------------
// Combined checking (all categories in one API call)
// ---------------------------------------------------------------------------

function getCombinedPrompt(): string {
  return promptService.getPrompt('rtCombined');
}

async function callOpenAICombined(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<AnalysisIssue[]> {
  // Check if this is a reasoning model (gpt-5-nano, o1, o3, etc.)
  const isReasoningModel = /nano|o1|o3/i.test(config.model);

  const requestBody: any = {
    model: config.model,
    messages: [
      { role: 'system', content: getCombinedPrompt() },
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_object' },
  };

  // Disable reasoning for reasoning models to get faster responses
  if (isReasoningModel) {
    requestBody.reasoning_effort = 'low';
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(requestBody),
    signal: config.signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `OpenAI ${response.status}`);
  }

  const data = await response.json();
  if (data.usage) {
    try {
      usageTrackingService.trackUsage({
        provider: 'openai',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: data.usage.prompt_tokens ?? 0,
        completionTokens: data.usage.completion_tokens ?? 0,
        totalTokens: (data.usage.prompt_tokens ?? 0) + (data.usage.completion_tokens ?? 0),
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  const content = data.choices?.[0]?.message?.content || '{"issues":[]}';
  return parseCombinedIssues(content, paragraphOffset);
}

async function callOpenAICombinedWithRaw(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<{ issues: AnalysisIssue[]; rawResponse: string }> {
  // Check if this is a reasoning model (gpt-5-nano, o1, o3, etc.)
  const isReasoningModel = /nano|o1|o3/i.test(config.model);

  const requestBody: any = {
    model: config.model,
    messages: [
      { role: 'system', content: getCombinedPrompt() },
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_object' },
  };

  // Disable reasoning for reasoning models to get faster responses
  if (isReasoningModel) {
    requestBody.reasoning_effort = 'low';
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(requestBody),
    signal: config.signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `OpenAI ${response.status}`);
  }

  const data = await response.json();
  if (data.usage) {
    try {
      usageTrackingService.trackUsage({
        provider: 'openai',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: data.usage.prompt_tokens ?? 0,
        completionTokens: data.usage.completion_tokens ?? 0,
        totalTokens: (data.usage.prompt_tokens ?? 0) + (data.usage.completion_tokens ?? 0),
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  const content = data.choices?.[0]?.message?.content || '{"issues":[]}';
  return { issues: parseCombinedIssues(content, paragraphOffset), rawResponse: content };
}

async function callGeminiCombined(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<AnalysisIssue[]> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({ model: config.model });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${getCombinedPrompt()}\n\nText:\n${text}` }] }],
    generationConfig: { responseMimeType: 'application/json' },
  });

  if (config.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  const response = await result.response;
  const raw = response.text();
  const usageMeta = response.usageMetadata;
  if (usageMeta) {
    try {
      usageTrackingService.trackUsage({
        provider: 'gemini',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: usageMeta.promptTokenCount ?? 0,
        completionTokens: usageMeta.candidatesTokenCount ?? 0,
        totalTokens: usageMeta.totalTokenCount ?? 0,
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  return parseCombinedIssues(raw, paragraphOffset);
}

async function callGeminiCombinedWithRaw(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<{ issues: AnalysisIssue[]; rawResponse: string }> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({ model: config.model });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${getCombinedPrompt()}\n\nText:\n${text}` }] }],
    generationConfig: { responseMimeType: 'application/json' },
  });

  if (config.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  const response = await result.response;
  const raw = response.text();
  const usageMeta = response.usageMetadata;
  if (usageMeta) {
    try {
      usageTrackingService.trackUsage({
        provider: 'gemini',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: usageMeta.promptTokenCount ?? 0,
        completionTokens: usageMeta.candidatesTokenCount ?? 0,
        totalTokens: usageMeta.totalTokenCount ?? 0,
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }
  return { issues: parseCombinedIssues(raw, paragraphOffset), rawResponse: raw };
}

// ---------------------------------------------------------------------------
// AWS Bedrock (Nova) Support - Using AWS SDK
// ---------------------------------------------------------------------------

async function callBedrockCombined(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<AnalysisIssue[]> {
  if (!config.awsAccessKeyId || !config.awsSecretAccessKey) {
    throw new Error('AWS credentials required for Bedrock');
  }

  const region = config.awsRegion || 'us-east-1';
  const modelId = config.model; // e.g., 'amazon.nova-micro-v1:0'

  const prompt = `${getCombinedPrompt()}\n\nText:\n${text}`;

  // Create Bedrock client with credentials
  const client = new BedrockRuntimeClient({
    region,
    credentials: {
      accessKeyId: config.awsAccessKeyId,
      secretAccessKey: config.awsSecretAccessKey,
    },
  });

  // Create the message
  const message = {
    role: ConversationRole.USER,
    content: [{ text: prompt }],
  };

  // Send request using Converse API
  const command = new ConverseCommand({
    modelId,
    messages: [message],
    inferenceConfig: {
      maxTokens: 2048,
      temperature: 0.1,
    },
  });

  const response = await client.send(command);

  if (config.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  // Extract text from Bedrock response
  const outputText = response.output?.message?.content?.[0]?.text || '{"issues":[]}';

  // DEBUG: Log raw Nova Micro response
  console.log('[Bedrock Nova] Raw response:', JSON.stringify(response.output, null, 2));
  console.log('[Bedrock Nova] Output text:', outputText);

  // Track usage if available
  if (response.usage) {
    console.log('[Bedrock Nova] Usage:', response.usage);
    try {
      usageTrackingService.trackUsage({
        provider: 'bedrock',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: response.usage.inputTokens ?? 0,
        completionTokens: response.usage.outputTokens ?? 0,
        totalTokens: (response.usage.inputTokens ?? 0) + (response.usage.outputTokens ?? 0),
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }

  const issues = parseCombinedIssues(outputText, paragraphOffset);
  console.log('[Bedrock Nova] Parsed issues:', issues.length, issues);

  return issues;
}

async function callBedrockCombinedWithRaw(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number
): Promise<{ issues: AnalysisIssue[]; rawResponse: string }> {
  if (!config.awsAccessKeyId || !config.awsSecretAccessKey) {
    throw new Error('AWS credentials required for Bedrock');
  }

  const region = config.awsRegion || 'us-east-1';
  const modelId = config.model;

  const prompt = `${getCombinedPrompt()}\n\nText:\n${text}`;

  const client = new BedrockRuntimeClient({
    region,
    credentials: {
      accessKeyId: config.awsAccessKeyId,
      secretAccessKey: config.awsSecretAccessKey,
    },
  });

  const message = {
    role: ConversationRole.USER,
    content: [{ text: prompt }],
  };

  const command = new ConverseCommand({
    modelId,
    messages: [message],
    inferenceConfig: {
      maxTokens: 2048,
      temperature: 0.1,
    },
  });

  const response = await client.send(command);

  if (config.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  const outputText = response.output?.message?.content?.[0]?.text || '{"issues":[]}';

  if (response.usage) {
    try {
      usageTrackingService.trackUsage({
        provider: 'bedrock',
        model: config.model,
        category: 'realtime-combined',
        promptTokens: response.usage.inputTokens ?? 0,
        completionTokens: response.usage.outputTokens ?? 0,
        totalTokens: (response.usage.inputTokens ?? 0) + (response.usage.outputTokens ?? 0),
        source: 'client',
      });
    } catch (e) {
      console.warn('[realtimeCheck] Failed to track usage:', e);
    }
  }

  return { issues: parseCombinedIssues(outputText, paragraphOffset), rawResponse: outputText };
}

/** Result with raw response for debugging */
export interface CombinedCheckResult {
  issues: AnalysisIssue[];
  rawResponse: string;
}

// Store last raw response for debugging
let lastRawResponse = '';

/**
 * Check a paragraph for ALL categories in a single API call.
 * This is ~5-7x more token-efficient than separate per-category calls.
 */
export async function checkParagraphCombined(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number = 0,
): Promise<AnalysisIssue[]> {
  const result = await checkParagraphCombinedWithRaw(text, config, paragraphOffset);
  return result.issues;
}

/**
 * Check a paragraph and return both issues and raw response (for debugging).
 */
export async function checkParagraphCombinedWithRaw(
  text: string,
  config: RealtimeCheckConfig,
  paragraphOffset: number = 0,
): Promise<CombinedCheckResult> {
  let callFn: (text: string, config: RealtimeCheckConfig, offset: number) => Promise<{ issues: AnalysisIssue[]; rawResponse: string }>;

  switch (config.provider) {
    case 'gemini':
      callFn = callGeminiCombinedWithRaw;
      break;
    case 'bedrock':
      callFn = callBedrockCombinedWithRaw;
      break;
    default:
      callFn = callOpenAICombinedWithRaw;
  }

  try {
    const { issues, rawResponse } = await callFn(text, config, paragraphOffset);
    lastRawResponse = rawResponse;

    // Deduplicate: if same text span flagged multiple times, keep first
    const seen = new Set<string>();
    const dedupedIssues = issues.filter(issue => {
      const key = `${issue.offset_start}:${issue.offset_end}:${issue.original_text}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { issues: dedupedIssues, rawResponse };
  } catch (err: any) {
    if (err.name === 'AbortError') throw err;
    console.error('[realtimeCheck] combined check failed:', err.message, err);
    throw err;
  }
}
