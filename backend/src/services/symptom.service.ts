import { PrismaClient } from '@prisma/client';
import { SubmitSymptomReportInput } from '../validators/symptom.validator.js';
import { AIBridgeService } from './aiBridge.service.js';

const prisma = new PrismaClient();

export class SymptomService {
  static async getQuestions() {
    return prisma.symptomQuestion.findMany({
      where: { isActive: true },
      orderBy: { questionText: 'asc' },
    });
  }

  static async getReportById(reportId: string, userId: string) {
    const report = await prisma.symptomReport.findFirst({
      where: { id: reportId, student: { userId } },
      include: { aiPrediction: true },
    });
    if (!report) throw new Error('Symptom report not found');
    return report;
  }

  static async submitReport(
    input: SubmitSymptomReportInput,
    userId: string
  ) {
    // ---------------------------------------------------------
    // 1. Block explicitly flagged medical images
    // ---------------------------------------------------------
    if (input.isExplicitImageFlagged) {
      return {
        id: `report-flagged-${Date.now()}`,
        status: 'MODERATION_BLOCKED',
        moderationWarning:
          'For intimate or sexually explicit medical concerns, automated image processing is restricted. Please consult a qualified healthcare professional directly.',
        requiresDirectConsultation: true,
        createdAt: new Date().toISOString(),
      };
    }

    // ---------------------------------------------------------
    // 2. Send symptom data + website triage payload to AI
    // ---------------------------------------------------------
    const aiAssessment = await AIBridgeService.assessSymptoms({
      free_text_symptoms: input.freeTextSymptoms,
      pain_scale: input.painScale,
      duration_days: input.durationDays,
      structured_inputs: input.structuredInputs,

      // IMPORTANT:
      // This sends the 16-feature website XGBoost payload
      // to the Python FastAPI AI service.
      triagePayload: input.triagePayload,
    });

    // ---------------------------------------------------------
    // 3. Save report to the authenticated student's history
    // ---------------------------------------------------------
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) {
      throw new Error('Student profile not found. Please sign in again.');
    }

    try {
      const report = await prisma.symptomReport.create({
        data: {
          studentId: student.id,

          freeTextSymptoms: input.freeTextSymptoms,

          painScale: input.painScale,

          durationDays: input.durationDays,

          imageUrl: input.imageUrl,

          structuredInputs: input.structuredInputs || {},

          aiPrediction: {
            create: {
              topConditions:
                aiAssessment.top_conditions || [],

              predictedSeverity:
                aiAssessment.predicted_severity,

              severityScore:
                aiAssessment.severity_score ?? 0,

              extractedSymptoms:
                aiAssessment.extracted_symptoms || [],

              contributingFactors:
                aiAssessment.contributing_factors || [],

              recommendedAction:
                aiAssessment.recommended_action,

              safetyOverrideTriggered:
                aiAssessment.safety_override_triggered ?? false,

              safetyOverrideReason:
                aiAssessment.safety_override_reason ?? null,
            },
          },
        },

        include: {
          aiPrediction: true,
        },
      });

      const triageOutcome = (aiAssessment as { triage_outcome?: string })
        .triage_outcome;

      return triageOutcome
        ? {
            ...report,
            aiPrediction: {
              ...report.aiPrediction,
              triage_outcome: triageOutcome,
            },
          }
        : report;
    } catch (err) {
      console.error('[SymptomService] Failed to persist symptom report:', err);
      throw new Error('Assessment completed, but the health record could not be saved. Please try again.');
    }
  }
}
