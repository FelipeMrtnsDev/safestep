import nodemailer from 'nodemailer';
export class NotificationService {
    transporter;
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT || '587', 10),
            secure: process.env.EMAIL_PORT === '465', // true para a porta 465, false para outras
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
    }
    /**
     * Envia um email de alerta de notícia crítica para um utilizador.
     */
    async sendCriticalAlert(userEmail, news) {
        const mailOptions = {
            from: `"ThirdWarNews Alertas" <${process.env.EMAIL_FROM}>`,
            to: userEmail,
            subject: `ALERTA CRÍTICO: ${news.titulo}`,
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                    <h1 style="color: #b91c1c;">Alerta Crítico de Notícia</h1>
                    <p>Uma nova notícia de alta importância que pode impactar diretamente a sua segurança e planeamento foi publicada.</p>
                    <hr style="border-color: #ddd;">
                    <h2>${news.titulo}</h2>
                    <p>${news.resumo}</p>
                    <p>Recomendamos que leia o artigo completo para mais detalhes.</p>
                    <a 
                        href="${news.link_original}" 
                        style="background-color: #b91c1c; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; display: inline-block;"
                    >
                        Ler Notícia Completa
                    </a>
                    <br><br>
                    <p>Atenciosamente,<br>Equipa ThirdWarNews</p>
                </div>
            `,
        };
        try {
            await this.transporter.sendMail(mailOptions);
            console.log(`✅ Email de alerta enviado para: ${userEmail}`);
        }
        catch (error) {
            console.error(`❌ Falha ao enviar email de alerta para ${userEmail}:`, error);
        }
    }
}
