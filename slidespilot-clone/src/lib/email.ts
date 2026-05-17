import { Resend } from "resend";

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.warn("[email] RESEND_API_KEY or EMAIL_FROM missing; skip send");
    return;
  }
  const resend = new Resend(key);
  await resend.emails.send({
    from,
    to,
    subject: "Reset your password",
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. If you did not request this, ignore this email.</p>`,
  });
}
