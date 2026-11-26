import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class HealthRecordsService {
  static async getStudentRecords(userId: string) {
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) throw new Error('Student profile not found.');

    return prisma.symptomReport.findMany({
      where: { studentId: student.id },
      include: { aiPrediction: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
