
export type AppSection = 'SCHOOL' | 'SIMULATOR' | 'LAB' | 'WALL' | 'DASH' | 'LIBRARY';
export type Language = 'en' | 'gu' | 'hinglish';

export interface UserProfile {
  name: string;
  standard: string;
  board: string;
  targetExam: string;
  studyGoal: string;
  weakSubjects: string[];
  strengths: string[];
}

export interface AnalysisResult {
  summary: {
    points: string[];
    keywords: string[];
    rbiConnection: string;
  };
  story: string;
  table: {
    title: string;
    headers: string[];
    rows: string[][];
  };
}

export interface TextbookMaterial {
  chapterTitle: string;
  analysis: AnalysisResult;
  qaPairs: { question: string; answer: string; examTip: string }[];
}

export interface DoubtRecord {
  id: string;
  timestamp: string;
  question: string;
  answer: string;
  subject: string;
}

export interface QuizItem {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  content: string;
  likes: number;
  tags: string[];
  time: string;
}

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
}

export interface InterviewState {
  question: string;
  answer: string;
  feedback: string;
  isSimulating: boolean;
}
