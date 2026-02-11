
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ResumeScanResult {
  score: number;
  highlights: string[];
  quickWins: string[];
  suggestedTheme: string;
}

export interface TailoredResumeResult {
  tailoredResumeMarkdown: string;
  coverLetterMarkdown: string;
  applicationStrategy: string;
  matchScore: number;
  keyKeywordsFound: string[];
  missingKeywords: string[];
  suggestedAdjustments: string[];
  profileBoosters: string[];
  sources?: GroundingSource[];
}

export interface JobProfile {
  title: string;
  description: string;
  company?: string;
  url?: string;
}

export interface SavedResume {
  id: string;
  baseResume: string;
  jobTitle: string;
  company?: string;
  result: TailoredResumeResult;
  timestamp: number;
}
