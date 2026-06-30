import { api, unwrap } from './api';
import type { ApiReport, CreateReportPayload } from '../types/report';

export const reportService = {
  create(payload: CreateReportPayload): Promise<ApiReport> {
    return unwrap<ApiReport>(api.post('/reports', payload));
  },

  myReports(): Promise<ApiReport[]> {
    return unwrap<ApiReport[]>(api.get('/reports/my-reports'));
  },
};
