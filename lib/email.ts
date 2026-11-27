// lib/email.ts — Gmail & SMTP Email Service for Shapla Fashion
import nodemailer from 'nodemailer';

const GMAIL_USER = process.env.GMAIL_USER || process.env.EMAIL_SERVER_USER || process.env.SMTP_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_SERVER_PASSWORD || process.env.SMTP_PASSWORD;
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_SECURE = process.env.SMTP_SECURE !== 'false';
const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

function getTransporter() {
  if (SMTP_HOST && GMAIL_USER && GMAIL_APP_PASSWORD) {
    return nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });
  }

  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });
  }

  return null;
}

export interface SendPasswordResetParams {
  to: string;
  name: string;
  resetToken: string;
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetToken,
}: SendPasswordResetParams): Promise<{ success: boolean; previewMode?: boolean; resetUrl: string }> {
  const resetUrl = `${SITE_URL}/auth/reset-password?token=${resetToken}`;
  const transporter = getTransporter();

  // If Gmail credentials are not set in .env.local yet, log to console for development & preview
  if (!transporter) {
    console.log('\n======================================================');
    console.log('🌸 [GMAIL SIMULATION] Password Reset Email Generated');
    console.log(`To: ${to} (${name})`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log(`Token: ${resetToken}`);
    console.log('To send real emails, add GMAIL_USER and GMAIL_APP_PASSWORD in .env.local');
    console.log('======================================================\n');
    return { success: true, previewMode: true, resetUrl };
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password - Shapla Fashion</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 20px; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .header { background: #881337; padding: 28px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
        .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.9; }
        .content { padding: 32px 28px; color: #1f2937; line-height: 1.6; }
        .btn { display: inline-block; background-color: #C41E3A; color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 32px; border-radius: 12px; margin: 20px 0; box-shadow: 0 4px 10px rgba(196,30,58,0.25); }
        .code-box { background: #fdf2f8; border: 1px dashed #f43f5e; padding: 14px; border-radius: 10px; font-family: monospace; font-size: 16px; font-weight: bold; color: #9f1239; text-align: center; margin: 15px 0; }
        .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌸 Shapla Fashion</h1>
          <p>Authentic Bangladeshi Clothes & Homemade Crafts</p>
        </div>
        <div class="content">
          <h2 style="font-size: 18px; color: #111827; margin-top: 0;">Password Reset Request</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We received a request to reset the password for your Shapla Fashion account associated with <strong>${to}</strong>.</p>
          <p>Click the secure button below to set a new password:</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="btn" target="_blank">Reset My Password</a>
          </div>
          <p style="font-size: 12px; color: #6b7280;">Or copy and paste this link in your browser:</p>
          <p style="font-size: 11px; word-break: break-all; color: #3b82f6;">${resetUrl}</p>
          
          <div class="code-box">
            Security Token: ${resetToken.substring(0, 8).toUpperCase()}
          </div>
          
          <p style="font-size: 12px; color: #9ca3af; margin-top: 24px;">
            ⚠️ This link will expire in <strong>60 minutes</strong>.<br>
            If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Shapla Fashion Bangladesh. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: `"Shapla Fashion" <${GMAIL_USER}>`,
      to,
      subject: '🌸 Reset your Shapla Fashion password',
      text: `Hello ${name},\n\nPlease reset your password using the following link:\n${resetUrl}\n\nThis link is valid for 60 minutes.\n\nShapla Fashion Team`,
      html: htmlContent,
    });

    return { success: true, resetUrl };
  } catch (error) {
    console.error('[Nodemailer Gmail] Failed to send email:', error);
    // Return resetUrl in fallback mode so user flow is not broken
    return { success: false, resetUrl };
  }
}
