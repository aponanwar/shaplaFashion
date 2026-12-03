// lib/email.ts — Gmail & SMTP Email Service for Shapla Fashion
import nodemailer from 'nodemailer';

const GMAIL_USER = process.env.GMAIL_USER || process.env.EMAIL_SERVER_USER || process.env.SMTP_USER;
const GMAIL_APP_PASSWORD =
  process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_SERVER_PASSWORD || process.env.SMTP_PASSWORD;
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_SECURE = process.env.SMTP_SECURE !== 'false';
const EMAIL_FROM = process.env.EMAIL_FROM || (GMAIL_USER ? `"Shapla Fashion" <${GMAIL_USER}>` : '"Shapla Fashion" <noreply@shaplafashion.com>');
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
  resetCode: string;
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetCode,
}: SendPasswordResetParams): Promise<{ success: boolean; previewMode?: boolean; resetUrl: string }> {
  const resetUrl = `${SITE_URL}/auth/reset-password?email=${encodeURIComponent(to)}&code=${encodeURIComponent(resetCode)}`;
  const transporter = getTransporter();

  // If Gmail credentials are not configured yet, log to console for development preview
  if (!transporter) {
    console.log('\n======================================================');
    console.log('🌸 [GMAIL SIMULATION] 6-Digit Password Reset Code');
    console.log(`To: ${to} (${name})`);
    console.log(`6-Digit Verification Code: ${resetCode}`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log('To send real emails, set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local');
    console.log('======================================================\n');
    return { success: true, previewMode: true, resetUrl };
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your 6-Digit Password Reset Code - Shapla Fashion</title>
      <style>
        body { font-family: 'Inter', 'Roboto', Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 20px; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .header { background: #881337; padding: 28px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
        .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.9; }
        .content { padding: 32px 28px; color: #1f2937; line-height: 1.6; }
        .otp-box { background: #fdf2f8; border: 2px dashed #C41E3A; padding: 18px; border-radius: 14px; font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #C41E3A; text-align: center; margin: 20px 0; }
        .btn { display: inline-block; background-color: #C41E3A; color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 32px; border-radius: 12px; margin: 16px 0; }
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
          <h2 style="font-size: 18px; color: #111827; margin-top: 0;">Password Recovery Code</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>Use the following <strong>6-digit verification code</strong> to reset the password for your Shapla Fashion account (<strong>${to}</strong>):</p>

          <div class="otp-box">${resetCode}</div>

          <p style="font-size: 13px; color: #4b5563;">Enter this 6-digit code on the password recovery page, or click the quick button below:</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="btn" target="_blank">Verify Code &amp; Reset Password</a>
          </div>

          <p style="font-size: 12px; color: #9ca3af; margin-top: 24px;">
            ⚠️ This 6-digit code will expire in <strong>15 minutes</strong>.<br>
            If you did not request a password reset, please ignore this email.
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
      from: EMAIL_FROM,
      to,
      subject: `🌸 ${resetCode} is your Shapla Fashion password reset code`,
      text: `Hello ${name},\n\nYour 6-digit password recovery code is: ${resetCode}\n\nThis code is valid for 15 minutes.\nOr visit: ${resetUrl}\n\nShapla Fashion Team`,
      html: htmlContent,
    });

    return { success: true, resetUrl };
  } catch (error) {
    console.error('[Nodemailer Gmail] Failed to send email:', error);
    return { success: false, resetUrl };
  }
}
