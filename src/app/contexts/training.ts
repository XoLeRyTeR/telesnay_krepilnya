import { Injectable } from '@angular/core';
import { apiClient } from '../api/client';
import { TrainingListItem, TrainingListItemDto } from '../models/training.types';

@Injectable({
  providedIn: 'root',
})
export class TrainingService {
  private readonly displayTimeOffsetHours = 3;

  async getTrainings(): Promise<TrainingListItem[]> {
    const trainings = await apiClient.get<TrainingListItemDto[]>('/trainings');

    return trainings
      .map((training) => this.toTrainingListItem(training))
      .filter((training): training is TrainingListItem => training !== null);
  }

  private toTrainingListItem(training: TrainingListItemDto): TrainingListItem | null {
    const parsedDate = new Date(training.date);
    if (Number.isNaN(parsedDate.getTime())) {
      return null;
    }

    parsedDate.setHours(parsedDate.getHours() + this.displayTimeOffsetHours);

    return {
      trainerId: training.trainer_id,
      userId: training.user_id,
      date: parsedDate,
      durationMinutes: training.duration_minutes,
      description: training.description,
      fullName: training.full_name,
    };
  }
}
