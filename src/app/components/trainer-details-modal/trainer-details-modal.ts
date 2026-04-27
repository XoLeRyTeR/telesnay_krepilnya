import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

export type TrainerDetailsData = {
  id: number;
  photo: string;
  grade: number;
  name: string;
  special: string;
  experience: number;
  about: string;
  achievements: string;
};

export type ConsultationRequestPayload = {
  trainerId: number;
  message: string;
};

@Component({
  selector: 'app-trainer-details-modal',
  imports: [NzIconModule],
  templateUrl: './trainer-details-modal.html',
  styleUrl: './trainer-details-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()'
  }
})
export class TrainerDetailsModal {
  readonly trainer = input.required<TrainerDetailsData>();

  readonly closed = output<void>();
  readonly consultationRequested = output<ConsultationRequestPayload>();
  readonly consultationModalOpen = signal(false);
  readonly consultationGoals = signal('');
  readonly canSubmitConsultation = computed(() => this.consultationGoals().trim().length > 0);

  close(): void {
    if (this.consultationModalOpen()) {
      this.closeConsultationModal();
      return;
    }

    this.closed.emit();
  }

  requestConsultation(): void {
    this.consultationModalOpen.set(true);
  }

  closeConsultationModal(): void {
    this.consultationModalOpen.set(false);
    this.consultationGoals.set('');
  }

  updateConsultationGoals(value: string): void {
    this.consultationGoals.set(value);
  }

  submitConsultation(): void {
    if (!this.canSubmitConsultation()) {
      return;
    }

    this.consultationRequested.emit({
      trainerId: this.trainer().id,
      message: this.consultationGoals().trim(),
    });
    this.closeConsultationModal();
    this.close();
  }
}
