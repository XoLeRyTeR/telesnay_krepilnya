import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';

export type UserEditData = {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  subscriptionEndAt: string;
  trainerFullName: string;
};

@Component({
  selector: 'app-edit-user-modal',
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule, NzIconModule],
  templateUrl: './edit-user-modal.html',
  styleUrl: './edit-user-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class EditUserModal {
  readonly user = input.required<UserEditData>();

  readonly closed = output<void>();
  readonly saved = output<UserEditData>();

  readonly form = new FormGroup({
    id: new FormControl<number>(0, { nonNullable: true, validators: [Validators.required] }),
    firstName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    subscriptionEndAt: new FormControl<string>('', { nonNullable: true }),
    trainerFullName: new FormControl<string>({ value: '', disabled: true }, { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const user = this.user();
      this.form.setValue(
        {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          email: user.email,
          subscriptionEndAt: user.subscriptionEndAt,
          trainerFullName: user.trainerFullName,
        },
        { emitEvent: false }
      );
    });
  }

  close(): void {
    this.closed.emit();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saved.emit(this.form.getRawValue());
  }
}
