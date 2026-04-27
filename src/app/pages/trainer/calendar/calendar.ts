import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { NzCalendarModule } from 'ng-zorro-antd/calendar';
import { CommonModule } from '@angular/common';
import { Loading } from '../../../shared/loading/loading';
import { TrainingDescriptionCard } from '../../../components/training-description-card/training-description-card';
import { TrainingService } from '../../../contexts/training';

type TrainingListItem = {
  key: string;
  date: string;
  time: string;
  durationMinutes: number;
  trainerFullName: string;
  description: string;
};

@Component({
  selector: 'app-calendar',
  imports: [NzCalendarModule, CommonModule, Loading, TrainingDescriptionCard],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Calendar implements OnInit {
  private readonly trainingService = inject(TrainingService);

  readonly isLoading = signal(true);
  readonly selectedDate = signal(new Date());
  readonly trainings = signal<TrainingListItem[]>([]);

  readonly formattedDate = computed(() => {
    const d = this.selectedDate();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  });

  readonly trainingsForSelectedDate = computed(() => {
    const selectedDateKey = this.toDateKey(this.selectedDate());
    return this.trainings().filter((training) => training.date === selectedDateKey);
  });

  readonly trainingTimeMarksByDate = computed(() => {
    const marks = new Map<string, string[]>();

    for (const training of this.trainings()) {
      const dailyMarks = marks.get(training.date) ?? [];
      dailyMarks.push(training.time);
      marks.set(training.date, dailyMarks);
    }

    for (const dailyMarks of marks.values()) {
      dailyMarks.sort((a, b) => a.localeCompare(b));
    }

    return marks;
  });

  ngOnInit(): void {
    void this.loadTrainings();
  }

  onDateSelect(date: Date): void {
    this.selectedDate.set(date);
  }

  trainingTimeMarksForDate(date: Date): string[] {
    const dateKey = this.toDateKey(date);
    return this.trainingTimeMarksByDate().get(dateKey) ?? [];
  }

  private async loadTrainings(): Promise<void> {
    this.isLoading.set(true);

    try {
      const trainings = await this.trainingService.getTrainings();
      this.trainings.set(trainings.map((training) => this.toTrainingListItem(training)));
    } catch {
      this.trainings.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  private toTrainingListItem(training: {
    trainerId: number;
    userId: number;
    date: Date;
    durationMinutes: number;
    description: string;
    fullName: string;
  }): TrainingListItem {
    const key = `${training.trainerId}-${training.userId}-${training.date.toISOString()}`;
    const date = this.toDateKey(training.date);
    const time = this.toTime(training.date);

    return {
      key,
      date,
      time,
      durationMinutes: training.durationMinutes,
      trainerFullName: training.fullName,
      description: training.description,
    };
  }

  private toDateKey(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}-${month}-${day}`;
  }

  private toTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }
}
