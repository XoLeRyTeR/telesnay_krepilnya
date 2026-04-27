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

export interface TrainerProcessingRequestDto {
  id: number;
  created_at: string;
  message: string;
  client_full_name: string;
  email: string;
  phone: string;
}

export interface AdminTrainerInfo {
  userId: number;
  login: string;
  firstName: string;
  lastName: string;
  phone: string;
  photoBase64: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  achievements: string;
  rating: number;
}

export interface CreateTrainerPayload {
  login: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  photoBase64: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  achievements: string;
  rating: number;
}

export interface UpdateTrainerPayload {
  login: string;
  firstName: string;
  lastName: string;
  phone: string;
  photoBase64: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  achievements: string;
  rating: number;
}

export interface TrainerProcessingRequestData {
  id: number;
  createdAt: string;
  message: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface CreateClientTrainingPayload {
  clientId: number;
  date: Date;
  durationMinutes: number;
  description: string;
}