import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { formatPrice } from '@/utils/orderSummary';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail({ to, subject, html, replyTo }: SendEmailParams): Promise<boolean> {
  if (!to) return false;

  const resendKey = process.env.RESEND_API_KEY;
  const fromAddress =
    process.env.EMAIL_FROM ||
    (process.env.GMAIL_USER ? `"Leather Land" <${process.env.GMAIL_USER}>` : 'Leather Land <onboarding@resend.dev>');

  if (resendKey && !resendKey.startsWith('re_your_')) {
    try {
      const resend = new Resend(resendKey);
      const { error } = await resend.emails.send({
        from: fromAddress,
        to,
        subject,
        html,
        ...(replyTo ? { replyTo } : {}),
      });
      if (!error) return true;
      console.error('Resend email error:', error);
    } catch (err) {
      console.error('Resend exception:', err);
    }
  }

  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      });
      await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        html,
        ...(replyTo ? { replyTo } : {}),
      });
      return true;
    } catch (err) {
      console.error('Nodemailer Gmail error:', err);
    }
  }

  console.warn(`Email skipped (no provider configured): "${subject}" -> ${to}`);
  return false;
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  items: { name: string; color: string; quantity: number; price: number }[];
  subtotal: number;
  tax: number;
  total: number;
  shippingAddress: string;
  city: string;
  country: string;
}) {
  const itemsHtml = params.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #eee;">${i.name} (${i.color}) × ${i.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${formatPrice(i.price * i.quantity)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#2c1810;background:#fff;border:1px solid #e5e0d8;border-radius:12px;overflow:hidden;">
      <div style="background:#2c1810;color:#f8f5f0;padding:28px;text-align:center;">
        <h1 style="margin:0;font-size:24px;letter-spacing:2px;">LEATHER LAND</h1>
        <p style="margin:6px 0 0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#c8a97e;">Order Confirmation</p>
      </div>
      <div style="padding:28px;">
        <p>Dear ${params.customerName || 'Valued Customer'},</p>
        <p>Thank you for your order! We have received your Cash on Delivery order <strong>#${params.orderNumber}</strong> and are preparing it for dispatch.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;font-family:Arial,sans-serif;font-size:14px;">
          ${itemsHtml}
          <tr><td style="padding:8px 0;color:#666;">Subtotal</td><td style="padding:8px 0;text-align:right;">${formatPrice(params.subtotal)}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Shipping</td><td style="padding:8px 0;text-align:right;">Free</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Tax</td><td style="padding:8px 0;text-align:right;">${formatPrice(params.tax)}</td></tr>
          <tr><td style="padding:12px 0;font-weight:bold;font-size:16px;">Total (COD)</td><td style="padding:12px 0;font-weight:bold;font-size:16px;text-align:right;color:#8b5a2b;">${formatPrice(params.total)}</td></tr>
        </table>
        <p style="font-family:Arial,sans-serif;font-size:13px;color:#555;">
          <strong>Shipping To:</strong><br/>
          ${params.shippingAddress}, ${params.city}, ${params.country}
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: params.to,
    subject: `Order Confirmed #${params.orderNumber} - Leather Land`,
    html,
  });
}

export async function sendOrderStatusEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: string;
}) {
  const statusLabel = params.status.charAt(0).toUpperCase() + params.status.slice(1);
  const html = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#2c1810;background:#fff;border:1px solid #e5e0d8;border-radius:12px;overflow:hidden;">
      <div style="background:#2c1810;color:#f8f5f0;padding:28px;text-align:center;">
        <h1 style="margin:0;font-size:24px;letter-spacing:2px;">LEATHER LAND</h1>
        <p style="margin:6px 0 0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#c8a97e;">Order Update</p>
      </div>
      <div style="padding:28px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;">
        <p>Dear ${params.customerName || 'Valued Customer'},</p>
        <p>Your order <strong>#${params.orderNumber}</strong> status has been updated to: <strong>${statusLabel}</strong>.</p>
        <p>You can track your order anytime on our Track Order page using your order number and email address.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: params.to,
    subject: `Order #${params.orderNumber} is now ${statusLabel} - Leather Land`,
    html,
  });
}

export async function sendContactNotificationEmail(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
  if (!adminEmail) return false;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e0d8;border-radius:8px;">
      <h2 style="margin-top:0;color:#2c1810;">New Contact Inquiry</h2>
      <p><strong>From:</strong> ${params.name} (${params.email})</p>
      <p><strong>Subject:</strong> ${params.subject}</p>
      <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
      <p style="white-space:pre-line;">${params.message}</p>
    </div>
  `;

  return sendEmail({
    to: adminEmail,
    subject: `[Contact] ${params.subject}`,
    html,
    replyTo: params.email,
  });
}
