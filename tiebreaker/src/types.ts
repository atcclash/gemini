export interface AnalysisResponse {
  summary: string;
  prosConsA: {
    pros: string[];
    cons: string[];
    hiddenFactors: string[];
  };
  prosConsB: {
    pros: string[];
    cons: string[];
    hiddenFactors: string[];
  };
  comparisonTable: Array<{
    featureName: string;
    optionAValue: string;
    optionBValue: string;
    optionAScore: number;
    optionBScore: number;
    nuance: string;
  }>;
  swotA: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  swotB: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  neutralVerdict: string;
  devilsAdvocate: {
    commonBiasDetected: string;
    challengeToOptionA: string;
    challengeToOptionB: string;
    rebuttalSelfReflectionQuestions: string[];
  };
}

export interface DecisionSession {
  id: string;
  dilemma: string;
  optionA: string;
  optionB: string;
  userPriorities: string;
  createdAt: string;
  analysis: AnalysisResponse;
}

export interface PresetPreset {
  id: string;
  title: string;
  dilemma: string;
  optionA: string;
  optionB: string;
  userPriorities: string;
  iconName: string;
}
