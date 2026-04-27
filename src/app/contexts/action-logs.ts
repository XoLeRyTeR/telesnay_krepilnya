import { Injectable } from '@angular/core';
import { apiClient } from '../api/client';
import { ActionLog, ActionLogDto } from '../models/action-logs.types';

@Injectable({
  providedIn: 'root',
})
export class ActionLogsService {
  async getAllLogs(skip = 0, limit = 10): Promise<ActionLog[]> {
    const query = new URLSearchParams({
      skip: String(skip),
      limit: String(limit),
    });

    const logs = await this.fetchLogs(query);
    return logs.map((log) => this.toActionLog(log));
  }

  private async fetchLogs(query: URLSearchParams): Promise<ActionLogDto[]> {
    try {
      return await apiClient.get<ActionLogDto[]>(`/action-logs?${query.toString()}`);
    } catch {
      return await apiClient.get<ActionLogDto[]>(`/action_logs?${query.toString()}`);
    }
  }

  private toActionLog(log: ActionLogDto): ActionLog {
    return {
      id: log.id,
      createdAt: this.parseDate(log.created_at),
      userId: log.user_id,
      action: log.action,
      details: log.details,
    };
  }

  private parseDate(value: string): Date {
    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? new Date(0) : parsedDate;
  }
}