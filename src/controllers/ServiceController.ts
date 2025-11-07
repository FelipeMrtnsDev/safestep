import { Request, Response } from 'express';
import { ServiceService } from '../services/ServiceService.js';

interface AuthenticatedRequest extends Request {
  userId?: string;
}

export class ServiceController {
  private serviceService: ServiceService;

  constructor() {
    this.serviceService = new ServiceService();
  }

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    if (!providerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const service = await this.serviceService.create(providerId, req.body);
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public update = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const providerId = req.userId;
    const { id } = req.params;
    if (!providerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const service = await this.serviceService.update(id, providerId, req.body);
      res.status(200).json(service);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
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
      const result = await this.serviceService.delete(id, providerId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public getByProvider = async (req: Request, res: Response): Promise<void> => {
    const { providerId } = req.params;
    try {
      const services = await this.serviceService.getByProvider(providerId);
      res.status(200).json(services);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
}
