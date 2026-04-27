import { Injectable } from '@angular/core';
import { apiClient } from '../api/client';
import { TrainerDetailsData } from '../components/trainer-details-modal/trainer-details-modal';
import {
  AdminTrainerInfo,
  CreateClientTrainingPayload,
  CreateTrainerPayload,
  TrainerDto,
  TrainerProcessingRequestData,
  TrainerProcessingRequestDto,
  UpdateTrainerPayload,
} from '../models/trainers.types';

@Injectable({
  providedIn: 'root',
})
export class TrainersService {
  private readonly fallbackPhoto = 'assets/images/spartak_gorizont.jpg';

  async getAllTrainersAdmin(): Promise<AdminTrainerInfo[]> {
    const trainers = await apiClient.get<TrainerDto[]>('/trainer/all');
    return trainers.map((trainer) => this.toAdminTrainerInfo(trainer));
  }

  async createTrainer(payload: CreateTrainerPayload): Promise<AdminTrainerInfo> {
    const trainer = await apiClient.post<TrainerDto>('/trainer/create', {
      login: payload.login,
      password: payload.password,
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone,
      photo_base64: payload.photoBase64,
      specialization: payload.specialization,
      experience_years: payload.experienceYears,
      bio: payload.bio,
      achievements: payload.achievements,
      rating: payload.rating,
    });

    return this.toAdminTrainerInfo(trainer);
  }

  async updateTrainer(trainerId: number, payload: UpdateTrainerPayload): Promise<AdminTrainerInfo> {
    const trainer = await apiClient.put<TrainerDto>(`/trainer/update/${trainerId}`, {
      login: payload.login,
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone,
      photo_base64: payload.photoBase64,
      specialization: payload.specialization,
      experience_years: payload.experienceYears,
      bio: payload.bio,
      achievements: payload.achievements,
      rating: payload.rating,
    });

    return this.toAdminTrainerInfo(trainer);
  }

  async getAllTrainers(): Promise<TrainerDetailsData[]> {
    const trainers = await apiClient.get<TrainerDto[]>('/all_trainers');
    return trainers.map((trainer) => this.toTrainerDetailsData(trainer));
  }

  async getProcessingRequestsForTrainer(): Promise<TrainerProcessingRequestData[]> {
    const requests = await apiClient.get<TrainerProcessingRequestDto[]>('/trainer/requests/processing');
    return requests.map((request) => this.toTrainerProcessingRequestData(request));
  }

  async updateRequestStatus(requestId: number, status: 'accepted' | 'rejected'): Promise<void> {
    await apiClient.post<void>('/trainer/requests/status', {
      request_id: requestId,
      status,
    });
  }

  async createTrainingForClient(payload: CreateClientTrainingPayload): Promise<void> {
    await apiClient.post<void>('/trainer/trainings', {
      client_id: payload.clientId,
      date: payload.date.toISOString(),
      duration_minutes: payload.durationMinutes,
      description: payload.description.trim(),
    });
  }

  private toTrainerDetailsData(trainer: TrainerDto): TrainerDetailsData {
    return {
      id: trainer.user_id,
      photo: this.toPhotoSrc(trainer.photo_base64),
      grade: trainer.rating,
      name: `${trainer.first_name} ${trainer.last_name}`.trim(),
      special: trainer.specialization,
      experience: trainer.experience_years,
      about: trainer.bio,
      achievements: trainer.achievements,
    };
  }

  private toAdminTrainerInfo(trainer: TrainerDto): AdminTrainerInfo {
    return {
      userId: trainer.user_id,
      login: trainer.login,
      firstName: trainer.first_name,
      lastName: trainer.last_name,
      phone: trainer.phone,
      photoBase64: trainer.photo_base64,
      specialization: trainer.specialization,
      experienceYears: trainer.experience_years,
      bio: trainer.bio,
      achievements: trainer.achievements,
      rating: trainer.rating,
    };
  }

  private toTrainerProcessingRequestData(
    request: TrainerProcessingRequestDto,
  ): TrainerProcessingRequestData {
    return {
      id: request.id,
      createdAt: request.created_at,
      message: request.message,
      fullName: request.client_full_name,
      email: request.email,
      phone: request.phone,
    };
  }

  private toPhotoSrc(photoBase64: string | null): string {
    if (!photoBase64) {
      return this.fallbackPhoto;
    }

    return `data:${this.resolveMimeType(photoBase64)};base64,${photoBase64}`;
  }

  private resolveMimeType(photoBase64: string): string {
    if (photoBase64.startsWith('iVBOR')) {
      return 'image/png';
    }

    if (photoBase64.startsWith('/9j/')) {
      return 'image/jpeg';
    }

    if (photoBase64.startsWith('R0lGOD')) {
      return 'image/gif';
    }

    if (photoBase64.startsWith('UklGR')) {
      return 'image/webp';
    }

    return 'image/jpeg';
  }
}
