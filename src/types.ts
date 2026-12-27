export interface BasePhrase {
  id: string;
  text: string;
  meaning: string;
  phonetic: string;
  tip: string;
}

export interface Phrase extends BasePhrase {
  chunks: string[];
}

export interface FirstAidPhrase extends BasePhrase {
  chunks?: string[];
}

export interface Challenge {
  prompt: string;
  steps: string[];
  sample: string;
  sampleTranslation: string;
  adapt?: string;
}

export interface Level {
  id: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  outcome: string;
  exam?: boolean;
}

export interface Unit {
  id: string;
  levelId: string;
  number: string;
  title: string;
  englishTitle: string;
  description: string;
  phrases: Phrase[];
  challenge: Challenge;
}

export interface Curriculum {
  version: number;
  voice: string;
  title: string;
  levels: Level[];
  units: Unit[];
  firstAid: FirstAidPhrase[];
}

export type AppView = 'home' | 'progress' | 'answers';
export type SessionMode = 'lesson' | 'review';

export interface PracticeSession {
  mode: SessionMode;
  unitId: string;
  startedAt: number;
  returnView: AppView;
}

export interface AnswerReference {
  label: string;
  url: string;
}

export interface PersonalAnswer {
  id: string;
  zhTitle: string;
  question: string;
  answer: string;
  targetSeconds: number;
  keywords: string[];
  notes: string[];
  references?: AnswerReference[];
}

export interface PersonalAnswerBank {
  version: 1;
  title: string;
  answers: PersonalAnswer[];
}
