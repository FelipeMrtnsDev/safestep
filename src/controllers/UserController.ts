import { UserService } from "src/services/UserService";
import { Request, Response } from "express";
import { UserRole } from "@prisma/client";

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  public checkStatus = async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    if (!userId) {
      res.status(401).json({ error: "Não autenticado." });
    }

    try {
      const statusData = await this.userService.getSubscriptionStatus(userId);
      res.status(200).json(statusData);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Falha ao verificar o status da subscrição." });
    }
  };

  public updateProfile = async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { name, currentPassword, newPassword } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Não autenticado." });
    }

    try {
      const updatedUser = await this.userService.updateProfile({
        userId,
        name,
        currentPassword,
        newPassword,
      });
      res.status(200).json(updatedUser);
    } catch (err) {
      const error = err as Error;
      res.status(400).json({ error: error.message });
    }
  };

  public getAllProfiles = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const profiles = await this.userService.getAllProfiles();
      res.status(200).json(profiles);
    } catch (error: any) {
      res.status(500).json({ error: "Ocorreu um erro ao buscar os perfis." });
    }
  };

  public getProfileById = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { id } = req.params;
    try {
      const profile = await this.userService.getProfileById(id);
      res.status(200).json(profile);
    } catch (error: any) {
      if (error.message === "Usuário não encontrado.") {
        res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Ocorreu um erro ao buscar o perfil." });
    }
  };

  public updateUserRole = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !Object.values(UserRole).includes(role)) {
      res.status(400).json({
        error:
          'O "role" fornecido é inválido. Os valores permitidos são "CLIENT" ou "PROVIDER".',
      });
    }

    try {
      const updatedProfile = await this.userService.updateUserRole(id, role);
      res.status(200).json(updatedProfile);
    } catch (error: any) {
      if (error.message === "Usuário não encontrado para atualização.") {
        res.status(404).json({ error: error.message });
      }
      res
        .status(500)
        .json({ error: "Ocorreu um erro ao atualizar o papel do usuário." });
    }
  };

  public deleteProfile = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const result = await this.userService.deleteProfile(id);
      res.status(200).json(result);
    } catch (error: any) {
      if (error.message === "Usuário não encontrado para exclusão.") {
        res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Ocorreu um erro ao deletar o perfil." });
    }
  };
}
