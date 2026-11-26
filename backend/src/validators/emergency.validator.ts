import { z } from 'zod';

export const createEmergencySchema = z.object({
  studentRegistrationNo: z.string().optional(),
  location: z.string().min(1, 'Location or Hostel Room is required'),
  description: z.string().min(1, 'Description of emergency is required'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('CRITICAL'),
  isThirdPartyReport: z.boolean().default(false),
  reporterName: z.string().optional(),
  reporterPhone: z.string().optional(),
});

export type CreateEmergencyInput = z.infer<typeof createEmergencySchema>;

export const updateAmbulanceLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'BUSY', 'OFFLINE']).optional(),
});
