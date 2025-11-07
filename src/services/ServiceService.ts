import { prisma } from '../lib/prisma';
import { Service, UserRole } from '@prisma/client';

// Interface para os dados de um novo serviço
interface ServiceData {
  name: string;
  description?: string;
  durationInMinutes: number;
  price: number;
}

export class ServiceService {
  /**
   * Cria um novo serviço para um prestador.
   * @param providerId - O ID do prestador de serviço.
   * @param data - Os dados do serviço.
   * @returns O serviço criado.
   */
  public async create(providerId: string, data: ServiceData): Promise<Service> {
    const { name, description, durationInMinutes, price } = data;

    const provider = await prisma.user.findUnique({ where: { id: providerId } });
    if (!provider || provider.role !== UserRole.PROVIDER) {
      throw new Error("Apenas prestadores de serviço podem criar serviços.");
    }

    const service = await prisma.service.create({
      data: {
        providerId,
        name,
        description,
        durationInMinutes,
        price,
      },
    });

    return service;
  }

  /**
   * Atualiza um serviço existente.
   * @param serviceId - O ID do serviço a ser atualizado.
   * @param providerId - O ID do prestador logado (para permissão).
   * @param data - Os novos dados para o serviço.
   * @returns O serviço atualizado.
   */
  public async update(serviceId: string, providerId: string, data: Partial<ServiceData>): Promise<Service> {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });

    if (!service) {
      throw new Error("Serviço não encontrado.");
    }

    if (service.providerId !== providerId) {
      throw new Error("Você não tem permissão para editar este serviço.");
    }

    return prisma.service.update({
      where: { id: serviceId },
      data,
    });
  }

  /**
   * Deleta um serviço.
   * @param serviceId - O ID do serviço a ser deletado.
   * @param providerId - O ID do prestador logado (para permissão).
   */
  public async delete(serviceId: string, providerId: string): Promise<{ message: string }> {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });

    if (!service) {
      throw new Error("Serviço não encontrado.");
    }

    if (service.providerId !== providerId) {
      throw new Error("Você não tem permissão para deletar este serviço.");
    }

    await prisma.service.delete({
      where: { id: serviceId },
    });

    return { message: "Serviço deletado com sucesso." };
  }

  public async getByProvider(providerId: string): Promise<Service[]> {
    return prisma.service.findMany({
      where: { providerId },
      orderBy: { name: 'asc' },
    });
  }
}
