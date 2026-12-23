import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  if (transporter) return transporter;
  transporter = env.SMTP_HOST
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        requireTLS: !env.SMTP_SECURE && env.isProduction,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      })
    : // No SMTP configured: render messages to JSON and log them (development only).
      nodemailer.createTransport({ jsonTransport: true });
  return transporter;
}

export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface MailInput {
  to: string;
  subject: string;
  /** Plain-text paragraphs; HTML is generated with escaping. */
  paragraphs: string[];
  action?: { label: string; url: string };
}

/**
 * Sends an email via the configured SMTP transport (SRS NOT-02, CON-08).
 * Never throws — email failure must not break the calling workflow (SRS REL-02).
 */
export async function sendMail({ to, subject, paragraphs, action }: MailInput): Promise<boolean> {
  const text = [
    ...paragraphs,
    action ? `${action.label}: ${action.url}` : '',
    '',
    `— ${env.APP_NAME}`,
  ]
    .filter((line, i, arr) => line !== '' || arr[i - 1] !== '')
    .join('\n\n');
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.5">
${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
${action ? `<p><a href="${escapeHtml(action.url)}" style="background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">${escapeHtml(action.label)}</a></p>` : ''}
<p style="color:#64748b;font-size:12px">${escapeHtml(env.APP_NAME)} — settlement support for international students. You can change email preferences in your profile.</p>
</body></html>`;

  try {
    const info = (await getTransporter().sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    })) as {
      messageId?: string;
    };
    if (!env.SMTP_HOST) logger.debug({ to, subject }, 'Email rendered (SMTP not configured)');
    else logger.info({ messageId: info.messageId, subject }, 'Email sent');
    return true;
  } catch (err) {
    logger.error({ err, subject }, 'Email delivery failed');
    return false;
  }
}

export async function verifyMailer(): Promise<boolean> {
  if (!env.SMTP_HOST) return false;
  try {
    await getTransporter().verify();
    return true;
  } catch (err) {
    logger.warn({ err }, 'SMTP verification failed');
    return false;
  }
}
