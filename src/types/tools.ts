export type ToolSlug =
  | 'attendance'
  | 'cgpa'
  | 'image-to-pdf'
  | 'target-cgpa'
  | 'study-timer';

export interface ToolNavItem {
  slug: ToolSlug;
  shortLabel: string;
  title: string;
  headline: string;
  subheading: string;
  metaTitle: string;
  metaDescription: string;
}

export interface FormulaRow {
  label: string;
  formula: string;
  note: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContent {
  guideTitle: string;
  introParagraphs: string[];
  formulaTitle: string;
  formulas: FormulaRow[];
  stepsTitle: string;
  steps: string[];
  faqs: FaqItem[];
}

export type LegalModalType = 'about' | 'privacy' | 'contact' | null;
