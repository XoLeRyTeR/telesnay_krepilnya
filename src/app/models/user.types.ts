export interface TrainerDto {
  user_id: number;
  login: string;
  first_name: string;
  last_name: string;
  phone: string;
  photo_base64: string | null;
  specialization: string;
  experience_years: number;
  bio: string;
  achievements: string;
  rating: number;
}

export interface UserWithTrainerDto {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  subscription_end_at: string | null;
  registered_at: string | null;
  subscription_days_left: number | null;
  trainer: TrainerDto | null;
}

export interface ClientListItemDto {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subscription_days_left: number | null;
  trainings_count: number;
}

export interface UserFullInfoDto {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  subscription_end_at: string | null;
  trainer_full_name: string | null;
}

export interface UserMainTrainerInfo {
  name: string;
  rating: number;
  specialization: string;
  experienceYears: number;
  bio: string;
  photo: string;
}

export interface UserMainInfo {
  fullName: string;
  subscriptionEndAt: Date | null;
  subscriptionDaysLeft: number | null;
  trainer: UserMainTrainerInfo | null;
}

export interface TrainerClientInfo {
  id: number | null;
  fullName: string;
  email: string;
  phone: string;
  subscriptionDaysLeft: number | null;
  trainingsCount: number;
}

export interface UserFullInfo {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  subscriptionEndAt: Date | null;
  trainerFullName: string | null;
}

export interface UpdateUserFullInfoPayload {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  subscriptionEndAt: Date | null;
  trainerFullName: string | null;
}

export interface CreateTrainerRequestPayload {
  trainer_id: number;
  message: string;
}