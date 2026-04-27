import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { CreateTrainingModal, CreateTrainingPayload } from '../../../components/create-training-modal/create-training-modal';
import { Loading } from '../../../shared/loading/loading';
import { UserService } from '../../../contexts/user';
import { TrainerClientInfo } from '../../../contexts/user.types';
import { TrainersService } from '../../../contexts/trainers';
import { ApiError } from '../../../api/client';

@Component({
  selector: 'app-main',
  imports: [NzTableModule, NzButtonModule, NzIconModule, CreateTrainingModal, Loading],
  templateUrl: './main.html',
  styleUrl: './main.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Main implements OnInit {
  private readonly userService = inject(UserService);
  private readonly trainersService = inject(TrainersService);

  protected readonly isLoading = signal(true);
  protected readonly isCreateTrainingModalOpen = signal(false);
  protected readonly selectedClientId = signal<number | null>(null);
  protected readonly createTrainingError = signal<string | null>(null);
  protected readonly clients = signal<TrainerClientInfo[]>([]);

  ngOnInit(): void {
    void this.loadClients();
  }

  private async loadClients(): Promise<void> {
    this.isLoading.set(true);

    try {
      const clients = await this.userService.getAllClients();
      this.clients.set(clients);
    } catch {
      this.clients.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  protected openCreateTrainingModal(client: TrainerClientInfo): void {
    this.selectedClientId.set(client.id);
    this.createTrainingError.set(null);
    this.isCreateTrainingModalOpen.set(true);
  }

  protected closeCreateTrainingModal(): void {
    this.isCreateTrainingModalOpen.set(false);
    this.selectedClientId.set(null);
    this.createTrainingError.set(null);
  }

  protected async createTraining(payload: CreateTrainingPayload): Promise<void> {
    const clientId = this.selectedClientId();
    if (clientId === null) {
      this.createTrainingError.set('Не удалось определить ID клиента. Обновите страницу и попробуйте снова.');
      return;
    }

    try {
      this.createTrainingError.set(null);
      await this.trainersService.createTrainingForClient({
        clientId,
        date: payload.dateTime,
        durationMinutes: payload.durationMinutes,
        description: payload.description,
      });

      this.closeCreateTrainingModal();
    } catch (error: unknown) {
      this.createTrainingError.set(
        error instanceof ApiError ? error.message : 'Не удалось создать тренировку. Попробуйте снова.'
      );
    }
  }
}
