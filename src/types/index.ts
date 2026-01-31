/**
 * LLM Writing Benchmark — Type Definitions
 *
 * Minimal subset extracted for the benchmark tool.
 */

// ============================================================================
// ENUMS
// ============================================================================

export enum IssueType {
  GRAMMAR = 'grammar',
  SPELLING = 'spelling',
  PUNCTUATION = 'punctuation',
  CLARITY = 'clarity',
  STYLE = 'style',
  VOCABULARY = 'vocabulary',
  TONE = 'tone',
}

export enum IssueSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
}

// ============================================================================
// INTERFACES
// ============================================================================

export interface AnalysisIssue {
  id: string;
  type: IssueType;
  severity: IssueSeverity;
  message: string;
  suggestion: string;
  original_text: string;
  replacement: string;
  offset_start: number;
  offset_end: number;
  context?: string;
  confidence?: number;
  source: 'offline' | 'api' | 'realtime';
}

// ============================================================================
// USAGE TRACKING TYPES
// ============================================================================

export interface UsageRecord {
  id: string;
  timestamp: number;
  provider: 'gemini' | 'openai' | 'bedrock';
  model: string;
  category: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  source: 'client' | 'server';
}

export interface ModelPricing {
  model: string;
  inputPricePerMToken: number;
  outputPricePerMToken: number;
}

export type UsageTimeFilter = 'today' | 'week' | 'month' | 'all';
