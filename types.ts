
export interface Word {
  hanzi: string;
  pinyin: string;
  vietnamese: string;
}

export interface Lesson {
  id: number;
  title: string;
  vietnameseTitle: string;
  words: Word[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

export enum AppView {
  Home,
  Lesson,
  Quiz,
}
