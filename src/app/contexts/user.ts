import { Injectable } from '@angular/core';
import { apiClient } from '../api/client';
import {
  ClientListItemDto,
  CreateTrainerRequestPayload,
  TrainerClientInfo,
  TrainerDto,
  UpdateUserFullInfoPayload,
  UserFullInfo,
  UserFullInfoDto,
  UserMainInfo,
  UserMainTrainerInfo,
  UserWithTrainerDto,
} from '../models/user.types';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly fallbackTrainerPhoto = 'assets/images/spartak.png';

  async getAllUsers(skip = 0, limit = 10): Promise<UserFullInfo[]> {
    const query = new URLSearchParams({
      skip: String(skip),
      limit: String(limit),
    });

    const users = await apiClient.get<UserFullInfoDto[]>(`/user/all?${query.toString()}`);
    return users.map((user) => this.toUserFullInfo(user));
  }

  async updateUserFullInfo(payload: UpdateUserFullInfoPayload): Promise<UserFullInfo> {
    const updatedUser = await apiClient.put<UserFullInfoDto>('/user/update', {
      id: payload.id,
      email: payload.email,
      first_name: payload.firstName,
      last_name: payload.lastName,
      phone: payload.phone,
      subscription_end_at: payload.subscriptionEndAt?.toISOString() ?? null,
      trainer_full_name: payload.trainerFullName,
    });

    return this.toUserFullInfo(updatedUser);
  }

  async getAllClients(): Promise<TrainerClientInfo[]> {
    const dto = await apiClient.get<ClientListItemDto[]>('/trainer/clients');
    return dto.map((client) => this.toTrainerClientInfo(client));
  }

  async getCurrentUserMainInfo(): Promise<UserMainInfo> {
    const dto = await apiClient.get<UserWithTrainerDto>('/user/me');
    return this.toUserMainInfo(dto);
  }

  async extendSubscription(months: number): Promise<UserMainInfo> {
    const dto = await apiClient.post<UserWithTrainerDto>('/user/extend-subscription', months);
    return this.toUserMainInfo(dto);
  }

  async createTrainerRequest(trainerId: number, message: string): Promise<void> {
    const payload: CreateTrainerRequestPayload = {
      trainer_id: trainerId,
      message,
    };

    await apiClient.post<unknown>('/user/trainer-requests', payload);
  }

  private toUserMainInfo(dto: UserWithTrainerDto): UserMainInfo {
    return {
      fullName: `${dto.first_name} ${dto.last_name}`.trim(),
      subscriptionEndAt: this.parseDate(dto.subscription_end_at),
      subscriptionDaysLeft: dto.subscription_days_left,
      trainer: dto.trainer ? this.toTrainerInfo(dto.trainer) : null,
    };
  }

  private toTrainerClientInfo(dto: ClientListItemDto): TrainerClientInfo {
    return {
      id: dto.id,
      fullName: dto.full_name,
      email: dto.email,
      phone: dto.phone ?? '-',
      subscriptionDaysLeft: dto.subscription_days_left,
      trainingsCount: dto.trainings_count,
    };
  }

  private toUserFullInfo(dto: UserFullInfoDto): UserFullInfo {
    return {
      id: dto.id,
      email: dto.email,
      firstName: dto.first_name,
      lastName: dto.last_name,
      phone: dto.phone,
      subscriptionEndAt: this.parseDate(dto.subscription_end_at),
      trainerFullName: dto.trainer_full_name,
    };
  }

  private toTrainerInfo(trainer: TrainerDto): UserMainTrainerInfo {
    return {
      name: `${trainer.first_name} ${trainer.last_name}`.trim(),
      rating: trainer.rating,
      specialization: trainer.specialization,
      experienceYears: trainer.experience_years,
      bio: trainer.bio,
      photo: this.toPhotoSrc(trainer.photo_base64),
    };
  }

  private parseDate(value: string | null): Date | null {
    if (!value) {
      return null;
    }

    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private toPhotoSrc(photoBase64: string | null): string {
    if (!photoBase64) {
      return this.fallbackTrainerPhoto;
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
