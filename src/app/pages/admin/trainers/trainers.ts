import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { CreateTrainerModal, TrainerCreateData } from '../../../components/create-trainer-modal/create-trainer-modal';
import { EditTrainerModal, TrainerEditData } from '../../../components/edit-trainer-modal/edit-trainer-modal';
import { TrainersService } from '../../../contexts/trainers';
import { AdminTrainerInfo } from '../../../models/trainers.types';

type TrainerRow = {
  userId: number;
  login: string;
  firstName: string;
  lastName: string;
  name: string;
  phone: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  achievements: string;
  rating: number;
  photoBase64: string | null;
};

@Component({
  selector: 'app-trainers',
  imports: [NzTableModule, NzButtonModule, NzIconModule, EditTrainerModal, CreateTrainerModal],
  templateUrl: './trainers.html',
  styleUrl: './trainers.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Trainers {
  private readonly trainersService = inject(TrainersService);

  protected readonly trainers = signal<TrainerRow[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly editingTrainer = signal<TrainerEditData | null>(null);
  protected readonly editingTrainerPhotoPreview = signal<string | null>(null);
  protected readonly isCreateModalOpen = signal(false);

  constructor() {
    void this.loadTrainers();
  }

  protected openCreateModal(): void {
    this.isCreateModalOpen.set(true);
  }

  protected closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
  }

  protected openEditModal(trainer: TrainerRow): void {
    this.editingTrainer.set({
      userId: trainer.userId,
      login: trainer.login,
      firstName: trainer.firstName,
      lastName: trainer.lastName,
      phone: trainer.phone,
      photoBase64: trainer.photoBase64,
      specialization: trainer.specialization,
      experienceYears: trainer.experienceYears,
      bio: trainer.bio,
      achievements: trainer.achievements,
      rating: trainer.rating,
    });
    this.editingTrainerPhotoPreview.set(this.toPhotoPreview(trainer.photoBase64));
  }

  protected closeEditModal(): void {
    this.editingTrainer.set(null);
    this.editingTrainerPhotoPreview.set(null);
  }

  protected onEditingPhotoChanged(photoBase64: string | null): void {
    const current = this.editingTrainer();
    if (!current) {
      return;
    }

    this.editingTrainer.set({ ...current, photoBase64 });
    this.editingTrainerPhotoPreview.set(this.toPhotoPreview(photoBase64));
  }

  protected async saveTrainerChanges(updatedTrainer: TrainerEditData): Promise<void> {
    const initialTrainer = this.editingTrainer();
    if (!initialTrainer) {
      return;
    }

    try {
      this.isLoading.set(true);
      this.errorMessage.set(null);

      const saved = await this.trainersService.updateTrainer(initialTrainer.userId, {
        login: updatedTrainer.login.trim(),
        firstName: updatedTrainer.firstName.trim(),
        lastName: updatedTrainer.lastName.trim(),
        phone: updatedTrainer.phone.trim(),
        photoBase64: initialTrainer.photoBase64,
        specialization: updatedTrainer.specialization.trim(),
        experienceYears: updatedTrainer.experienceYears,
        bio: updatedTrainer.bio.trim(),
        achievements: updatedTrainer.achievements.trim(),
        rating: updatedTrainer.rating,
      });

      this.trainers.update((rows) =>
        rows.map((row) => (row.userId === initialTrainer.userId ? this.toTrainerRow(saved) : row))
      );
      this.closeEditModal();
    } catch {
      this.errorMessage.set('Не удалось сохранить изменения тренера.');
    } finally {
      this.isLoading.set(false);
    }
  }

  protected async createTrainer(payload: TrainerCreateData): Promise<void> {
    try {
      this.isLoading.set(true);
      this.errorMessage.set(null);

      const created = await this.trainersService.createTrainer({
        login: payload.login,
        password: payload.password,
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        photoBase64: payload.photoBase64,
        specialization: payload.specialization,
        experienceYears: payload.experienceYears,
        bio: payload.bio,
        achievements: payload.achievements,
        rating: payload.rating,
      });

      this.trainers.update((rows) => [this.toTrainerRow(created), ...rows]);
      this.closeCreateModal();
    } catch {
      this.errorMessage.set('Не удалось создать тренера.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private async loadTrainers(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const trainers = await this.trainersService.getAllTrainersAdmin();
      this.trainers.set(trainers.map((trainer) => this.toTrainerRow(trainer)));
    } catch {
      this.trainers.set([]);
      this.errorMessage.set('Не удалось загрузить тренеров.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private toTrainerRow(trainer: AdminTrainerInfo): TrainerRow {
    return {
      userId: trainer.userId,
      login: trainer.login,
      firstName: trainer.firstName,
      lastName: trainer.lastName,
      name: `${trainer.firstName} ${trainer.lastName}`.trim(),
      phone: trainer.phone,
      specialization: trainer.specialization,
      experienceYears: trainer.experienceYears,
      bio: trainer.bio,
      achievements: trainer.achievements,
      rating: trainer.rating,
      photoBase64: trainer.photoBase64,
    };
  }

  private toPhotoPreview(photoBase64: string | null): string | null {
    if (!photoBase64) {
      return null;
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
