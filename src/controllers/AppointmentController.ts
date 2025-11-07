import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService.js';
import { UserRole } from '@prisma/client';

interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: UserRole;
}

export class AppointmentController {
  private appointmentService: AppointmentService;

  constructor() {
    this.appointmentService = new AppointmentService();
  }

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const clientId = req.userId;
    if (!clientId) {
      res.status(401).json({ error: "Not authenticated." });
      return
    }

    try {
      const appointment = await this.appointmentService.create(clientId, req.body);
      res.status(201).json(appointment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public confirm = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    const { id } = req.params;
    if (!providerId) {
      res.status(401).json({ error: "Not authenticated." });
      return
    }

    try {
      const appointment = await this.appointmentService.confirm(id, providerId);
      res.status(200).json(appointment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public reject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    const { id } = req.params;
    if (!providerId) {
      res.status(401).json({ error: "Not authenticated." });
      return
    }

    try {
      const appointment = await this.appointmentService.reject(id, providerId);
      res.status(200).json(appointment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
  
  public checkIn = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.userId;
    const userRole = req.userRole;
    const { id } = req.params;

    if (!userId || !userRole) {
      res.status(401).json({ error: "Not authenticated or role not specified." });
      return
    }

    try {
      const appointment = await this.appointmentService.checkIn(id, userId, userRole);
      res.status(200).json(appointment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
