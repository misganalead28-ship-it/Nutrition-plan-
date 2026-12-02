export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export type MealSlotKey = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export type FastingSeasonKey =
  | 'hudade'
  | 'filseta'
  | 'nebiyat'
  | 'hawaryat'
  | 'nenewe';

export type BloodSugarTiming =
  | 'fasting'
  | 'before_meal'
  | 'after_meal_2h'
  | 'bedtime';

export type InsulinTimingKey =
  | 'before_breakfast'
  | 'before_lunch'
  | 'before_dinner'
  | 'bedtime';

export interface MealPlanItem {
  id: string;
  slot: MealSlotKey;
  slotAm: string;
  timeAm: string;
  titleAm: string;
  ingredientsAm: string[];
  portionAm: string;
  glycemicTipAm: string;
  costNoteAm: string;
  isFasting: boolean;
}

export interface DayPlan {
  dayKey: DayKey;
  dayAm: string;
  shortAm: string;
  isAlwaysFastingInRegularWeek: boolean;
  regularMeals: MealPlanItem[];
  fastingMeals: MealPlanItem[];
}

export interface BloodSugarReading {
  id: string;
  valueMgDl: number;
  timing: BloodSugarTiming;
  recordedAtIso: string;
  note?: string;
}

export interface InsulinScheduleItem {
  id: string;
  labelAm: string;
  insulinTypeAm: string;
  doseUnits: number;
  time24: string; // HH:MM
  timingKey: InsulinTimingKey;
  enabled: boolean;
}

export interface InsulinLog {
  id: string;
  scheduleId: string;
  labelAm: string;
  insulinTypeAm: string;
  doseUnits: number;
  takenAtIso: string;
  dateKey: string; // YYYY-MM-DD
  status: 'taken' | 'skipped';
  note?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestampIso: string;
}

export interface PatientProfile {
  nameAm: string;
  nameEn: string;
  age: number;
  genderAm: string;
  targetFastingMin: number;
  targetFastingMax: number;
  targetPostMealMax: number;
}

export interface LocalFoodGuideItem {
  nameAm: string;
  categoryAm: string;
  giLevel: 'low' | 'medium' | 'limit';
  giLabelAm: string;
  guidanceAm: string;
  fastingFriendly: boolean;
}

export interface IntegratedGuidance {
  level: 'good' | 'caution' | 'alert';
  headlineAm: string;
  nutritionAdviceAm: string;
  insulinAdviceAm: string;
  actionSummaryAm: string;
}
