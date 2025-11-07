import { prisma } from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '@prisma/client';

interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
  birthDate?: string; // Recebemos como string e convertemos para Date
  gender?: string;
  whatsapp?: string;
  interests?: string[];
  photoUrl?: string;
  profession?: string;
  description?: string;
  address?: string;
  paymentMethods?: string[];
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  public async register(data: RegisterData): Promise<User> {
    const { email, password, name, role = 'CLIENT', birthDate, ...profileData } = data;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { whatsapp: profileData.whatsapp }] },
    });
    if (existingUser) {
      throw new Error('Este e-mail ou WhatsApp já está em uso.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role,
          birthDate: birthDate ? new Date(birthDate) : undefined,
          ...profileData, // Adiciona todos os outros campos do perfil
        },
      });

      // Cria uma assinatura FREE padrão para o novo usuário
      await tx.subscription.create({
        data: {
          userId: user.id,
          plan: 'FREE',
          status: 'active',
        },
      });

      return user;
    });

    return newUser;
  }

  public async login(data: LoginData): Promise<{ user: User, token: string }> {
    const { email, password } = data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('Credenciais inválidas.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Credenciais inválidas.');
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '8h' });

    return { user, token };
  }
}
