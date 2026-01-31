/**
 * Real-time Check Benchmark Page
 *
 * Tests the speed, efficiency, and accuracy of the real-time checking system.
 * Simulates realistic writing scenarios and measures detection performance.
 * Supports testing multiple model/provider configurations.
 */

import { useState, useRef, useCallback, useMemo } from 'react';
import { Play, RotateCcw, Zap, Target, ChevronDown, ChevronRight, Activity } from 'lucide-react';
import { ALL_SCENARIOS, type TestScenario, type ExpectedIssue } from '../test-data/scenarios';
import { checkParagraphCombinedWithRaw, type RealtimeCheckConfig } from '../services/realtimeCheckService';
import { splitIntoParagraphs } from '../utils/paragraphs';
import type { AnalysisIssue } from '../types';

// ---------------------------------------------------------------------------
// Model Configurations to Test
// ---------------------------------------------------------------------------

interface ModelConfig {
  id: string;
  label: string;
  provider: 'gemini' | 'openai' | 'bedrock';
  model: string;
}

const MODEL_CONFIGS: ModelConfig[] = [
  { id: 'gpt5-mini', label: 'GPT-5 Mini', provider: 'openai', model: 'gpt-5-mini' },
  { id: 'gpt5-nano', label: 'GPT-5 Nano', provider: 'openai', model: 'gpt-5-nano-2025-08-07' },
  { id: 'gemini-flash-lite', label: 'Gemini 2.5 Flash Lite', provider: 'gemini', model: 'gemini-2.5-flash-lite' },
  { id: 'gemini-3-flash', label: 'Gemini 3 Flash', provider: 'gemini', model: 'gemini-3-flash-preview' },
  { id: 'nova-micro', label: 'Amazon Nova Micro', provider: 'bedrock', model: 'amazon.nova-micro-v1:0' },
];

// Judge model for evaluating results
const JUDGE_MODEL = 'gpt-5.2';

interface JudgeResult {
  issueIndex: number;
  isValidIssue: boolean;
  categoryCorrect: boolean;
  fixCorrect: boolean;
  reasoning: string;
}

interface JudgedMetrics {
  totalDetected: number;
  validIssues: number;
  invalidIssues: number;
  correctCategories: number;
  correctFixes: number;
  judgedPrecision: number; // validIssues / totalDetected
  categoryAccuracy: number;
  fixAccuracy: number;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface BenchmarkMetrics {
  scenarioId: string;
  modelId: string;
  modelLabel: string;
  provider: 'gemini' | 'openai' | 'bedrock';
  model: string;
  startTime: number;
  contentReadyTime: number | null;
  endTime: number | null;
  error?: string | null;
  // Latency metrics
  timeToFirstIssue: number | null;
  timeToAllIssues: number | null;
  avgLatencyPerIssue: number | null;
  avgRequestLatency: number | null; // Average per-request API latency (fair comparison)
  // Content metrics
  totalDuration: number | null;
  paragraphsTyped: number;
  charactersTyped: number;
  // Detection metrics
  issuesDetected: AnalysisIssue[];
  detectionTimes: { text: string; detectedAt: number }[];
  expectedIssues: ExpectedIssue[];
  // Raw responses for debugging
  rawResponses?: string[];
  // Old accuracy metrics (exact matching)
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
  precision: number;
  recall: number;
  f1Score: number;
  // LLM Judge metrics (optional, populated after judging)
  judgedMetrics?: JudgedMetrics;
  judgeResults?: JudgeResult[];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function RealtimeCheckBenchmark() {
  // API Keys from localStorage
  const [geminiKey] = useState(() => localStorage.getItem('benchmark_gemini_key') || '');
  const [openaiKey] = useState(() => localStorage.getItem('benchmark_api_key') || '');

  // AWS Bedrock credentials
  const [awsAccessKeyId, setAwsAccessKeyId] = useState(() => localStorage.getItem('benchmark_aws_access_key_id') || '');
  const [awsSecretAccessKey, setAwsSecretAccessKey] = useState(() => localStorage.getItem('benchmark_aws_secret_access_key') || '');
  const [awsRegion, setAwsRegion] = useState(() => localStorage.getItem('benchmark_aws_region') || 'us-east-1');

  // Save Bedrock credentials to localStorage when changed
  const saveBedrockCredentials = () => {
    localStorage.setItem('benchmark_aws_access_key_id', awsAccessKeyId);
    localStorage.setItem('benchmark_aws_secret_access_key', awsSecretAccessKey);
    localStorage.setItem('benchmark_aws_region', awsRegion);
  };

  // Which models to test
  const [selectedModels, setSelectedModels] = useState<Set<string>>(
    new Set(MODEL_CONFIGS.map(m => m.id))
  );

  // Benchmark state
  const [isRunning, setIsRunning] = useState(false);
  const [currentScenario, setCurrentScenario] = useState<TestScenario | null>(null);
  const [currentModel, setCurrentModel] = useState<ModelConfig | null>(null);
  const [currentProgress, setCurrentProgress] = useState({ scenario: 0, model: 0, total: 0 });
  const [allResults, setAllResults] = useState<BenchmarkMetrics[]>([]);
  const [expandedScenarios, setExpandedScenarios] = useState<Set<string>>(new Set());
  const [liveIssues, setLiveIssues] = useState<AnalysisIssue[]>([]);
  const [liveStatus, setLiveStatus] = useState('');

  // Selected result for detailed view
  const [selectedResult, setSelectedResult] = useState<BenchmarkMetrics | null>(null);

  // Abort controller for cancelling
  const abortRef = useRef<AbortController | null>(null);

  // Judge evaluation state
  const [isJudging, setIsJudging] = useState(false);
  const [judgeProgress, setJudgeProgress] = useState(0);

  // Call OpenAI judge to evaluate detected issues
  const judgeIssues = useCallback(async (
    scenarioText: string,
    issues: AnalysisIssue[],
    signal: AbortSignal
  ): Promise<{ results: JudgeResult[]; metrics: JudgedMetrics }> => {
    if (issues.length === 0) {
      return {
        results: [],
        metrics: {
          totalDetected: 0,
          validIssues: 0,
          invalidIssues: 0,
          correctCategories: 0,
          correctFixes: 0,
          judgedPrecision: 0,
          categoryAccuracy: 0,
          fixAccuracy: 0,
        },
      };
    }

    const issuesList = issues.map((issue, idx) => `
Issue ${idx + 1}:
- Original text: "${issue.original_text}"
- Suggested fix: "${issue.replacement || 'N/A'}"
- Category: ${issue.type}
- Message: ${issue.message || 'N/A'}
`).join('\n');

    const prompt = `You are an expert English editor. Evaluate whether each detected issue below is a REAL writing problem.

## Original Text:
"${scenarioText.substring(0, 3000)}"

## Detected Issues:
${issuesList}

## For each issue, determine:
1. Is this a REAL writing issue? (Not a false positive)
2. Is the category correct? (spelling/grammar/punctuation/style/tone)
3. Is the suggested fix correct/appropriate?

## Category definitions:
- SPELLING: Misspelled words (wrong letters, typos)
- GRAMMAR: Wrong word choice, subject-verb agreement, tense, homophones (their/there)
- PUNCTUATION: Missing/incorrect punctuation marks
- STYLE: Wordiness, weak verbs, redundancy, jargon
- TONE: Register mismatch, formality issues

Return ONLY valid JSON:
{"results": [{"issueIndex": 0, "isValidIssue": true, "categoryCorrect": true, "fixCorrect": true, "reasoning": "brief explanation"}]}`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: JUDGE_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
        }),
        signal,
      });

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '{}';

      // Parse JSON
      let jsonStr = content;
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) jsonStr = jsonMatch[1];
      if (!jsonStr.trim().startsWith('{')) {
        const start = jsonStr.indexOf('{');
        if (start !== -1) jsonStr = jsonStr.substring(start);
      }

      const parsed = JSON.parse(jsonStr);
      const results: JudgeResult[] = parsed.results || [];

      // Calculate metrics
      const validIssues = results.filter(r => r.isValidIssue).length;
      const correctCategories = results.filter(r => r.isValidIssue && r.categoryCorrect).length;
      const correctFixes = results.filter(r => r.isValidIssue && r.fixCorrect).length;

      const metrics: JudgedMetrics = {
        totalDetected: issues.length,
        validIssues,
        invalidIssues: issues.length - validIssues,
        correctCategories,
        correctFixes,
        judgedPrecision: issues.length > 0 ? validIssues / issues.length : 0,
        categoryAccuracy: validIssues > 0 ? correctCategories / validIssues : 0,
        fixAccuracy: validIssues > 0 ? correctFixes / validIssues : 0,
      };

      return { results, metrics };
    } catch (error: any) {
      console.error('Judge error:', error);
      return {
        results: [],
        metrics: {
          totalDetected: issues.length,
          validIssues: 0,
          invalidIssues: 0,
          correctCategories: 0,
          correctFixes: 0,
          judgedPrecision: 0,
          categoryAccuracy: 0,
          fixAccuracy: 0,
        },
      };
    }
  }, [openaiKey]);

  // Run judge on all results (concurrent - up to 100 requests)
  const runJudgeEvaluation = useCallback(async () => {
    if (allResults.length === 0 || !openaiKey) return;

    setIsJudging(true);
    setJudgeProgress(0);

    const controller = new AbortController();
    let completed = 0;

    // Run ALL judge evaluations concurrently (gpt-5.2 supports 100 concurrent)
    const judgePromises = allResults.map(async (result, i) => {
      const scenario = ALL_SCENARIOS.find(s => s.id === result.scenarioId);
      const scenarioText = scenario?.paragraphs.join('\n\n') || '';

      const { results: judgeResults, metrics: judgedMetrics } = await judgeIssues(
        scenarioText,
        result.issuesDetected,
        controller.signal
      );

      completed++;
      setJudgeProgress(Math.round((completed / allResults.length) * 100));

      return {
        ...result,
        judgeResults,
        judgedMetrics,
      };
    });

    const updatedResults = await Promise.all(judgePromises);
    setAllResults(updatedResults);
    setIsJudging(false);
  }, [allResults, openaiKey, judgeIssues]);

  // Calculate accuracy metrics
  const calculateAccuracy = useCallback((detected: AnalysisIssue[], expected: ExpectedIssue[]) => {
    const matchedExpected = new Set<number>();
    const matchedDetected = new Set<number>();

    for (let di = 0; di < detected.length; di++) {
      const d = detected[di];
      for (let ei = 0; ei < expected.length; ei++) {
        if (matchedExpected.has(ei)) continue;

        const e = expected[ei];
        const typeMatch = d.type?.toLowerCase() === e.type.toLowerCase();
        const textMatch = d.original_text?.toLowerCase().includes(e.originalText.toLowerCase()) ||
                         e.originalText.toLowerCase().includes(d.original_text?.toLowerCase() || '');

        if (typeMatch && textMatch) {
          matchedExpected.add(ei);
          matchedDetected.add(di);
          break;
        }
      }
    }

    const truePositives = matchedExpected.size;
    const falsePositives = detected.length - matchedDetected.size;
    const falseNegatives = expected.length - matchedExpected.size;

    const precision = truePositives + falsePositives > 0
      ? truePositives / (truePositives + falsePositives)
      : 0;
    const recall = truePositives + falseNegatives > 0
      ? truePositives / (truePositives + falseNegatives)
      : 0;
    const f1Score = precision + recall > 0
      ? (2 * precision * recall) / (precision + recall)
      : 0;

    return { truePositives, falsePositives, falseNegatives, precision, recall, f1Score };
  }, []);

  // Test a single scenario with a single model (all paragraphs in parallel)
  const testScenarioWithModel = useCallback(async (
    scenario: TestScenario,
    modelConfig: ModelConfig,
    signal: AbortSignal
  ): Promise<BenchmarkMetrics> => {
    const startTime = Date.now();
    const fullText = scenario.paragraphs.join('\n\n');
    const paragraphs = splitIntoParagraphs(fullText);

    const apiKey = modelConfig.provider === 'gemini' ? geminiKey : openaiKey;
    const config: RealtimeCheckConfig = {
      provider: modelConfig.provider,
      model: modelConfig.model,
      apiKey,
      signal,
      awsRegion: modelConfig.provider === 'bedrock' ? awsRegion : undefined,
      awsAccessKeyId: modelConfig.provider === 'bedrock' ? awsAccessKeyId : undefined,
      awsSecretAccessKey: modelConfig.provider === 'bedrock' ? awsSecretAccessKey : undefined,
    };

    // Check paragraphs - parallel for OpenAI/Gemini, sequential for Bedrock (rate limits)
    // Track both cumulative time (completedAt) and per-request latency (requestLatency)
    let paragraphResults: { issues: AnalysisIssue[]; completedAt: number; requestLatency: number; error: string | null; rawResponse: string }[];

    if (modelConfig.provider === 'bedrock') {
      // Sequential for Bedrock to avoid throttling
      paragraphResults = [];
      for (const para of paragraphs) {
        if (signal.aborted) {
          paragraphResults.push({ issues: [], completedAt: 0, requestLatency: 0, error: null, rawResponse: '' });
          continue;
        }
        try {
          const requestStart = Date.now();
          const { issues, rawResponse } = await checkParagraphCombinedWithRaw(para.text, config, para.offset);
          const requestLatency = Date.now() - requestStart;
          paragraphResults.push({ issues, completedAt: Date.now() - startTime, requestLatency, error: null, rawResponse });
          // Small delay between paragraph requests for Bedrock
          await new Promise(r => setTimeout(r, 200));
        } catch (err: any) {
          console.error(`[Benchmark] Paragraph check failed for ${modelConfig.id}:`, err);
          paragraphResults.push({ issues: [], completedAt: Date.now() - startTime, requestLatency: 0, error: err.message || String(err), rawResponse: '' });
        }
      }
    } else {
      // Parallel for OpenAI/Gemini (100 concurrent limit is fine)
      paragraphResults = await Promise.all(
        paragraphs.map(async (para) => {
          if (signal.aborted) return { issues: [], completedAt: 0, requestLatency: 0, error: null, rawResponse: '' };
          try {
            const requestStart = Date.now();
            const { issues, rawResponse } = await checkParagraphCombinedWithRaw(para.text, config, para.offset);
            const requestLatency = Date.now() - requestStart;
            return { issues, completedAt: Date.now() - startTime, requestLatency, error: null, rawResponse };
          } catch (err: any) {
            console.error(`[Benchmark] Paragraph check failed for ${modelConfig.id}:`, err);
            return { issues: [], completedAt: Date.now() - startTime, requestLatency: 0, error: err.message || String(err), rawResponse: '' };
          }
        })
      );
    }

    // Check for errors and log them
    const errors = paragraphResults.filter(r => r.error).map(r => r.error);
    const firstError = errors.length > 0 ? errors[0] : null;
    if (firstError) {
      console.error(`[Benchmark] ${modelConfig.id} had ${errors.length} errors:`, firstError);
    }

    // Collect raw responses
    const rawResponses = paragraphResults.map(r => r.rawResponse).filter(r => r);

    const allIssues: AnalysisIssue[] = [];
    const detectionTimes: { text: string; detectedAt: number }[] = [];
    let firstIssueTime: number | null = null;
    let lastIssueTime: number | null = null;

    for (const result of paragraphResults) {
      if (result.issues.length > 0) {
        if (firstIssueTime === null || result.completedAt < firstIssueTime) {
          firstIssueTime = result.completedAt;
        }
        if (lastIssueTime === null || result.completedAt > lastIssueTime) {
          lastIssueTime = result.completedAt;
        }

        for (const issue of result.issues) {
          allIssues.push(issue);
          detectionTimes.push({
            text: issue.original_text || '',
            detectedAt: result.completedAt,
          });
        }
      }
    }

    // Update live issues for display
    setLiveIssues(allIssues);

    const endTime = Date.now();
    const accuracy = calculateAccuracy(allIssues, scenario.expectedIssues);

    const avgLatencyPerIssue = detectionTimes.length > 0
      ? detectionTimes.reduce((sum, d) => sum + d.detectedAt, 0) / detectionTimes.length
      : null;

    // Calculate average per-request API latency (fair comparison metric)
    const validLatencies = paragraphResults.filter(r => r.requestLatency > 0).map(r => r.requestLatency);
    const avgRequestLatency = validLatencies.length > 0
      ? validLatencies.reduce((sum, l) => sum + l, 0) / validLatencies.length
      : null;

    return {
      scenarioId: scenario.id,
      modelId: modelConfig.id,
      modelLabel: modelConfig.label,
      provider: modelConfig.provider,
      model: modelConfig.model,
      startTime,
      contentReadyTime: startTime,
      endTime,
      timeToFirstIssue: firstIssueTime,
      timeToAllIssues: lastIssueTime,
      avgLatencyPerIssue,
      avgRequestLatency,
      totalDuration: endTime - startTime,
      paragraphsTyped: paragraphs.length,
      charactersTyped: fullText.length,
      issuesDetected: allIssues,
      detectionTimes,
      expectedIssues: scenario.expectedIssues,
      rawResponses,
      error: firstError,
      ...accuracy,
    };
  }, [geminiKey, openaiKey, awsAccessKeyId, awsSecretAccessKey, awsRegion, calculateAccuracy]);

  // Run benchmark for selected scenarios and models (max concurrency)
  const runBenchmark = useCallback(async (scenarios: TestScenario[]) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    setIsRunning(true);
    setAllResults([]);

    const modelsToTest = MODEL_CONFIGS.filter(m => selectedModels.has(m.id));
    const totalTests = scenarios.length * modelsToTest.length;

    // Build all test combinations
    const allTests: { scenario: TestScenario; model: ModelConfig }[] = [];
    for (const scenario of scenarios) {
      for (const model of modelsToTest) {
        allTests.push({ scenario, model });
      }
    }

    setLiveStatus(`Running ${totalTests} tests in parallel...`);
    setCurrentProgress({ scenario: 0, model: 0, total: 0 });

    // Run all tests concurrently (grouped by provider to respect rate limits)
    const openaiTests = allTests.filter(t => t.model.provider === 'openai');
    const geminiTests = allTests.filter(t => t.model.provider === 'gemini');
    const bedrockTests = allTests.filter(t => t.model.provider === 'bedrock');

    let completed = 0;
    const results: BenchmarkMetrics[] = [];

    // Run tests in parallel (for OpenAI/Gemini)
    const runTestBatchParallel = async (tests: typeof allTests) => {
      const batchResults = await Promise.all(
        tests.map(async ({ scenario, model }) => {
          if (signal.aborted) return null;

          try {
            const result = await testScenarioWithModel(scenario, model, signal);
            completed++;
            setCurrentProgress({
              scenario: 0,
              model: 0,
              total: Math.round((completed / totalTests) * 100),
            });
            return result;
          } catch (err: any) {
            if (err.name !== 'AbortError') {
              console.error(`[Benchmark] Error testing ${scenario.id} with ${model.id}:`, err);
            }
            completed++;
            return null;
          }
        })
      );
      return batchResults.filter((r): r is BenchmarkMetrics => r !== null);
    };

    // Run tests sequentially with delay (for Bedrock which has low rate limits)
    const runTestBatchSequential = async (tests: typeof allTests, delayMs: number = 500) => {
      const batchResults: BenchmarkMetrics[] = [];
      for (const { scenario, model } of tests) {
        if (signal.aborted) break;

        try {
          setLiveStatus(`Testing ${model.label} on "${scenario.title}"...`);
          const result = await testScenarioWithModel(scenario, model, signal);
          batchResults.push(result);
          completed++;
          setCurrentProgress({
            scenario: 0,
            model: 0,
            total: Math.round((completed / totalTests) * 100),
          });
          // Add delay between requests to avoid rate limiting
          if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            console.error(`[Benchmark] Error testing ${scenario.id} with ${model.id}:`, err);
          }
          completed++;
        }
      }
      return batchResults;
    };

    // Run OpenAI and Gemini in parallel, Bedrock sequentially (due to low rate limits)
    const [openaiResults, geminiResults] = await Promise.all([
      runTestBatchParallel(openaiTests),
      runTestBatchParallel(geminiTests),
    ]);

    // Run Bedrock tests sequentially after others complete
    const bedrockResults = await runTestBatchSequential(bedrockTests, 1000);

    results.push(...openaiResults, ...geminiResults, ...bedrockResults);

    if (!signal.aborted) {
      setAllResults(results);
    }

    setIsRunning(false);
    setCurrentScenario(null);
    setCurrentModel(null);
    setLiveStatus('');
    setLiveIssues([]);
  }, [selectedModels, testScenarioWithModel]);

  // Stop benchmark
  const stopBenchmark = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    setIsRunning(false);
    setCurrentScenario(null);
    setCurrentModel(null);
    setLiveStatus('');
  }, []);

  // Calculate model rankings (uses judged metrics if available)
  const modelRankings = useMemo(() => {
    if (allResults.length === 0) return [];

    const hasJudgedResults = allResults.some(r => r.judgedMetrics);

    const modelStats: Record<string, {
      modelId: string;
      label: string;
      results: BenchmarkMetrics[];
      avgF1: number;
      avgPrecision: number;
      avgRecall: number;
      avgTTFI: number;
      avgTTAI: number;
      avgApiLatency: number;
      totalScore: number;
      // Judged metrics
      avgJudgedPrecision: number;
      avgCategoryAccuracy: number;
      avgFixAccuracy: number;
      hasJudged: boolean;
    }> = {};

    for (const result of allResults) {
      if (!modelStats[result.modelId]) {
        modelStats[result.modelId] = {
          modelId: result.modelId,
          label: result.modelLabel,
          results: [],
          avgF1: 0,
          avgPrecision: 0,
          avgRecall: 0,
          avgTTFI: 0,
          avgTTAI: 0,
          avgApiLatency: 0, // Fair comparison: per-request latency
          totalScore: 0,
          avgJudgedPrecision: 0,
          avgCategoryAccuracy: 0,
          avgFixAccuracy: 0,
          hasJudged: false,
        };
      }
      modelStats[result.modelId].results.push(result);
    }

    // Calculate averages
    for (const stats of Object.values(modelStats)) {
      const count = stats.results.length;
      stats.avgF1 = stats.results.reduce((sum, r) => sum + r.f1Score, 0) / count;
      stats.avgPrecision = stats.results.reduce((sum, r) => sum + r.precision, 0) / count;
      stats.avgRecall = stats.results.reduce((sum, r) => sum + r.recall, 0) / count;

      const ttfiResults = stats.results.filter(r => r.timeToFirstIssue !== null);
      stats.avgTTFI = ttfiResults.length > 0
        ? ttfiResults.reduce((sum, r) => sum + (r.timeToFirstIssue || 0), 0) / ttfiResults.length
        : Infinity;

      const ttaiResults = stats.results.filter(r => r.timeToAllIssues !== null);
      stats.avgTTAI = ttaiResults.length > 0
        ? ttaiResults.reduce((sum, r) => sum + (r.timeToAllIssues || 0), 0) / ttaiResults.length
        : Infinity;

      // Per-request API latency (fair comparison - not affected by sequential execution)
      const latencyResults = stats.results.filter(r => r.avgRequestLatency !== null);
      stats.avgApiLatency = latencyResults.length > 0
        ? latencyResults.reduce((sum, r) => sum + (r.avgRequestLatency || 0), 0) / latencyResults.length
        : Infinity;

      // Judged metrics
      const judgedResults = stats.results.filter(r => r.judgedMetrics);
      if (judgedResults.length > 0) {
        stats.hasJudged = true;
        stats.avgJudgedPrecision = judgedResults.reduce((sum, r) => sum + (r.judgedMetrics?.judgedPrecision || 0), 0) / judgedResults.length;
        stats.avgCategoryAccuracy = judgedResults.reduce((sum, r) => sum + (r.judgedMetrics?.categoryAccuracy || 0), 0) / judgedResults.length;
        stats.avgFixAccuracy = judgedResults.reduce((sum, r) => sum + (r.judgedMetrics?.fixAccuracy || 0), 0) / judgedResults.length;
      }

      // Combined score: use judged precision if available, otherwise F1
      // Use avgApiLatency for fair speed comparison (not affected by sequential execution)
      const accuracyScore = stats.hasJudged ? stats.avgJudgedPrecision : stats.avgF1;
      const speedScore = stats.avgApiLatency < Infinity ? Math.max(0, 1 - (stats.avgApiLatency / 5000)) : 0;
      stats.totalScore = (accuracyScore * 0.6) + (speedScore * 0.4);
    }

    return Object.values(modelStats).sort((a, b) => b.totalScore - a.totalScore);
  }, [allResults]);

  // Toggle model selection
  const toggleModel = (modelId: string) => {
    setSelectedModels(prev => {
      const next = new Set(prev);
      if (next.has(modelId)) {
        if (next.size > 1) next.delete(modelId); // Keep at least one selected
      } else {
        next.add(modelId);
      }
      return next;
    });
  };

  // Toggle scenario expansion
  const toggleExpanded = (id: string) => {
    setExpandedScenarios(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f5f5f5' }}>
      {/* Sidebar */}
      <div style={{ width: '350px', background: 'white', borderRight: '1px solid #e0e0e0', overflow: 'auto' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e0e0e0' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Multi-Model Benchmark</h2>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#666' }}>
            {ALL_SCENARIOS.length} scenarios × {selectedModels.size} models
          </p>
        </div>

        {/* Model Selection */}
        <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 600 }}>Models to Test</h3>
          {MODEL_CONFIGS.map(model => (
            <label
              key={model.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0',
                cursor: 'pointer', fontSize: '13px',
              }}
            >
              <input
                type="checkbox"
                checked={selectedModels.has(model.id)}
                onChange={() => toggleModel(model.id)}
                disabled={isRunning}
              />
              <span style={{
                color: model.provider === 'openai' ? '#10a37f' :
                       model.provider === 'bedrock' ? '#ff9900' : '#4285f4'
              }}>
                {model.label}
              </span>
              <span style={{ fontSize: '11px', color: '#999' }}>({model.provider})</span>
            </label>
          ))}
        </div>

        {/* AWS Bedrock Credentials */}
        {selectedModels.has('nova-micro') && (
          <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', background: '#fff8e6' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 600, color: '#ff9900' }}>
              AWS Bedrock Credentials
            </h3>
            <input
              type="text"
              placeholder="AWS Access Key ID"
              value={awsAccessKeyId}
              onChange={(e) => setAwsAccessKeyId(e.target.value)}
              onBlur={saveBedrockCredentials}
              style={{
                width: '100%', padding: '8px', marginBottom: '8px',
                border: '1px solid #ddd', borderRadius: '4px', fontSize: '12px',
              }}
            />
            <input
              type="password"
              placeholder="AWS Secret Access Key"
              value={awsSecretAccessKey}
              onChange={(e) => setAwsSecretAccessKey(e.target.value)}
              onBlur={saveBedrockCredentials}
              style={{
                width: '100%', padding: '8px', marginBottom: '8px',
                border: '1px solid #ddd', borderRadius: '4px', fontSize: '12px',
              }}
            />
            <select
              value={awsRegion}
              onChange={(e) => { setAwsRegion(e.target.value); saveBedrockCredentials(); }}
              style={{
                width: '100%', padding: '8px',
                border: '1px solid #ddd', borderRadius: '4px', fontSize: '12px',
              }}
            >
              <option value="us-east-1">us-east-1 (N. Virginia)</option>
              <option value="us-west-2">us-west-2 (Oregon)</option>
              <option value="eu-west-1">eu-west-1 (Ireland)</option>
              <option value="ap-northeast-1">ap-northeast-1 (Tokyo)</option>
            </select>
          </div>
        )}

        <div style={{ padding: '10px' }}>
          <button
            onClick={() => runBenchmark(ALL_SCENARIOS)}
            disabled={isRunning || selectedModels.size === 0}
            style={{
              width: '100%',
              padding: '12px',
              background: isRunning ? '#ccc' : '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: isRunning ? 'not-allowed' : 'pointer',
              marginBottom: '10px',
            }}
          >
            <Zap size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            {isRunning ? `Running... ${currentProgress.total}%` : 'Run All Scenarios'}
          </button>

          {isRunning && (
            <button
              onClick={stopBenchmark}
              style={{
                width: '100%', padding: '10px', background: '#f44336', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Stop Benchmark
            </button>
          )}
        </div>

        <div style={{ padding: '0 10px' }}>
          {ALL_SCENARIOS.map(scenario => (
            <div
              key={scenario.id}
              style={{
                marginBottom: '8px',
                background: currentScenario?.id === scenario.id ? '#e3f2fd' : '#fafafa',
                borderRadius: '8px',
                border: currentScenario?.id === scenario.id ? '2px solid #2196F3' : '1px solid #e0e0e0',
              }}
            >
              <div
                onClick={() => toggleExpanded(scenario.id)}
                style={{ padding: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {expandedScenarios.has(scenario.id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{scenario.title}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {scenario.expectedIssues.length} expected | {scenario.typingSpeed}
                  </div>
                </div>
              </div>

              {expandedScenarios.has(scenario.id) && (
                <div style={{ padding: '0 12px 12px' }}>
                  <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px' }}>
                    {scenario.description}
                  </p>
                  <button
                    onClick={() => runBenchmark([scenario])}
                    disabled={isRunning}
                    style={{
                      width: '100%', padding: '8px', background: '#2196F3', color: 'white',
                      border: 'none', borderRadius: '6px', fontSize: '12px',
                      cursor: isRunning ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <Play size={12} style={{ marginRight: '4px' }} /> Test This Scenario
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ padding: '15px 20px', background: 'white', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
              Real-time Check Benchmark
            </h1>
            {isRunning && currentScenario && currentModel && (
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#666' }}>
                {liveStatus}
              </p>
            )}
          </div>

          {isRunning && (
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#666', marginBottom: '2px' }}>Progress</div>
                <div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'monospace' }}>
                  {currentProgress.total}%
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#666', marginBottom: '2px' }}>Live Issues</div>
                <div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'monospace', color: '#4CAF50' }}>
                  {liveIssues.length}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2196F3' }}>
                <Activity size={16} className="animate-pulse" />
                <span style={{ fontSize: '13px' }}>Testing...</span>
              </div>
            </div>
          )}

          {!isRunning && allResults.length > 0 && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={runJudgeEvaluation}
                disabled={isJudging || !openaiKey}
                style={{
                  padding: '8px 16px',
                  background: isJudging ? '#ccc' : '#9c27b0',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isJudging ? 'not-allowed' : 'pointer',
                }}
              >
                {isJudging ? `Judging... ${judgeProgress}%` : '🧑‍⚖️ Evaluate with GPT-5.2 Judge'}
              </button>
              <button
                onClick={() => setAllResults([])}
                style={{
                  padding: '8px 16px', background: '#9e9e9e', color: 'white',
                  border: 'none', borderRadius: '6px', cursor: 'pointer',
                }}
              >
                <RotateCcw size={16} style={{ marginRight: '6px' }} /> Clear
              </button>
            </div>
          )}
        </div>

        {/* Model Rankings (Winner Display) */}
        {!isRunning && modelRankings.length > 0 && (
          <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <h3 style={{ margin: '0 0 15px', fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Target size={24} /> Model Performance Rankings
            </h3>

            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              {modelRankings.map((stats, rank) => (
                <div
                  key={stats.modelId}
                  style={{
                    flex: '1 1 200px',
                    background: rank === 0 ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    padding: '15px',
                    border: rank === 0 ? '2px solid gold' : '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <span style={{
                      fontSize: '24px', fontWeight: 700,
                      color: rank === 0 ? 'gold' : rank === 1 ? 'silver' : rank === 2 ? '#cd7f32' : 'white',
                    }}>
                      #{rank + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '15px' }}>{stats.label}</div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>{stats.results.length} tests</div>
                    </div>
                    {rank === 0 && <span style={{ marginLeft: 'auto', fontSize: '24px' }}>🏆</span>}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px' }}>
                    {stats.hasJudged ? (
                      <>
                        <div>
                          <div style={{ opacity: 0.7 }}>Valid Issues</div>
                          <div style={{ fontWeight: 700, fontSize: '16px', color: '#4ade80' }}>
                            {(stats.avgJudgedPrecision * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>Category Acc</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>
                            {(stats.avgCategoryAccuracy * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>Fix Acc</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>
                            {(stats.avgFixAccuracy * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>API Latency</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>
                            {stats.avgApiLatency < Infinity ? formatTime(Math.round(stats.avgApiLatency)) : '-'}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <div style={{ opacity: 0.7 }}>F1 Score</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>{(stats.avgF1 * 100).toFixed(1)}%</div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>Precision</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>{(stats.avgPrecision * 100).toFixed(1)}%</div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>Recall</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>{(stats.avgRecall * 100).toFixed(1)}%</div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7 }}>API Latency</div>
                          <div style={{ fontWeight: 700, fontSize: '16px' }}>
                            {stats.avgApiLatency < Infinity ? formatTime(Math.round(stats.avgApiLatency)) : '-'}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ marginTop: '10px', fontSize: '11px', opacity: 0.8 }}>
                    {stats.hasJudged ? '🧑‍⚖️ Judged by GPT-5.2' : 'Exact match scoring'} | Score: {(stats.totalScore * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Issues Panel (during testing) */}
        {isRunning && (
          <div style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
            <div style={{ background: 'white', borderRadius: '8px', padding: '20px', border: '1px solid #e0e0e0' }}>
              <h3 style={{ margin: '0 0 15px', fontSize: '16px', fontWeight: 600 }}>
                Live Detection ({currentModel?.label})
              </h3>

              {liveIssues.length === 0 ? (
                <p style={{ color: '#999', fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                  Waiting for issues...
                </p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {liveIssues.slice(0, 20).map((issue, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '8px 12px', background: '#fafafa', borderRadius: '6px',
                        border: '1px solid #e0e0e0', fontSize: '12px',
                      }}
                    >
                      <span style={{
                        fontSize: '10px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px',
                        marginRight: '6px',
                        background: issue.type === 'spelling' ? '#ffcdd2' :
                                   issue.type === 'grammar' ? '#fff9c4' :
                                   issue.type === 'punctuation' ? '#c8e6c9' :
                                   issue.type === 'style' ? '#bbdefb' : '#e1bee7',
                      }}>
                        {issue.type}
                      </span>
                      <span style={{ textDecoration: 'line-through', color: '#f44336' }}>
                        {issue.original_text}
                      </span>
                      {issue.replacement && (
                        <>
                          <span style={{ margin: '0 4px', color: '#999' }}>→</span>
                          <span style={{ color: '#4CAF50' }}>{issue.replacement}</span>
                        </>
                      )}
                    </div>
                  ))}
                  {liveIssues.length > 20 && (
                    <div style={{ padding: '8px 12px', color: '#666', fontSize: '12px' }}>
                      +{liveIssues.length - 20} more...
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detailed Results Table */}
        {!isRunning && allResults.length > 0 && (
          <div style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
            <h3 style={{ margin: '0 0 15px', fontSize: '16px', fontWeight: 600 }}>
              Detailed Results ({allResults.length} tests)
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: '#e0e0e0' }}>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Scenario</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Model</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>API Latency</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Total Time</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Found</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Prec</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Recall</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>F1</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Error</th>
                </tr>
              </thead>
              <tbody>
                {allResults.map((result, idx) => {
                  const scenario = ALL_SCENARIOS.find(s => s.id === result.scenarioId);
                  const isSelected = selectedResult === result;
                  return (
                    <tr
                      key={idx}
                      onClick={() => setSelectedResult(isSelected ? null : result)}
                      style={{
                        borderBottom: '1px solid #e0e0e0',
                        background: isSelected ? '#e3f2fd' : result.error ? '#fff5f5' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <td style={{ padding: '10px' }}>{scenario?.title || result.scenarioId}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{
                          padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                          background: result.provider === 'openai' ? '#d1fae5' :
                                     result.provider === 'bedrock' ? '#fff3cd' : '#dbeafe',
                          color: result.provider === 'openai' ? '#065f46' :
                                result.provider === 'bedrock' ? '#856404' : '#1e40af',
                        }}>
                          {result.modelLabel}
                        </span>
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right', fontFamily: 'monospace' }}>
                        {result.avgRequestLatency !== null ? formatTime(Math.round(result.avgRequestLatency)) : '-'}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right', fontFamily: 'monospace' }}>
                        {result.totalDuration !== null ? formatTime(result.totalDuration) : '-'}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        {result.issuesDetected.length}/{result.expectedIssues.length}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{(result.precision * 100).toFixed(0)}%</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{(result.recall * 100).toFixed(0)}%</td>
                      <td style={{
                        padding: '10px', textAlign: 'right', fontWeight: 600,
                        color: result.f1Score > 0.7 ? '#16a34a' : result.f1Score > 0.4 ? '#d97706' : '#dc2626',
                      }}>
                        {(result.f1Score * 100).toFixed(0)}%
                      </td>
                      <td style={{ padding: '10px', fontSize: '11px', color: '#dc2626', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {result.error || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Detailed View Panel */}
            {selectedResult && (
              <div style={{ marginTop: '20px', background: 'white', borderRadius: '8px', border: '1px solid #e0e0e0', overflow: 'hidden' }}>
                <div style={{ padding: '15px', background: '#f5f5f5', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
                    Detail: {ALL_SCENARIOS.find(s => s.id === selectedResult.scenarioId)?.title} - {selectedResult.modelLabel}
                  </h4>
                  <button onClick={() => setSelectedResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>×</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '20px' }}>
                  {/* Detected Issues */}
                  <div>
                    <h5 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 600, color: '#2196F3' }}>
                      Detected Issues ({selectedResult.issuesDetected.length})
                    </h5>
                    <div style={{ maxHeight: '300px', overflow: 'auto', fontSize: '12px' }}>
                      {selectedResult.issuesDetected.length === 0 ? (
                        <p style={{ color: '#999', fontStyle: 'italic' }}>No issues detected</p>
                      ) : (
                        selectedResult.issuesDetected.map((issue, i) => (
                          <div key={i} style={{ marginBottom: '12px', padding: '10px', background: '#fafafa', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                            <div style={{ marginBottom: '6px' }}>
                              <span style={{
                                fontSize: '10px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', marginRight: '8px',
                                background: issue.type === 'spelling' ? '#ffcdd2' :
                                           issue.type === 'grammar' ? '#fff9c4' :
                                           issue.type === 'punctuation' ? '#c8e6c9' :
                                           issue.type === 'style' ? '#bbdefb' : '#e1bee7',
                              }}>
                                {issue.type}
                              </span>
                            </div>
                            <div>
                              <span style={{ textDecoration: 'line-through', color: '#f44336' }}>{issue.original_text}</span>
                              {issue.replacement && (
                                <>
                                  <span style={{ margin: '0 6px', color: '#999' }}>→</span>
                                  <span style={{ color: '#4CAF50', fontWeight: 600 }}>{issue.replacement}</span>
                                </>
                              )}
                            </div>
                            {issue.message && <div style={{ marginTop: '4px', color: '#666', fontSize: '11px' }}>{issue.message}</div>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Expected Issues */}
                  <div>
                    <h5 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 600, color: '#ff9800' }}>
                      Expected Issues ({selectedResult.expectedIssues.length})
                    </h5>
                    <div style={{ maxHeight: '300px', overflow: 'auto', fontSize: '12px' }}>
                      {selectedResult.expectedIssues.map((issue, i) => (
                        <div key={i} style={{ marginBottom: '12px', padding: '10px', background: '#fff8e1', borderRadius: '6px', border: '1px solid #ffe0b2' }}>
                          <div style={{ marginBottom: '6px' }}>
                            <span style={{
                              fontSize: '10px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', marginRight: '8px',
                              background: issue.type === 'spelling' ? '#ffcdd2' :
                                         issue.type === 'grammar' ? '#fff9c4' :
                                         issue.type === 'punctuation' ? '#c8e6c9' :
                                         issue.type === 'style' ? '#bbdefb' : '#e1bee7',
                            }}>
                              {issue.type}
                            </span>
                          </div>
                          <div>
                            <span style={{ textDecoration: 'line-through', color: '#f44336' }}>{issue.originalText}</span>
                            <span style={{ margin: '0 6px', color: '#999' }}>→</span>
                            <span style={{ color: '#4CAF50', fontWeight: 600 }}>{issue.expectedFix}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Raw Responses */}
                <div style={{ padding: '20px', borderTop: '1px solid #e0e0e0' }}>
                  <h5 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 600, color: '#9c27b0' }}>
                    Raw Model Responses ({selectedResult.rawResponses?.length || 0})
                  </h5>
                  <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                    {selectedResult.rawResponses?.map((raw, i) => (
                      <pre key={i} style={{
                        background: '#1e1e1e', color: '#d4d4d4', padding: '12px', borderRadius: '6px', fontSize: '11px',
                        overflow: 'auto', marginBottom: '10px', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                      }}>
                        {raw}
                      </pre>
                    )) || <p style={{ color: '#999', fontStyle: 'italic' }}>No raw responses captured</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!isRunning && allResults.length === 0 && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center', color: '#666' }}>
              <Target size={48} style={{ marginBottom: '15px', opacity: 0.5 }} />
              <h3 style={{ margin: '0 0 10px', fontWeight: 600 }}>Ready to Benchmark</h3>
              <p style={{ margin: 0, fontSize: '14px' }}>
                Select models and click "Run All Scenarios" to compare performance
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Metric Card Component
// ---------------------------------------------------------------------------

function MetricCard({
  icon,
  label,
  value,
  color = '#333',
  subtitle,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
  subtitle?: string;
}) {
  return (
    <div style={{ padding: '12px', background: '#fafafa', borderRadius: '8px', textAlign: 'center' }}>
      <div style={{ color: '#666', marginBottom: '4px' }}>{icon}</div>
      <div style={{ fontSize: '20px', fontWeight: 700, color, fontFamily: 'monospace' }}>{value}</div>
      <div style={{ fontSize: '11px', color: '#666' }}>{label}</div>
      {subtitle && <div style={{ fontSize: '10px', color: '#999', marginTop: '2px' }}>{subtitle}</div>}
    </div>
  );
}
