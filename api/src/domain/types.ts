export type AnnouncementState =
  | 'Draft'
  | 'Scheduled'
  | 'Live'
  | 'Paused'
  | 'Retracted'
  | 'Expired';

export interface Schedule {
  start: string; // ISO 8601 UTC
  end: string;   // ISO 8601 UTC
}

export interface Announcement {
  id: string;
  state: AnnouncementState;
  templateId: string;
  templateVersion: string;
  fields: Record<string, string>;
  regions: string[];
  schedule: Schedule | null;
  createdBy: string;
  createdAt: string; // ISO 8601 UTC
  updatedAt: string; // ISO 8601 UTC
}
