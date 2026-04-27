import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';

export type TrainerEditData = {
  userId: number;
  login: string;
  firstName: string;
  lastName: string;
  phone: string;
  photoBase64: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  achievements: string;
  rating: number;
};

@Component({
  selector: 'app-edit-trainer-modal',
  imports: [
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzButtonModule,
    NzIconModule,
  ],
  templateUrl: './edit-trainer-modal.html',
  styleUrl: './edit-trainer-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class EditTrainerModal {
  readonly trainer = input.required<TrainerEditData>();

  readonly closed = output<void>();
  readonly saved = output<TrainerEditData>();

  readonly photoPreview = input<string | null>(null);
  readonly photoChanged = output<string | null>();

  readonly form = new FormGroup({
    userId: new FormControl<number>(0, { nonNullable: true, validators: [Validators.required] }),
    login: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    firstName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    specialization: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    experienceYears: new FormControl<number>(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    bio: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    achievements: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    rating: new FormControl<number>(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(5)],
    }),
  });

  constructor() {
    effect(() => {
      const trainer = this.trainer();
      this.form.setValue(
        {
          userId: trainer.userId,
          login: trainer.login,
          firstName: trainer.firstName,
          lastName: trainer.lastName,
          phone: trainer.phone,
          specialization: trainer.specialization,
          experienceYears: trainer.experienceYears,
          bio: trainer.bio,
          achievements: trainer.achievements,
          rating: trainer.rating,
        },
        { emitEvent: false }
      );
    });
  }

  close(): void {
    this.closed.emit();
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const encoded = await this.toBase64(file);
    this.photoChanged.emit(encoded);
    input.value = '';
  }

  clearPhoto(): void {
    this.photoChanged.emit(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saved.emit({
      ...value,
      photoBase64: this.trainer().photoBase64,
    });
  }

  private async toBase64(file: File): Promise<string> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

    const commaIndex = dataUrl.indexOf(',');
    return commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
  }
}
