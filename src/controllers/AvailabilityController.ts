import { Request, Response } from 'express';
import { AvailabilityService } from '../services/AvailabilityService.js';

interface AuthenticatedRequest extends Request {
  userId?: string;
}

export class AvailabilityController {
  private availabilityService: AvailabilityService;

  constructor() {
    this.availabilityService = new AvailabilityService();
  }

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    if (!providerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const availability = await this.availabilityService.create(providerId, req.body);
      res.status(201).json(availability);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public getMyAvailabilities = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    if (!providerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const availabilities = await this.availabilityService.getByProvider(providerId);
      res.status(200).json(availabilities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  public getByProvider = async (req: Request, res: Response): Promise<void> => {
    const { providerId } = req.params;
    try {
      const availabilities = await this.availabilityService.getByProvider(providerId);
      res.status(200).json(availabilities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  public delete = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    const { id } = req.params;

    if (!providerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const result = await this.availabilityService.delete(id, providerId);
      res.status(200).json(result);
    } catch (error: any) {
      if (error.message.includes("permissão")) {
        res.status(403).json({ error: error.message });
      }
      if (error.message.includes("encontrado")) {
        res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  };
}
