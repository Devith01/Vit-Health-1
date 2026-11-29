import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { resolveOrCreateRoom } from '../utils/campusHierarchy.js';
import { signJwtToken } from '../utils/jwt.js';
import { LoginInput, RegisterStudentInput } from '../validators/auth.validator.js';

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
    const { roomId } = await resolveOrCreateRoom(input.blockName, input.roomNum);

    const user = await prisma.user.create({
      data: {
        email,
        fullName: input.fullName.trim(),
        passwordHash,
        roleName: UserRole.STUDENT,
        studentProfile: {
          create: { registrationNo, department: 'Not specified', yearOfStudy: 1, roomId },
        },
      },
      include: profileInclude,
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
