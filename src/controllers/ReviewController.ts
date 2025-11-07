import { Request, Response } from 'express';
import { ReviewService } from '../services/ReviewService.js';

interface AuthenticatedRequest extends Request {
  userId?: string;
}

export class ReviewController {
  private reviewService: ReviewService;

  constructor() {
    this.reviewService = new ReviewService();
  }

  public create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const reviewerId = req.userId;
    if (!reviewerId) {
      res.status(401).json({ error: "Não autenticado." });
      return
    }

    try {
      const review = await this.reviewService.create(reviewerId, req.body);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  public getByProvider = async (req: Request, res: Response): Promise<void> => {
    const { providerId } = req.params;
    try {
      const reviews = await this.reviewService.getByProvider(providerId);
      res.status(200).json(reviews);
    } catch (error: any) {
      if (error.message.includes("encontrado")) {
        res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  };
}
