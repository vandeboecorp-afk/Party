import sgMail from '@sendgrid/mail';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Email service backed by SendGrid. When no API key is configured, emails are
 * logged to the console instead of sent, so local development needs no secrets.
 */

const enabled = Boolean(env.email.sendgridApiKey);
if (enabled) {
  sgMail.setApiKey(env.email.sendgridApiKey);
}

const BRAND = '#E91E8C';

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f5f5f7;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:24px 0;">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.06);">
          <tr><td style="background:${BRAND};padding:24px 32px;">
            <span style="color:#fff;font-size:22px;font-weight:bold;">🎉 Party Planet Brandon</span>
          </td></tr>
          <tr><td style="padding:32px;">
            <h1 style="margin:0 0 16px;font-size:20px;color:#1a1a1a;">${title}</h1>
            ${bodyHtml}
          </td></tr>
          <tr><td style="padding:24px 32px;background:#fafafa;border-top:1px solid #eee;font-size:12px;color:#888;">
            Party Planet Brandon · Brandon, Florida · <a href="tel:8133247325" style="color:${BRAND};">813-324-7325</a><br/>
            You are receiving this email because you placed an order or made an inquiry with us.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

async function send(msg: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<void> {
  if (!enabled) {
    logger.info(`[email:dev] To: ${msg.to} — Subject: ${msg.subject}`);
    logger.debug('[email:dev] body', msg.html);
    return;
  }
  try {
    await sgMail.send({
      to: msg.to,
      from: { email: env.email.from, name: env.email.fromName },
      subject: msg.subject,
      html: msg.html,
      replyTo: msg.replyTo,
    });
    logger.info(`Email sent to ${msg.to}: ${msg.subject}`);
  } catch (err) {
    logger.error(`Failed to send email to ${msg.to}`, err);
    throw err;
  }
}

export const emailService = {
  isConfigured(): boolean {
    return enabled;
  },

  async sendOrderConfirmation(params: {
    to: string;
    orderId: number | string;
    total: string;
    items: Array<{ name: string; quantity: number }>;
  }): Promise<void> {
    const rows = params.items
      .map(
        (i) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;">${i.name}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">× ${i.quantity}</td></tr>`,
      )
      .join('');
    const html = layout(
      'Thanks for your order!',
      `<p>We've received your order <strong>#${params.orderId}</strong> and are getting it ready.</p>
       <table role="presentation" width="100%" style="margin:16px 0;font-size:14px;">${rows}</table>
       <p style="font-size:16px;"><strong>Total: ${params.total}</strong></p>
       <p style="color:#666;">We'll send another email when your order is on its way.</p>`,
    );
    await send({ to: params.to, subject: `Order #${params.orderId} confirmed 🎈`, html });
  },

  async sendShippingNotification(params: {
    to: string;
    orderId: number | string;
    trackingNumber?: string;
    carrier?: string;
  }): Promise<void> {
    const tracking = params.trackingNumber
      ? `<p>Tracking number: <strong>${params.trackingNumber}</strong>${params.carrier ? ` (${params.carrier})` : ''}</p>`
      : '';
    const html = layout(
      'Your order is on its way!',
      `<p>Good news — order <strong>#${params.orderId}</strong> has shipped.</p>${tracking}`,
    );
    await send({ to: params.to, subject: `Order #${params.orderId} has shipped 🚚`, html });
  },

  async sendBookingInquiry(params: {
    name: string;
    email: string;
    phone?: string;
    eventDate?: string;
    service?: string;
    message: string;
  }): Promise<void> {
    const html = layout(
      'New custom service inquiry',
      `<p>A new booking inquiry has been submitted:</p>
       <table role="presentation" width="100%" style="font-size:14px;">
         <tr><td style="padding:6px 0;color:#666;">Name</td><td style="padding:6px 0;">${params.name}</td></tr>
         <tr><td style="padding:6px 0;color:#666;">Email</td><td style="padding:6px 0;">${params.email}</td></tr>
         <tr><td style="padding:6px 0;color:#666;">Phone</td><td style="padding:6px 0;">${params.phone ?? '—'}</td></tr>
         <tr><td style="padding:6px 0;color:#666;">Service</td><td style="padding:6px 0;">${params.service ?? '—'}</td></tr>
         <tr><td style="padding:6px 0;color:#666;">Event date</td><td style="padding:6px 0;">${params.eventDate ?? '—'}</td></tr>
       </table>
       <p style="margin-top:16px;"><strong>Message:</strong></p>
       <p style="white-space:pre-wrap;">${params.message}</p>`,
    );
    // Notify the store, with reply-to set to the customer for easy response.
    await send({
      to: env.email.adminNotify,
      subject: `New booking inquiry from ${params.name}`,
      html,
      replyTo: params.email,
    });
  },
};
