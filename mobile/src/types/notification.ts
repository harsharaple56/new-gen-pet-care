export interface ApiNotification {
  id: string;
  userId: string;
  title: string;
  body: string | null;
  type: string;
  isRead: boolean;
  createdAt: string;
}
