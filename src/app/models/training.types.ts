export interface TrainingListItemDto {
  trainer_id: number;
  user_id: number;
  date: string;
  duration_minutes: number;
  description: string;
  full_name: string;
}

export interface TrainingListItem {
  trainerId: number;
  userId: number;
  date: Date;
  durationMinutes: number;
  description: string;
  fullName: string;
}