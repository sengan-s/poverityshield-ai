
export type Language = 'en' | 'hi' | 'ta';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{ title: string; uri: string }>;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  language: Language;
}

export enum QueryCategory {
  WELFARE = 'Welfare Scheme Information',
  ELIGIBILITY = 'Eligibility Check',
  APPLICATION = 'Application Guidance',
  EMPLOYMENT = 'Employment / Skill Support',
  FINANCIAL = 'Financial Assistance',
  EMERGENCY = 'Emergency Poverty Support',
  UNKNOWN = 'Unknown'
}
