export interface Subject {
  id: string;
  name: string;
  category: string;
  type: string;
  description: string;
  recommendedMajors: string[];
  group: 1 | 2 | 3 | 4;
  units?: number;
  isSuneung?: boolean;
  evaluationType?: string;
}

export interface RecommendedAddition {
  name: string;
  reason: string;
}

export interface AnalysisReport {
  suitabilityScore: number;
  evaluationSummary: string;
  strengths: string[];
  weaknesses: string[];
  recommendedAdditions: RecommendedAddition[];
  learningDirections: string[];
  gradeStrategyAdvice: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface MajorGroup {
  id: string;
  name: string;
  description: string;
  exampleMajors: string[];
  essentialSubjects: string[];
  recommendedSubjects: string[];
}

