import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { signJwtToken } from '../utils/jwt.js';
import { LoginInput, RegisterStudentInput } from '../validators/auth.validator.js';

const prisma = new PrismaClient();
const normalizeRegistrationNo = (value: string) => value.trim().toUpperCase();

const profileInclude = {
  studentProfile: { include: { room: { include: { floor: { include: { block: true } } } } } },
} as const;

const toAuthResponse = (user: any) => ({
  user: {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roleName: user.roleName,
    studentProfile: user.studentProfile,
  },
  token: signJwtToken({ userId: user.id, email: user.email, roleName: user.roleName }),
});

export class AuthService {
  static async registerStudent(input: RegisterStudentInput) {
    const registrationNo = normalizeRegistrationNo(input.registrationNo);
    const existingStudent = await prisma.studentProfile.findUnique({ where: { registrationNo } });
    if (existingStudent) throw new Error('Registration number is already registered. Please log in.');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const email = `${registrationNo.toLowerCase()}@student.vithealth.local`;
    const blockName = input.blockName.trim();
    const roomNum = input.roomNum.trim();
    const floorNum = Number.parseInt(roomNum.replace(/\D/g, '').charAt(0), 10) || 1;

    const user = await prisma.$transaction(async (tx) => {
      let hostel = await tx.hostel.findFirst({ orderBy: { id: 'asc' } });
      if (!hostel) hostel = await tx.hostel.create({ data: { name: 'Campus Hostel', code: 'CAMPUS' } });

      let block = await tx.block.findFirst({ where: { hostelId: hostel.id, name: blockName } });
      if (!block) block = await tx.block.create({ data: { hostelId: hostel.id, name: blockName } });

      let floor = await tx.floor.findFirst({ where: { blockId: block.id, floorNum } });
      if (!floor) floor = await tx.floor.create({ data: { blockId: block.id, floorNum } });

      let room = await tx.room.findFirst({ where: { floorId: floor.id, roomNum } });
      if (!room) room = await tx.room.create({ data: { floorId: floor.id, roomNum } });

      return tx.user.create({
        data: {
          email,
          fullName: input.fullName.trim(),
          passwordHash,
          roleName: UserRole.STUDENT,
          studentProfile: {
            create: { registrationNo, department: 'Not specified', yearOfStudy: 1, roomId: room.id },
          },
        },
        include: profileInclude,
      });
    });

    return toAuthResponse(user);
  }

  static async login(input: LoginInput) {
    const registrationNo = normalizeRegistrationNo(input.registrationNo);
    const student = await prisma.studentProfile.findUnique({
      where: { registrationNo },
      include: { user: { include: profileInclude } },
    });

    if (!student) throw new Error('Put correct info MA');
    const isPasswordValid = await bcrypt.compare(input.password, student.user.passwordHash);
    if (!isPasswordValid) throw new Error('Put correct info MA');
    return toAuthResponse(student.user);
  }

  static async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: profileInclude });
    if (!user) throw new Error('User profile not found');
    return { id: user.id, email: user.email, fullName: user.fullName, roleName: user.roleName, studentProfile: user.studentProfile };
  }
}
