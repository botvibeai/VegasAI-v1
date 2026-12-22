export interface LlmPriceItem {
  id: string;
  name: string;
  provider: string;
  inputPricePerM: number; // Dollars per 1M tokens
  outputPricePerM: number;
  latencyMs: number;
  contextWindow: string;
  trending: "up" | "down" | "stable";
  lastUpdated: string;
}

export interface AppShowcaseItem {
  id: string;
  name: string;
  tagline: string;
  targetAudience: string;
  uniqueFeatures: string[];
  marketSegment: string;
  activeUsers: number;
  conversionRate: number;
  mrr: number;
  historyMRR: number[]; // Sparkline details
  feedbackScore: number;
  deploymentStatus: "synced" | "monitoring" | "halted";
}

export interface SpreadsheetRecord {
  [key: string]: string;
}

export interface DynamicAlert {
  id: string;
  metricType: "llm_price" | "latency" | "mrr";
  targetObject: string; // Model name or App Name
  condition: "above" | "below";
  value: number;
  status: "active" | "triggered";
  triggeredAt?: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  appAdvertised: string;
  sourceType: string;
  date: string;
  analyzedDetails: any;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
