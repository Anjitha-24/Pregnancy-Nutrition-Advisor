export type Trimester = '1' | '2' | '3';

export interface UserProfile {
  prePregnancyWeight: number; // in kg
  height: number; // in cm
  trimester: Trimester;
  week: number;
  allergies: string[];
  dietaryRestrictions: string[];
  dietaryPreference: 'Standard' | 'Vegetarian' | 'Vegan' | 'Gluten-Free' | 'Lactose-Free';
}

export interface DailyPlan {
  kilojoules: number;
  protein: number; // g
  folate: number; // mcg
  iron: number; // mg
  calcium: number; // mg
  iodine: number; // mcg
}

export interface MealPlanDraft {
  id: string;
  trimester: Trimester;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  nutritionalAnalysis: string;
  citations: Citation[];
  isApproved: boolean;
  editedAt?: string;
}

export interface Citation {
  id: string;
  claim: string;
  source: string;
  page: string;
  exactExcerpts: string;
}

export interface Symptom {
  id: string;
  name: string;
  severity: 'low' | 'moderate' | 'high';
  trimesterWarning?: string;
  isCustom?: boolean;
}

export interface SymptomLog {
  id: string;
  loggedAt: string;
  symptoms: string[];
  notes: string;
  urgencyLevel: 'normal' | 'concerning' | 'emergency';
  triageAdvice: string;
}

export interface ChatMessage {
  id: string;
  sender: 'patient' | 'assistant';
  text: string;
  timestamp: string;
  citations?: Citation[];
  thinkingSteps?: string[];
  isFlaggedBySafety?: boolean;
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0;
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): { category: string; description: string; expectedGain: string; color: string } {
  if (bmi < 18.5) {
    return {
      category: 'Underweight',
      description: 'Your pre-pregnancy BMI is below the standard range.',
      expectedGain: '12.5 to 18.0 kg',
      color: 'text-amber-600 border-amber-200 bg-amber-50',
    };
  } else if (bmi < 25) {
    return {
      category: 'Healthy',
      description: 'Your pre-pregnancy BMI is in the standard range.',
      expectedGain: '11.5 to 16.0 kg',
      color: 'text-emerald-700 border-emerald-200 bg-emerald-50',
    };
  } else if (bmi < 30) {
    return {
      category: 'Overweight',
      description: 'Your pre-pregnancy BMI is slightly above the standard range.',
      expectedGain: '7.0 to 11.5 kg',
      color: 'text-orange-600 border-orange-200 bg-orange-50',
    };
  } else {
    return {
      category: 'Obese',
      description: 'HIGH COGNITIVE ALERT: Elevated pre-pregnancy BMI increases susceptibility to gestational diabetes and elevated blood pressure. Clinical monitoring is essential.',
      expectedGain: '5.0 to 9.0 kg',
      color: 'text-red-700 border-red-200 bg-red-50 border-2 font-semibold',
    };
  }
}
