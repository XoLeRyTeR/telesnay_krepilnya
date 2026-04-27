import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { TariffsService } from '../../../contexts/tariffs';

type PlanControlName = 'threeMonthsPrice' | 'sixMonthsPrice' | 'twelveMonthsPrice';

type PlanCard = {
  title: string;
  subtitle: string;
  months: number;
  controlName: PlanControlName;
  themeClass: string;
};

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, NzInputModule, NzButtonModule, NzIconModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings implements OnInit {
  private readonly tariffsService = inject(TariffsService);

  protected readonly isLoading = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly plans: PlanCard[] = [
    {
      title: '3 месяца',
      subtitle: 'Базовая подписка',
      months: 3,
      controlName: 'threeMonthsPrice',
      themeClass: 'plan-card--base',
    },
    {
      title: '6 месяцев',
      subtitle: 'Популярный выбор',
      months: 6,
      controlName: 'sixMonthsPrice',
      themeClass: 'plan-card--popular',
    },
    {
      title: '12 месяцев',
      subtitle: 'Максимальная выгода',
      months: 12,
      controlName: 'twelveMonthsPrice',
      themeClass: 'plan-card--max',
    },
  ];

  protected readonly form = new FormGroup({
    threeMonthsPrice: new FormControl<string>('', { nonNullable: true }),
    sixMonthsPrice: new FormControl<string>('', { nonNullable: true }),
    twelveMonthsPrice: new FormControl<string>('', { nonNullable: true }),
  });

  async ngOnInit(): Promise<void> {
    await this.loadTariffs();
  }

  protected formatMonthlyPrice(controlName: PlanControlName, months: number): string {
    const rawValue = this.form.controls[controlName].value;
    const numericValue = Number(rawValue.replace(/\s+/g, ''));

    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      return '- ₽/месяц';
    }

    const monthly = Math.round(numericValue / months);
    return `${monthly.toLocaleString('ru-RU')} ₽/месяц`;
  }

  protected async saveChanges(): Promise<void> {
    const threeMonthsPrice = this.toPositiveNumber(this.form.controls.threeMonthsPrice.value);
    const sixMonthsPrice = this.toPositiveNumber(this.form.controls.sixMonthsPrice.value);
    const twelveMonthsPrice = this.toPositiveNumber(this.form.controls.twelveMonthsPrice.value);

    if (
      threeMonthsPrice === null
      || sixMonthsPrice === null
      || twelveMonthsPrice === null
    ) {
      this.successMessage.set(null);
      this.errorMessage.set('Введите корректные цены тарифов (число больше нуля).');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const updatedTariffs = await this.tariffsService.updateTariffs({
        threeMonthsPrice,
        sixMonthsPrice,
        twelveMonthsPrice,
      });

      this.patchFormPrices(
        updatedTariffs.threeMonthsPrice,
        updatedTariffs.sixMonthsPrice,
        updatedTariffs.twelveMonthsPrice,
      );
      this.form.markAsPristine();
      this.successMessage.set('Тарифы успешно обновлены.');
    } catch {
      this.errorMessage.set('Не удалось сохранить тарифы.');
    } finally {
      this.isSaving.set(false);
    }
  }

  private async loadTariffs(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const tariffs = await this.tariffsService.getTariffs();
      this.patchFormPrices(
        tariffs.threeMonthsPrice,
        tariffs.sixMonthsPrice,
        tariffs.twelveMonthsPrice,
      );
      this.form.markAsPristine();
    } catch {
      this.errorMessage.set('Не удалось загрузить тарифы.');
      this.patchFormPrices(5000, 9000, 16000);
    } finally {
      this.isLoading.set(false);
    }
  }

  private patchFormPrices(threeMonths: number, sixMonths: number, twelveMonths: number): void {
    this.form.setValue(
      {
        threeMonthsPrice: this.formatPriceInput(threeMonths),
        sixMonthsPrice: this.formatPriceInput(sixMonths),
        twelveMonthsPrice: this.formatPriceInput(twelveMonths),
      },
      { emitEvent: false },
    );
  }

  private formatPriceInput(value: number): string {
    return value.toLocaleString('ru-RU');
  }

  private toPositiveNumber(value: string): number | null {
    const normalized = value.replace(/\s+/g, '').replace(',', '.');
    const parsed = Number(normalized);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      return null;
    }

    return Math.round(parsed);
  }

}
