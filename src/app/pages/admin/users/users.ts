import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzTableModule } from 'ng-zorro-antd/table';
import { EditUserModal, UserEditData } from '../../../components/edit-user-modal/edit-user-modal';
import { UserService } from '../../../contexts/user';
import { UserFullInfo } from '../../../models/user.types';

type UserRow = UserEditData;

@Component({
  selector: 'app-users',
  imports: [NzTableModule, NzButtonModule, NzIconModule, NzPaginationModule, EditUserModal],
  templateUrl: './users.html',
  styleUrl: './users.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Users {
  private readonly userService = inject(UserService);

  protected readonly users = signal<UserRow[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly pageIndex = signal(1);
  protected readonly pageSize = 10;
  protected readonly total = signal(0);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly editingUser = signal<UserRow | null>(null);

  constructor() {
    void this.loadPage(1);
  }

  protected openEditModal(user: UserRow): void {
    this.editingUser.set({ ...user });
  }

  protected closeEditModal(): void {
    this.editingUser.set(null);
  }

  protected async saveUserChanges(updatedUser: UserRow): Promise<void> {
    const initialUser = this.editingUser();
    if (!initialUser) {
      return;
    }

    try {
      this.isLoading.set(true);
      this.errorMessage.set(null);

      const savedUser = await this.userService.updateUserFullInfo({
        id: updatedUser.id,
        email: updatedUser.email.trim(),
        firstName: updatedUser.firstName.trim(),
        lastName: updatedUser.lastName.trim(),
        phone: this.toNullableString(updatedUser.phone),
        subscriptionEndAt: this.parseDateInput(updatedUser.subscriptionEndAt),
        trainerFullName: this.toNullableString(updatedUser.trainerFullName),
      });

      this.users.update((rows) =>
        rows.map((row) => (row.id === initialUser.id ? this.toUserRow(savedUser) : row))
      );
      this.closeEditModal();
    } catch {
      this.errorMessage.set('Не удалось сохранить изменения пользователя.');
    } finally {
      this.isLoading.set(false);
    }
  }

  protected onPageIndexChange(nextPage: number): void {
    if (nextPage === this.pageIndex()) {
      return;
    }

    void this.loadPage(nextPage);
  }

  private async loadPage(page: number): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const skip = (page - 1) * this.pageSize;
      const users = await this.userService.getAllUsers(skip, this.pageSize);
      this.users.set(users.map((user) => this.toUserRow(user)));
      this.pageIndex.set(page);

      const hasNextPage = users.length === this.pageSize;
      const computedTotal = hasNextPage
        ? page * this.pageSize + 1
        : (page - 1) * this.pageSize + users.length;
      this.total.set(computedTotal);
    } catch {
      this.users.set([]);
      this.total.set(0);
      this.errorMessage.set('Не удалось загрузить пользователей.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private toUserRow(user: UserFullInfo): UserRow {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      email: user.email,
      subscriptionEndAt: this.toDateTimeLocalValue(user.subscriptionEndAt),
      trainerFullName: user.trainerFullName ?? '-',
    };
  }

  private toDateTimeLocalValue(value: Date | null): string {
    if (!value) {
      return '';
    }

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    const hours = String(value.getHours()).padStart(2, '0');
    const minutes = String(value.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  private parseDateInput(value: string): Date | null {
    const normalizedValue = value.trim();
    if (!normalizedValue) {
      return null;
    }

    const parsedDate = new Date(normalizedValue);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private toNullableString(value: string): string | null {
    const normalizedValue = value.trim();
    return normalizedValue ? normalizedValue : null;
  }
}
