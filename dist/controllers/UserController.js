"use strict";
// export class UserController {
//   public updateProfile = async (req: Request, res: Response) => {
//       const authService = new AuthService();
//       const userId = req.userId; 
//       const { name, currentPassword, newPassword } = req.body;
//       if (!userId) {
//         res.status(401).json({ error: 'Não autenticado.' });
//         return;
//       }
//       try {
//           const updatedUser = await authService.updateProfile({
//             userId,
//             name,
//             currentPassword,
//             newPassword,
//           });
//           res.status(200).json(updatedUser);
//       } catch (err) {
//         const error = err as Error
//         res.status(400).json({ error: error.message });
//       }
//     }
// }
