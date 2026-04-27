import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RequestCard } from '../../../components/request-card/request-card';
import { Empty } from '../../../shared/empty/empty';
import { Loading } from '../../../shared/loading/loading';
import { TrainersService } from '../../../contexts/trainers';
import { TrainerProcessingRequestData } from '../../../models/trainers.types';

@Component({
  selector: 'app-requests',
  imports: [RequestCard, Loading, Empty],
  templateUrl: './requests.html',
  styleUrl: './requests.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Requests implements OnInit {
  private readonly trainersService = inject(TrainersService);

  protected readonly isLoading = signal(true);
  protected readonly requests = signal<TrainerProcessingRequestData[]>([]);
  protected readonly isProcessing = signal(false);

  ngOnInit(): void {
    void this.loadRequests();
  }

  protected async onApproveRequest(requestId: number): Promise<void> {
    await this.updateRequestStatus(requestId, 'accepted');
  }

  protected async onRejectRequest(requestId: number): Promise<void> {
    await this.updateRequestStatus(requestId, 'rejected');
  }

  private async updateRequestStatus(requestId: number, status: 'accepted' | 'rejected'): Promise<void> {
    this.isProcessing.set(true);

    try {
      await this.trainersService.updateRequestStatus(requestId, status);
      await this.loadRequests();
    } catch {
      // Error handling could be added here (e.g., show toast)
    } finally {
      this.isProcessing.set(false);
    }
  }

  private async loadRequests(): Promise<void> {
    this.isLoading.set(true);

    try {
      const requests = await this.trainersService.getProcessingRequestsForTrainer();
      this.requests.set(requests);
    } catch {
      this.requests.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }
}
