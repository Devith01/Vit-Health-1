import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { HealthRecordsService } from '../services/healthRecords.service.js';

export const getMyHealthRecords = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ status: 'fail', message: 'Unauthorized' });
    const records = await HealthRecordsService.getStudentRecords(req.user.userId);
    return res.status(200).json({ status: 'success', data: { records } });
  } catch (error: any) {
    return res.status(400).json({ status: 'fail', message: error.message || 'Unable to load health records' });
  }
};
