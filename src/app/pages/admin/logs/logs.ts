import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzTableModule } from 'ng-zorro-antd/table';
import { ActionLogsService } from '../../../contexts/action-logs';
import { ActionLog } from '../../../models/action-logs.types';

type LogRow = {
  id: number;
  dateTime: string;
  user: string;
  action: string;
  details: string;
};

@Component({
  selector: 'app-logs',
  imports: [NzTableModule, NzPaginationModule],
  templateUrl: './logs.html',
  styleUrl: './logs.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Logs {
  private readonly actionLogsService = inject(ActionLogsService);

  protected readonly logs = signal<LogRow[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly pageIndex = signal(1);
  protected readonly pageSize = 10;
  protected readonly total = signal(0);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    void this.loadPage(1);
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
      const logs = await this.actionLogsService.getAllLogs(skip, this.pageSize);
      this.logs.set(logs.map((log) => this.toLogRow(log)));
      this.pageIndex.set(page);

      const hasNextPage = logs.length === this.pageSize;
      const computedTotal = hasNextPage
        ? page * this.pageSize + 1
        : (page - 1) * this.pageSize + logs.length;
      this.total.set(computedTotal);
    } catch {
      this.logs.set([]);
      this.total.set(0);
      this.errorMessage.set('Не удалось загрузить журнал действий.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private toLogRow(log: ActionLog): LogRow {
    return {
      id: log.id,
      dateTime: this.formatDateTime(log.createdAt),
      user: log.userId !== null ? String(log.userId) : '-',
      action: log.action,
      details: log.details ?? '-',
    };
  }

  private formatDateTime(value: Date): string {
    const formatted = new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(value);

    return formatted.replace(',', '');
  }
}
