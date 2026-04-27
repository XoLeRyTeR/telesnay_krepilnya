export interface ActionLogDto {
  id: number;
  created_at: string;
  user_id: number | null;
  action: string;
  details: string | null;
}

export interface ActionLog {
  id: number;
  createdAt: Date;
  userId: number | null;
  action: string;
  details: string | null;
}