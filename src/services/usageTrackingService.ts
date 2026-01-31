/**
 * Usage Tracking Service
 *
 * Tracks token usage for all AI API requests (client and server).
 * Stores records in localStorage with auto-purge and aggregation.
 */

import type { UsageRecord, ModelPricing, UsageTimeFilter } from '../types';

const RECORDS_KEY = 'benchmark_usage_records';
const PRICING_KEY = 'benchmark_model_pricing';
const MAX_RECORDS = 10_000;
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000; // 90 days

const DEFAULT_PRICING: ModelPricing[] = [
  // Gemini models (from Google AI pricing page)
  { model: 'gemini-2.5-flash', inputPricePerMToken: 0.15, outputPricePerMToken: 0.60 },
  { model: 'gemini-2.5-flash-lite', inputPricePerMToken: 0.10, outputPricePerMToken: 0.40 },
  { model: 'gemini-3-flash-preview', inputPricePerMToken: 0.50, outputPricePerMToken: 3.00 },
  { model: 'gemini-3-pro-preview', inputPricePerMToken: 2.00, outputPricePerMToken: 12.00 },
  // OpenAI models
  { model: 'gpt-5-nano', inputPricePerMToken: 0.05, outputPricePerMToken: 0.40 },
  // AWS Bedrock Nova models (estimated pricing)
  { model: 'amazon.nova-micro-v1:0', inputPricePerMToken: 0.035, outputPricePerMToken: 0.14 },
  { model: 'amazon.nova-lite-v1:0', inputPricePerMToken: 0.06, outputPricePerMToken: 0.24 },
];

export interface AggregatedStats {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  byModel: Map<string, { requests: number; inputTokens: number; outputTokens: number; cost: number }>;
  byCategory: Map<string, { requests: number; tokens: number; cost: number }>;
}

class UsageTrackingService {
  private records: UsageRecord[] = [];
  private pricing: ModelPricing[] = [];

  constructor() {
    this.loadRecords();
    this.loadPricing();
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  private loadRecords(): void {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (raw) {
        this.records = JSON.parse(raw);
        this.purgeOld();
      }
    } catch {
      this.records = [];
    }
  }

  private saveRecords(): void {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(this.records));
    } catch (e) {
      console.warn('[usageTracking] localStorage full, trimming records');
      this.records = this.records.slice(-Math.floor(MAX_RECORDS / 2));
      try {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(this.records));
      } catch {
        console.error('[usageTracking] Cannot persist records');
      }
    }
  }

  private loadPricing(): void {
    try {
      const raw = localStorage.getItem(PRICING_KEY);
      if (raw) {
        this.pricing = JSON.parse(raw);
      } else {
        this.pricing = [...DEFAULT_PRICING];
      }
    } catch {
      this.pricing = [...DEFAULT_PRICING];
    }
  }

  private savePricing(): void {
    try {
      localStorage.setItem(PRICING_KEY, JSON.stringify(this.pricing));
    } catch {
      console.error('[usageTracking] Cannot persist pricing');
    }
  }

  private purgeOld(): void {
    const cutoff = Date.now() - MAX_AGE_MS;
    this.records = this.records.filter((r) => r.timestamp > cutoff);
    if (this.records.length > MAX_RECORDS) {
      this.records = this.records.slice(-MAX_RECORDS);
    }
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  trackUsage(params: {
    provider: 'gemini' | 'openai' | 'bedrock';
    model: string;
    category: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    source: 'client' | 'server';
  }): void {
    try {
      const record: UsageRecord = {
        id: `usage-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        timestamp: Date.now(),
        ...params,
      };
      this.records.push(record);
      this.purgeOld();
      this.saveRecords();
    } catch (e) {
      console.warn('[usageTracking] Failed to track usage:', e);
    }
  }

  getRecords(filter?: UsageTimeFilter): UsageRecord[] {
    if (!filter || filter === 'all') return [...this.records];

    const now = Date.now();
    let cutoff: number;
    switch (filter) {
      case 'today':
        cutoff = now - 24 * 60 * 60 * 1000;
        break;
      case 'week':
        cutoff = now - 7 * 24 * 60 * 60 * 1000;
        break;
      case 'month':
        cutoff = now - 30 * 24 * 60 * 60 * 1000;
        break;
      default:
        cutoff = 0;
    }
    return this.records.filter((r) => r.timestamp > cutoff);
  }

  getAggregatedStats(filter?: UsageTimeFilter): AggregatedStats {
    const records = this.getRecords(filter);
    const byModel = new Map<string, { requests: number; inputTokens: number; outputTokens: number; cost: number }>();
    const byCategory = new Map<string, { requests: number; tokens: number; cost: number }>();

    let totalRequests = 0;
    let totalTokens = 0;
    let totalCost = 0;

    for (const r of records) {
      totalRequests++;
      totalTokens += r.totalTokens;
      const cost = this.calculateCost(r);
      totalCost += cost;

      // By model
      const modelEntry = byModel.get(r.model) || { requests: 0, inputTokens: 0, outputTokens: 0, cost: 0 };
      modelEntry.requests++;
      modelEntry.inputTokens += r.promptTokens;
      modelEntry.outputTokens += r.completionTokens;
      modelEntry.cost += cost;
      byModel.set(r.model, modelEntry);

      // By category
      const catEntry = byCategory.get(r.category) || { requests: 0, tokens: 0, cost: 0 };
      catEntry.requests++;
      catEntry.tokens += r.totalTokens;
      catEntry.cost += cost;
      byCategory.set(r.category, catEntry);
    }

    return { totalRequests, totalTokens, totalCost, byModel, byCategory };
  }

  getPricing(): ModelPricing[] {
    return [...this.pricing];
  }

  setPricing(pricing: ModelPricing[]): void {
    this.pricing = [...pricing];
    this.savePricing();
  }

  clearRecords(): void {
    this.records = [];
    this.saveRecords();
  }

  exportCSV(): string {
    const header = 'id,timestamp,provider,model,category,promptTokens,completionTokens,totalTokens,source,estimatedCost';
    const rows = this.records.map((r) => {
      const cost = this.calculateCost(r).toFixed(6);
      return `${r.id},${new Date(r.timestamp).toISOString()},${r.provider},${r.model},${r.category},${r.promptTokens},${r.completionTokens},${r.totalTokens},${r.source},${cost}`;
    });
    return [header, ...rows].join('\n');
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private calculateCost(record: UsageRecord): number {
    const p = this.pricing.find((pr) => record.model.includes(pr.model) || pr.model.includes(record.model));
    if (!p) return 0;
    const inputCost = (record.promptTokens / 1_000_000) * p.inputPricePerMToken;
    const outputCost = (record.completionTokens / 1_000_000) * p.outputPricePerMToken;
    return inputCost + outputCost;
  }
}

export const usageTrackingService = new UsageTrackingService();
