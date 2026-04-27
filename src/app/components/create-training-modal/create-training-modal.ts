import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';

export type CreateTrainingPayload = {
  dateTime: Date;
  durationMinutes: number;
  description: string;
};

@Component({
  selector: 'app-create-training-modal',
  imports: [ReactiveFormsModule, NzFormModule, NzDatePickerModule, NzInputModule, NzButtonModule],
  templateUrl: './create-training-modal.html',
  styleUrl: './create-training-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateTrainingModal {
  readonly closed = output<void>();
  readonly created = output<CreateTrainingPayload>();

  readonly form = new FormGroup({
    dateTime: new FormControl<Date | null>(null, { validators: [Validators.required] }),
    durationMinutes: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    description: new FormControl<string>('', { nonNullable: true }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    if (!value.dateTime || value.durationMinutes === null) {
      return;
    }

    this.created.emit({
      dateTime: value.dateTime,
      durationMinutes: value.durationMinutes,
      description: value.description,
    });
  }
}
