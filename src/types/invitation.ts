export type StepId = 0 | 1 | 2 | 3 | 4 | 5;

export type AfterPlanCategory = 'comer' | 'beber_bailar';

export type FoodOptionId =
  | 'hamburguesa'
  | 'arroz_chino'
  | 'pasticho'
  | 'sushi'
  | 'pollo'
  | 'shawarma'
  | 'otro';

export interface FoodOption {
  id: FoodOptionId;
  label: string;
  emoji: string;
}

export interface AfterPlanSelection {
  category: AfterPlanCategory;
  categoryLabel: string;
  foodOption?: FoodOptionId;
  foodLabel?: string;
  customFoodText?: string;
  extraNote?: string;
}

export interface TelemetryMetrics {
  startedAt: string;
  completedAt?: string;
  heartTaps: number;
  kellyDodgeAttempts: number;
  noButtonClicks: number;
  stepDurationsSeconds: Record<number, number>;
  deviceInfo: string;
}

export interface InvitationPersistState {
  completed: boolean;
  letterOpened: boolean;
  letterClosed: boolean;
  afterPlan?: AfterPlanSelection;
  completedAt?: string;
  notificationSent: boolean;
}
