import { prisma } from '../lib/prisma';
import { Review, AppointmentStatus, Plan } from '@prisma/client';

interface ReviewData {
  appointmentId: string;
  rating: number;
  comment?: string;
}

export class ReviewService {
  public async create(reviewerId: string, data: ReviewData): Promise<Review> {
    const { appointmentId, rating, comment } = data;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) throw new Error("Agendamento não encontrado.");
    if (appointment.clientId !== reviewerId) throw new Error("Você não pode avaliar um agendamento que não é seu.");
    if (appointment.status !== AppointmentStatus.COMPLETED) throw new Error("Só é possível avaliar agendamentos concluídos.");

    const existingReview = await prisma.review.findUnique({ where: { appointmentId } });
    if (existingReview) throw new Error("Este agendamento já foi avaliado.");

    const review = await prisma.review.create({
      data: {
        reviewerId,
        reviewedId: appointment.providerId,
        appointmentId,
        rating,
        comment,
      },
    });

    return review;
  }

  public async getByProvider(providerId: string): Promise<Review[]> {
    const provider = await prisma.user.findUnique({
      where: { id: providerId },
      include: { subscription: true },
    });

    if (!provider) throw new Error("Prestador não encontrado.");

    if (provider.subscription?.plan !== Plan.PAID) {
      return []; 
    }

    const reviews = await prisma.review.findMany({
      where: { reviewedId: providerId },
      include: {
        reviewer: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reviews;
  }
}
