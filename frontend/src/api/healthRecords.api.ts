import { apiClient } from './axios';

export interface HealthRecord {
  id: string;
  freeTextSymptoms?: string | null;
  painScale: number;
  durationDays: number;
  createdAt: string;
  aiPrediction?: {
    predictedSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    severityScore: number;
    recommendedAction: string;
    contributingFactors: string[];
  } | null;
}

export const getMyHealthRecordsApi = async (): Promise<{ status: string; data: { records: HealthRecord[] } }> => {
  const response = await apiClient.get('/health-records');
  return response.data;
};
