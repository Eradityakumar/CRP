import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

class EmailService {
  private transporter: Transporter;
  private isConfigured: boolean;

  constructor() {
    this.isConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
    if (this.isConfigured) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE_BOOL,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    } else {
      // Safe local JSON transport when SMTP credentials are not configured
      this.transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  }

  public getStatus(): { configured: boolean; from: string; adminRecipient: string } {
    return {
      configured: this.isConfigured,
      from: env.EMAIL_FROM,
      adminRecipient: env.ADMIN_NOTIFICATION_EMAIL,
    };
  }

  public async sendMail(options: SendMailOptions): Promise<{ delivered: boolean; mode: 'smtp' | 'dev-log'; messageId?: string }> {
    try {
      const info = await this.transporter.sendMail({
        from: env.EMAIL_FROM,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        replyTo: options.replyTo,
      });

      if (!this.isConfigured) {
        logger.info('Email notification captured in dev-log mode (SMTP not configured)', {
          to: options.to,
          subject: options.subject,
        });
        return { delivered: true, mode: 'dev-log', messageId: info.messageId };
      }

      logger.info('Email notification sent via SMTP', {
        to: options.to,
        subject: options.subject,
        messageId: info.messageId,
      });
      return { delivered: true, mode: 'smtp', messageId: info.messageId };
    } catch (error) {
      logger.error('Failed to send email notification', { error, to: options.to, subject: options.subject });
      return { delivered: false, mode: this.isConfigured ? 'smtp' : 'dev-log' };
    }
  }

  public async sendTrainingConfirmation(params: {
    applicantName: string;
    email: string;
    programmeTitle: string;
    referenceNumber: string;
    organization: string;
  }): Promise<void> {
    const html = `
      <div style="font-family: Inter, Arial, sans-serif; color: #172B4D; max-width: 600px; margin: 0 auto;">
        <div style="background: #10243D; color: #FFFFFF; padding: 24px 28px; border-bottom: 4px solid #C99B46;">
          <h1 style="margin: 0; font-size: 20px;">Cambrian Research Park Foundation</h1>
          <p style="margin: 6px 0 0; font-size: 13px; color: #CBD5E1;">Training Programme Registration Confirmation</p>
        </div>
        <div style="padding: 24px 28px; background: #FFFFFF; border: 1px solid #E2E8F0;">
          <p>Dear ${escapeHtml(params.applicantName)},</p>
          <p>Thank you for registering for <strong>${escapeHtml(params.programmeTitle)}</strong> at Cambrian Research Park Foundation (CRPF).</p>
          <div style="background: #F0F5F9; padding: 16px; border-left: 4px solid #0D7B74; margin: 20px 0;">
            <p style="margin: 0; font-size: 13px; color: #64748B;">Application Reference Number</p>
            <p style="margin: 4px 0 0; font-size: 18px; font-weight: 700; color: #10243D;">${escapeHtml(params.referenceNumber)}</p>
          </div>
          <p>Our Capacity Building team will review your application and share further schedule and onboarding details shortly.</p>
          <p style="font-size: 13px; color: #64748B; margin-top: 24px;">Cambridge Institute of Technology Campus, Bangalore — 560036</p>
        </div>
      </div>
    `;

    await this.sendMail({
      to: params.email,
      subject: `CRPF Training Registration Received (${params.referenceNumber})`,
      text: `Dear ${params.applicantName}, your registration for ${params.programmeTitle} has been received. Reference Number: ${params.referenceNumber}.`,
      html,
    });

    await this.sendMail({
      to: env.ADMIN_NOTIFICATION_EMAIL,
      subject: `[CRPF Admin] New Training Registration: ${params.programmeTitle} (${params.referenceNumber})`,
      text: `Applicant: ${params.applicantName} (${params.email}), Organisation: ${params.organization}, Programme: ${params.programmeTitle}, Reference: ${params.referenceNumber}`,
      html: `<p>New training registration received.</p><ul><li><strong>Reference:</strong> ${escapeHtml(params.referenceNumber)}</li><li><strong>Applicant:</strong> ${escapeHtml(params.applicantName)} (${escapeHtml(params.email)})</li><li><strong>Organisation:</strong> ${escapeHtml(params.organization)}</li><li><strong>Programme:</strong> ${escapeHtml(params.programmeTitle)}</li></ul>`,
      replyTo: params.email,
    });
  }

  public async sendAdminNotification(params: {
    category: string;
    referenceNumber: string;
    senderName: string;
    senderEmail: string;
    summary: string;
  }): Promise<void> {
    await this.sendMail({
      to: env.ADMIN_NOTIFICATION_EMAIL,
      subject: `[CRPF Admin] New ${params.category} (${params.referenceNumber})`,
      text: `${params.category} received from ${params.senderName} (${params.senderEmail}). Reference: ${params.referenceNumber}. Summary: ${params.summary}`,
      html: `
        <div style="font-family: Inter, Arial, sans-serif; color: #172B4D;">
          <h2>New ${escapeHtml(params.category)}</h2>
          <p><strong>Reference:</strong> ${escapeHtml(params.referenceNumber)}</p>
          <p><strong>From:</strong> ${escapeHtml(params.senderName)} (${escapeHtml(params.senderEmail)})</p>
          <p><strong>Details:</strong> ${escapeHtml(params.summary)}</p>
          <p>Log in to the CRPF Admin Portal to review and update status.</p>
        </div>
      `,
      replyTo: params.senderEmail,
    });
  }

  public async sendCustomResponse(params: {
    to: string;
    recipientName: string;
    subject: string;
    message: string;
    referenceNumber: string;
  }): Promise<{ delivered: boolean; mode: 'smtp' | 'dev-log'; messageId?: string }> {
    return this.sendMail({
      to: params.to,
      subject: `${params.subject} [Ref: ${params.referenceNumber}]`,
      text: `Dear ${params.recipientName},\n\n${params.message}\n\nRegards,\nCambrian Research Park Foundation`,
      html: `
        <div style="font-family: Inter, Arial, sans-serif; color: #172B4D; max-width: 600px;">
          <div style="background: #10243D; color: #FFFFFF; padding: 20px 24px; border-bottom: 3px solid #C99B46;">
            <strong>Cambrian Research Park Foundation</strong>
          </div>
          <div style="padding: 24px; border: 1px solid #E2E8F0;">
            <p>Dear ${escapeHtml(params.recipientName)},</p>
            <div style="white-space: pre-line; line-height: 1.6;">${escapeHtml(params.message)}</div>
            <p style="margin-top: 24px; font-size: 13px; color: #64748B;">Reference: ${escapeHtml(params.referenceNumber)}</p>
          </div>
        </div>
      `,
    });
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const emailService = new EmailService();
