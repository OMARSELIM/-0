
export interface FileData {
  name: string;
  size: number;
  type: string;
  content?: string;
  base64?: string;
  lastModified: number;
}

export interface AnalysisResult {
  summary: string;
  keyPoints: string[];
  securityRating: 'آمن' | 'تحذير' | 'خطر';
  detailedAnalysis: string;
}
