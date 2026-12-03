export type NotificationType = "DOCUMENT_CREATED"
  | "DOCUMENT_SHARED"
  | "DOCUMENT_COMMENTED"
  | "DOCUMENT_MENTION"
  | "COMMENT_MENTIONED"
  | "COMMENT_ADDED"
  | "COMMENT_REPLIED"
  | "WORKSPACE_INVITATION"
  | "WORKSPACE_ROLE_CHANGED";

export interface NotificationActor {
  id: string;
  name: string;
  avatar?: string | null;
}

export interface Notification {
 id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  actor?: NotificationActor | null;
  resourceId: string | null;
  resourceType: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotificationsResponse {
  data: Notification[];
  pagination: NotificationPagination;
}

export type UnreadCountResponse = number;
