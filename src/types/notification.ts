export enum NotificationType {
  BATCH_REQUEST = 'BATCH_REQUEST',
  ASSESSMENT_RESULT = 'ASSESSMENT_RESULT',
  EVENT_REMINDER = 'EVENT_REMINDER',
  GENERAL = 'GENERAL',
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  scheduledFor: Date;
  sent: boolean;
  sentAt?: Date;
  batchId: string;
  createdBy: string;
  createdAt: Date;
  deletedBy?: string;
  deletedAt?: Date;
}
