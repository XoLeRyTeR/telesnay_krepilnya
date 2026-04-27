import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { Loading } from '../../../shared/loading/loading';
import { RenewSubscriptionModal, RenewalPlan } from '../../../components/renew-subscription-modal/renew-subscription-modal';
import { UserService } from '../../../contexts/user';
import { UserMainInfo } from '../../../models/user.types';

@Component({
  selector: 'app-main',
  imports: [NzIconModule, NzButtonModule, CommonModule, Loading, RenewSubscriptionModal],
  templateUrl: './main.html',
  styleUrl: './main.css',
})
export class Main implements OnInit {
  private readonly userService = inject(UserService);

  isLoading = signal(true);
  isRenewModalOpen = signal(false);
  errorMessage = signal<string | null>(null);
  userInfo = signal<UserMainInfo | null>(null);

  readonly trainer = computed(() => this.userInfo()?.trainer ?? null);
  readonly subscriptionEndAt = computed(() => this.userInfo()?.subscriptionEndAt ?? null);
  readonly subscriptionDaysLeft = computed(() => this.userInfo()?.subscriptionDaysLeft ?? null);

  async ngOnInit(): Promise<void> {
    try {
      const userInfo = await this.userService.getCurrentUserMainInfo();
      this.userInfo.set(userInfo);
    } catch {
      this.errorMessage.set('Не удалось загрузить данные пользователя');
    } finally {
      this.isLoading.set(false);
    }
  }

  openRenewModal(): void {
    this.isRenewModalOpen.set(true);
  }

  closeRenewModal(): void {
    this.isRenewModalOpen.set(false);
  }

  async submitRenewal(plan: RenewalPlan): Promise<void> {
    try {
      this.errorMessage.set(null);
      const userInfo = await this.userService.extendSubscription(plan.months);
      this.userInfo.set(userInfo);
      this.isRenewModalOpen.set(false);
    } catch {
      this.errorMessage.set('Не удалось продлить подписку');
    }
  }
}
