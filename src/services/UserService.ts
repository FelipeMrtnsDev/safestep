import { User, UserRole } from "@prisma/client";
import { prisma } from "src/lib/prisma";
import bcrypt from 'bcrypt';

interface UpdateProfileData {
  userId: string;
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}

export class UserService {

  public async getProfileById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        services: true,      
        portfolio: true,      
        subscription: true,   
      },
    });

    if (!user) {
      throw new Error("Usuário não encontrado.");
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  public async updateProfile(data: UpdateProfileData): Promise<Omit<User, 'password'>> {
    const { userId, currentPassword, newPassword, ...profileData } = data;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('Usuário não encontrado.');
    }

    const updateData: Partial<UpdateProfileData> & { password?: string } = { ...profileData };

    // Lógica para atualização de senha (se fornecida)
    if (currentPassword && newPassword) {
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        throw new Error('A senha atual está incorreta.');
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    } else if (newPassword && !currentPassword) {
      throw new Error('A senha atual é necessária para definir uma nova senha.');
    }

    // Remove userId para não tentar atualizar a chave primária
    delete (updateData as any).userId; 

    if (Object.keys(updateData).length === 0) {
      throw new Error('Nenhuma informação fornecida para atualização.');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });
    
    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  public async getSubscriptionStatus(userId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new Error('Assinatura não encontrada para este usuário.');
    }

    return {
      plan: subscription.plan,
      status: subscription.status,
      isPaid: subscription.plan === 'PAID' && subscription.status === 'active',
      currentPeriodEnd: subscription.currentPeriodEnd,
    };
  }

  public async updateUserRole(userId: string, newRole: UserRole): Promise<Omit<User, 'password'>> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("Usuário não encontrado para atualização.");
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        role: newRole,
      },
    });

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  public async getAllProfiles(): Promise<Omit<User, 'password'>[]> {
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    const profiles = users.map(({ password, ...userWithoutPassword }) => {
      return userWithoutPassword;
    });

    return profiles;
  }

  public async deleteProfile(userId: string): Promise<{ message: string }> {
    const userExists = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!userExists) {
      throw new Error("Usuário não encontrado para exclusão.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.subscription.deleteMany({ where: { userId: userId } });
      await tx.review.deleteMany({ where: { OR: [{ reviewerId: userId }, { reviewedId: userId }] } });
      await tx.appointment.deleteMany({ where: { OR: [{ clientId: userId }, { providerId: userId }] } });
      await tx.availability.deleteMany({ where: { providerId: userId } });
      await tx.user.delete({ where: { id: userId } });
    });

    return { message: "Usuário e todos os dados relacionados foram deletados com sucesso." };
  }
}