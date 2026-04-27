import { ChangeDetectionStrategy, Component, OnInit, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { TariffsService } from '../../contexts/tariffs';

export type RenewalPlan = {
  months: number;
  label: string;
  price: number;
  description: string;
};

@Component({
  selector: 'app-renew-subscription-modal',
  imports: [CommonModule, NzIconModule],
  templateUrl: './renew-subscription-modal.html',
  styleUrl: './renew-subscription-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()'
  }
})
export class RenewSubscriptionModal implements OnInit {
  private readonly tariffsService = inject(TariffsService);

  readonly closed = output<void>();
  readonly renewed = output<RenewalPlan>();

  readonly plans = signal<RenewalPlan[]>([
    {
      months: 3,
      label: '3 месяца',
      price: 5000,
      description: 'Оптимальный выбор для начинающих',
    },
    {
      months: 6,
      label: '6 месяцев',
      price: 9000,
      description: 'Популярный вариант с выгодой 10%',
    },
    {
      months: 12,
      label: '12 месяцев',
      price: 16000,
      description: 'Максимальная выгода - экономия 20%',
    },
  ]);

  readonly selectedPlanIndex = signal<number | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      const tariffs = await this.tariffsService.getTariffs();
      this.plans.set([
        {
          months: 3,
          label: '3 месяца',
          price: tariffs.threeMonthsPrice,
          description: 'Оптимальный выбор для начинающих',
        },
        {
          months: 6,
          label: '6 месяцев',
          price: tariffs.sixMonthsPrice,
          description: 'Популярный вариант с выгодой 10%',
        },
        {
          months: 12,
          label: '12 месяцев',
          price: tariffs.twelveMonthsPrice,
          description: 'Максимальная выгода - экономия 20%',
        },
      ]);
    } catch {
      // Keep fallback prices when tariffs request fails.
    }
  }

  close(): void {
    this.closed.emit();
  }

  selectPlan(index: number): void {
    this.selectedPlanIndex.set(index);
  }

  renew(): void {
    const index = this.selectedPlanIndex();
    if (index === null) {
      return;
    }

    this.renewed.emit(this.plans()[index]);
  }

  formatPrice(value: number): string {
    return `${value} ₽`;
  }
}
