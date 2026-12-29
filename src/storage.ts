import { SEED_REPORTS } from "./seed";
import type { Report } from "./types";

const KEY = "civicsnap.reports.v1";
const VOTE_KEY = "civicsnap.votes.v1";

export function loadReports(): Report[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(SEED_REPORTS));
    return [...SEED_REPORTS];
  }
  try {
    const parsed = JSON.parse(raw) as Report[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_REPORTS];
  } catch {
    return [...SEED_REPORTS];
  }
}

export function saveReports(reports: Report[]) {
  localStorage.setItem(KEY, JSON.stringify(reports));
}

export function resetReports(): Report[] {
  localStorage.setItem(KEY, JSON.stringify(SEED_REPORTS));
  localStorage.removeItem(VOTE_KEY);
  return [...SEED_REPORTS];
}

export function loadVotes(): string[] {
  try {
    return JSON.parse(localStorage.getItem(VOTE_KEY) || "[]") as string[];
  } catch {
    return [];
  }
}

export function saveVotes(ids: string[]) {
  localStorage.setItem(VOTE_KEY, JSON.stringify(ids));
}
