import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EvalErrorCode, ScoreModel } from '../services/evalService';
import type { SchrijfCriterionKey, SchrijfKind } from '../lib/schrijfCriteria';

/**
 * Writing scores and exam results, kept on the device (localStorage `nt2-schrijven-eval`).
 * - `scores`: one per task, model and answer text, so the same answer is never sent twice under
 *   the same instructions (cost rule, CLAUDE.md 2026-12-19).
 * - `results`: one row per handed-in attempt, with its answers, so a result outlives
 *   "Take the exam again" (user decision 2026-12-28: history now, the progress chart later).
 * - `runs`: the evaluation going on now (not stored).
 */

export type SchrijfErrorKind = 'grammatica' | 'spelling' | 'woordgebruik' | 'interpunctie' | 'genus';

/** One scored answer, as api/score-writing.ts returns it. */
/** One clause of a sentence-task answer, as the scorer read it. */
export interface SchrijfClause {
  text: string;
  subordinate: boolean;
  subject: string;
  finiteVerb: string;
  verbPlace: 'first' | 'second' | 'closing-group' | 'elsewhere' | 'none';
  agrees: boolean;
  tenseFits: boolean;
}

export interface SchrijfScore {
  taskId: string;
  kind: SchrijfKind;
  model: ScoreModel;
  lang: 'tr' | 'en';
  words: number;
  empty: boolean;
  criteria: { key: SchrijfCriterionKey; score: number; max: number; reason: string }[];
  total: number;
  max: number;
  parts: { part: string; done: 'yes' | 'partly' | 'no'; note: string }[];
  construction: { asked: 'bijzin' | 'inversie' | 'te-infinitief' | 'none'; used: boolean; note: string } | null;
  /** Sentence tasks, from talimat 2027-01-02.3 on: the pointing words after the answer and whether it gives what they point to. */
  context?: { after: string; found: boolean; note: string };
  /** Sentence tasks, from talimat 2026-12-28.4 on: Claude's verb check, clause by clause. */
  clauses?: SchrijfClause[];
  misread: boolean;
  copied: string[];
  errors: { fragment: string; correction: string; kind: SchrijfErrorKind }[];
  /** The fixed rules of the official model the server applied to Claude's scores. */
  adjusted: string[];
  feedback: string;
  /** From talimat 2026-12-29.1 on: the feedback or reasons read as Dutch, not the language asked. */
  wrongLanguage?: boolean;
  scoringApproved: boolean;
  rubricVersion: string;
  servedBy: string | null;
  usage: { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number; costUsd: number } | null;
  createdAt: number;
}

export interface SchrijfTaskResult {
  taskId: string;
  /** empty = no answer (0 points, no call); error = the call failed (counts as 0 until tried again). */
  status: 'scored' | 'empty' | 'error' | 'not-evaluated';
  score?: SchrijfScore;
  errorCode?: EvalErrorCode;
}

export interface SchrijfExamResult {
  id: string;               // `${setKey}|${attemptStartedAt}`
  setKey: string;
  attemptStartedAt: number;
  handedInAt: number;
  usedMs: number;
  timeUp: boolean;
  createdAt: number;
  updatedAt: number;
  answers: Record<string, string>;
  tasks: SchrijfTaskResult[];
}

export interface SchrijfRun {
  running: boolean;
  planned: number;
  finished: number;
  error: EvalErrorCode | null;
}

interface SchrijfEvalStore {
  scores: Record<string, SchrijfScore>;
  results: SchrijfExamResult[];
  runs: Record<string, SchrijfRun>;
  putScore: (key: string, score: SchrijfScore) => void;
  putResult: (r: SchrijfExamResult) => void;
  setRun: (setKey: string, patch: Partial<SchrijfRun>) => void;
}

export const IDLE_RUN: SchrijfRun = { running: false, planned: 0, finished: 0, error: null };

export const useSchrijfEvalStore = create<SchrijfEvalStore>()(
  persist(
    (set) => ({
      scores: {},
      results: [],
      runs: {},
      putScore: (key, score) => set((s) => ({ scores: { ...s.scores, [key]: score } })),
      putResult: (r) => set((s) => {
        const i = s.results.findIndex((x) => x.id === r.id);
        if (i < 0) return { results: [...s.results, r] };
        const results = [...s.results];
        results[i] = r;
        return { results };
      }),
      setRun: (setKey, patch) => set((s) => ({
        runs: { ...s.runs, [setKey]: { ...(s.runs[setKey] ?? IDLE_RUN), ...patch } },
      })),
    }),
    {
      name: 'nt2-schrijven-eval',
      partialize: (s) => ({ scores: s.scores, results: s.results }),
    },
  ),
);
