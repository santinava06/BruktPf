import nodemailer from 'nodemailer';
export async function sendPasswordReset(email, url) {
  const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true', ...(process.env.SMTP_USER ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } } : {}) });
  await transport.sendMail({ from: process.env.SMTP_FROM, to: email, subject: 'Restablecer contraseña de Brukt', text: `Para restablecer tu contraseña, abre este enlace (válido por una hora): ${url}` });
}
