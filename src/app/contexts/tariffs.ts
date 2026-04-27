import { Injectable } from '@angular/core';
import { apiClient } from '../api/client';
import { Tariffs } from '../models/tariffs.types';

type UnknownDto = Record<string, unknown>;

@Injectable({
  providedIn: 'root',
})
export class TariffsService {
  async getTariffs(): Promise<Tariffs> {
    const dto = await apiClient.get<UnknownDto>('/tariffs');
    return this.fromDto(dto);
  }

  async updateTariffs(payload: Tariffs): Promise<Tariffs> {
    const dto = await apiClient.put<UnknownDto>('/tariffs', {
      '3_month': payload.threeMonthsPrice,
      '6_month': payload.sixMonthsPrice,
      '12_month': payload.twelveMonthsPrice,
    });

    return this.fromDto(dto);
  }

  private fromDto(dto: UnknownDto): Tariffs {
    return {
      threeMonthsPrice: this.readNumber(dto, ['3_month', 'month_3']),
      sixMonthsPrice: this.readNumber(dto, ['6_month', 'month_6']),
      twelveMonthsPrice: this.readNumber(dto, ['12_month', 'month_12']),
    };
  }

  private readNumber(dto: UnknownDto, keys: string[]): number {
    for (const key of keys) {
      const value = dto[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }
    }

    throw new Error('Tariffs payload has invalid format');
  }
}