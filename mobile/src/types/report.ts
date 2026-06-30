export type ApiReportStatus = 'OPEN' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';

/** A report as returned by the backend. */
export interface ApiReport {
  id: string;
  reportedById: string;
  targetUserId: string | null;
  petId: string | null;
  shopId: string | null;
  reason: string;
  description: string | null;
  status: ApiReportStatus;
  adminNote: string | null;
  createdAt: string;
}

/** Payload for submitting a report — a target (user, pet or shop) is required. */
export interface CreateReportPayload {
  targetUserId?: string;
  petId?: string;
  shopId?: string;
  reason: string;
  description?: string;
}
