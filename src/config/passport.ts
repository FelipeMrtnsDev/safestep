import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from '../lib/prisma';
import jwt from 'jsonwebtoken';

// Esta função configura e regista a estratégia do Google no Passport.
export function setupGoogleStrategy() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_CALLBACK_URL!, // Ex: http://localhost:3333/api/auth/google/callback
        scope: ['profile', 'email', 'https://www.googleapis.com/auth/gmail.readonly'],
      },
      async (accessToken, refreshToken, profile, done) => {
        // Esta função é chamada quando o Google redireciona de volta com sucesso.
        try {
          const { id, displayName, emails, photos } = profile;
          const email = emails?.[0].value;
          const name = displayName;
          const avatarUrl = photos?.[0].value;

          if (!email) {
            return done(new Error('Não foi possível obter o e-mail do perfil do Google.'), false);
          }

          // 1. Encontrar ou criar o utilizador no seu banco de dados
          let user = await prisma.user.findUnique({
            where: { email: email },
          });

          if (!user) {
            user = await prisma.user.create({
              data: {
                googleId: id,
                email: email,
                name: name,
                avatarUrl: avatarUrl,
              },
            });
          } else {
            // Se o utilizador já existe, pode ser útil atualizar o refresh token
            // ou outros dados, se necessário.
          }

          // 2. Guardar o refresh token para uso futuro (sincronização)
          // É importante guardar o refresh token para poder aceder à API do Gmail offline.
          if (refreshToken) {
            // TODO: Criptografar o refreshToken antes de salvar!
            await prisma.user.update({
              where: { id: user.id },
              data: { googleRefreshToken: refreshToken },
            });
          }

          // 3. Gerar um token JWT para a sua própria aplicação
          const jwtToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
            expiresIn: '8h',
          });
          
          // 4. Passar os dados para o próximo passo no middleware
          // O `done` passa o controlo para o callback do `passport.authenticate` no seu router.
          return done(null, { token: jwtToken });

        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}