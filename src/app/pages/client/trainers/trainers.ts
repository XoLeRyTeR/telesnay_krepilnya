import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrainerCard } from '../../../components/trainer-card/trainer-card';
import { Loading } from '../../../shared/loading/loading';
import { Empty } from '../../../shared/empty/empty';
import { ConsultationRequestPayload, TrainerDetailsData, TrainerDetailsModal } from '../../../components/trainer-details-modal/trainer-details-modal';
import { TrainersService } from '../../../contexts/trainers';
import { UserService } from '../../../contexts/user';

@Component({
  selector: 'app-trainers',
  imports: [TrainerCard, Loading, Empty, CommonModule, TrainerDetailsModal],
  templateUrl: './trainers.html',
  styleUrl: './trainers.css',
})
export class Trainers implements OnInit {
  private readonly trainersService = inject(TrainersService);
  private readonly userService = inject(UserService);

  isLoading = signal(true);
  trainers = signal<TrainerDetailsData[]>([]);
  selectedTrainer = signal<TrainerDetailsData | null>(null);
  toastMessage = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');

  ngOnInit() {
    void this.loadTrainers();
  }

  private async loadTrainers(): Promise<void> {
    this.isLoading.set(true);

    try {
      const trainers = await this.trainersService.getAllTrainers();
      this.trainers.set(trainers);
    } catch {
      this.trainers.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  openTrainerDetails(trainer: TrainerDetailsData): void {
    this.selectedTrainer.set(trainer);
  }

  closeTrainerDetails(): void {
    this.selectedTrainer.set(null);
  }

  async requestConsultation(payload: ConsultationRequestPayload): Promise<void> {
    try {
      await this.userService.createTrainerRequest(payload.trainerId, payload.message);
      this.showToast('Вы успешно записались', 'success');
    } catch {
      this.showToast('Возникла какая-то ошибка', 'error');
    }
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    this.toastType.set(type);
    this.toastMessage.set(message);

    setTimeout(() => {
      this.toastMessage.set(null);
    }, 3000);
  }
}

