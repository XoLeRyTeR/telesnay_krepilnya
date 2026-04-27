import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';

export type TrainerCreateData = {
  login: string;
  password: string;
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
  selector: 'app-create-trainer-modal',
  imports: [
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzButtonModule,
    NzIconModule,
  ],
  templateUrl: './create-trainer-modal.html',
  styleUrl: './create-trainer-modal.css',
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class CreateTrainerModal {
  readonly closed = output<void>();
  readonly created = output<TrainerCreateData>();

  readonly photoBase64 = signal<string | null>(null);
  readonly photoPreview = signal<string | null>(null);

  readonly form = new FormGroup({
    login: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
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

  close(): void {
    this.closed.emit();
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const dataUrl = await this.toDataUrl(file);
    const commaIndex = dataUrl.indexOf(',');
    this.photoBase64.set(commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl);
    this.photoPreview.set(dataUrl);
    input.value = '';
  }

  clearPhoto(): void {
    this.photoBase64.set(null);
    this.photoPreview.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.created.emit({
      ...value,
      login: value.login.trim(),
      password: value.password,
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      phone: value.phone.trim(),
      specialization: value.specialization.trim(),
      bio: value.bio.trim(),
      achievements: value.achievements.trim(),
      photoBase64: this.photoBase64(),
    });
  }

  private async toDataUrl(file: File): Promise<string> {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }
}
