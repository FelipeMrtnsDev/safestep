import { prisma } from '../lib/prisma';
import { Appointment, AppointmentStatus, Plan, UserRole } from '@prisma/client';

// The data needed to request an appointment is now simpler
interface AppointmentRequestData {
  serviceId: string;
  startTime: string; // ISO 8601 format: "2024-08-05T14:00:00.000Z"
}

export class AppointmentService {
  /**
   * Creates an appointment request.
   * The appointment starts as PENDING and must be confirmed by the provider.
   * @param clientId The ID of the client making the request.
   * @param data The details of the appointment request.
   * @returns The created appointment with a PENDING status.
   */
  public async create(clientId: string, data: AppointmentRequestData): Promise<Appointment> {
    const { serviceId, startTime } = data;

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { provider: { include: { subscription: true } } },
    });

    if (!service) {
      throw new Error("Service not found.");
    }

    // Rule: Provider must have a PAID plan to receive appointments
    if (service.provider.subscription?.plan !== Plan.PAID) {
      throw new Error("This provider cannot receive appointments at this time.");
    }
    
    const startDate = new Date(startTime);
    const endDate = new Date(startDate.getTime() + service.durationInMinutes * 60000);

    // More robust validation to prevent double booking
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        providerId: service.providerId,
        status: { in: [AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING] },
        OR: [
          { startTime: { lt: endDate }, endTime: { gt: startDate } },
        ],
      },
    });

    if (existingAppointment) {
      throw new Error("This time slot is no longer available.");
    }

    return prisma.appointment.create({
      data: {
        clientId,
        providerId: service.providerId,
        serviceId,
        startTime: startDate,
        endTime: endDate,
        status: AppointmentStatus.PENDING, // Starts as PENDING
      },
    });
  }

  /**
   * Confirms an appointment request. Action only available to the provider.
   * @param appointmentId The ID of the appointment to confirm.
   * @param providerId The ID of the provider confirming the appointment.
   * @returns The confirmed appointment.
   */
  public async confirm(appointmentId: string, providerId: string): Promise<Appointment> {
    const appointment = await this.findAndValidate(appointmentId, providerId, UserRole.PROVIDER);
    
    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new Error("This appointment cannot be confirmed.");
    }

    return prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: AppointmentStatus.CONFIRMED },
    });
  }

  /**
   * Rejects an appointment request. Action only available to the provider.
   * @param appointmentId The ID of the appointment to reject.
   * @param providerId The ID of the provider rejecting the appointment.
   * @returns The rejected appointment.
   */
  public async reject(appointmentId: string, providerId: string): Promise<Appointment> {
    const appointment = await this.findAndValidate(appointmentId, providerId, UserRole.PROVIDER);

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new Error("This appointment cannot be rejected.");
    }

    return prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: AppointmentStatus.REJECTED },
    });
  }

  /**
   * Handles the check-in process from either the client or the provider.
   * Completes the appointment only when both have checked in.
   * @param appointmentId The ID of the appointment.
   * @param userId The ID of the user performing the check-in.
   * @param role The role of the user (CLIENT or PROVIDER).
   * @returns The updated appointment.
   */
  public async checkIn(appointmentId: string, userId: string, role: UserRole): Promise<Appointment> {
    const appointment = await this.findAndValidate(appointmentId, userId, role);

    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      throw new Error("Check-in is only available for confirmed appointments.");
    }
    
    const dataToUpdate: { clientCheckinAt?: Date; providerCheckinAt?: Date; status?: AppointmentStatus } = {};
    
    if (role === UserRole.CLIENT) {
      dataToUpdate.clientCheckinAt = new Date();
    } else {
      dataToUpdate.providerCheckinAt = new Date();
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: dataToUpdate,
    });

    // If both have checked in, complete the appointment
    if (updatedAppointment.clientCheckinAt && updatedAppointment.providerCheckinAt) {
      return prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: AppointmentStatus.COMPLETED },
      });
    }

    return updatedAppointment;
  }

  // Helper function to reduce redundant code
  private async findAndValidate(appointmentId: string, userId: string, role: UserRole) {
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new Error("Appointment not found.");

    const isClientAction = role === UserRole.CLIENT && appointment.clientId === userId;
    const isProviderAction = role === UserRole.PROVIDER && appointment.providerId === userId;

    if (!isClientAction && !isProviderAction) {
      throw new Error("You do not have permission to perform this action.");
    }

    return appointment;
  }
}
