import { prisma } from '../lib/prisma';
import { Availability, UserRole } from '@prisma/client';

interface AvailabilityData {
  dayOfWeek: number;
  startTime: string;
  endTime: string;   
}

export class AvailabilityService {

  public async create(providerId: string, data: AvailabilityData): Promise<Availability> {
    const { dayOfWeek, startTime, endTime } = data;

    const provider = await prisma.user.findUnique({ where: { id: providerId } });
    if (!provider || provider.role !== UserRole.PROVIDER) {
      throw new Error("Apenas prestadores de serviço podem criar horários de disponibilidade.");
    }

    const availability = await prisma.availability.create({
      data: {
        providerId,
        dayOfWeek,
        startTime,
        endTime,
      },
    });

    return availability;
  }

  public async getByProvider(providerId: string): Promise<Availability[]> {
    const availabilities = await prisma.availability.findMany({
      where: { providerId },
      orderBy: { dayOfWeek: 'asc' },
    });
    return availabilities;
  }

  public async delete(availabilityId: string, providerId: string): Promise<{ message: string }> {
    const availability = await prisma.availability.findUnique({
      where: { id: availabilityId },
    });

    if (!availability) {
      throw new Error("Disponibilidade não encontrada.");
    }

    if (availability.providerId !== providerId) {
      throw new Error("Você não tem permissão para deletar esta disponibilidade.");
    }

    await prisma.availability.delete({
      where: { id: availabilityId },
    });

    return { message: "Disponibilidade deletada com sucesso." };
  }
}
