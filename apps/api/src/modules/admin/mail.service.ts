import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import type { AppEnv } from '../../config/env.schema';

export interface DeletionNotificationPayload {
  requestId: string;
  targetUserId: string;
  targetEmail: string;
  targetUsername: string;
  requestedByEmail: string;
  reason: string;
  sqlCommand: string;
  bannedImmediately: boolean;
}

export interface EmailDispatchResult {
  status: 'SENT' | 'FAILED' | 'NOT_CONFIGURED';
  recipient: string | null;
  error: string | null;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly configService: ConfigService<AppEnv, true>) {}

  async sendDeletionRequestEmail(
    payload: DeletionNotificationPayload
  ): Promise<EmailDispatchResult> {
    const gmailUser = this.configService.get('GMAIL_USER', { infer: true }).trim();
    const gmailAppPassword = this.configService
      .get('GMAIL_APP_PASSWORD', { infer: true })
      .replace(/\s+/g, '');
    const recipient =
      this.configService.get('ADMIN_NOTIFICATION_EMAIL', { infer: true }).trim() || gmailUser;

    if (!gmailUser || !gmailAppPassword || !recipient) {
      this.logger.warn(
        `Gmail SMTP is not configured (set GMAIL_USER & GMAIL_APP_PASSWORD). Deletion request ${payload.requestId} queued in DB only.`
      );
      return {
        status: 'NOT_CONFIGURED',
        recipient: recipient || null,
        error: null,
      };
    }

    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });

      const subject = `[CubiLingo Admin] Yêu cầu xóa tài khoản: ${payload.targetEmail}`;
      const text = [
        'CubiLingo — Yêu cầu xóa vĩnh viễn tài khoản trên Database',
        '',
        `Mã yêu cầu: ${payload.requestId}`,
        `Người yêu cầu: ${payload.requestedByEmail}`,
        `Tài khoản cần xóa: ${payload.targetUsername} (${payload.targetEmail})`,
        `User ID: ${payload.targetUserId}`,
        `Khóa tạm ngay lập tức: ${payload.bannedImmediately ? 'Có (isBanned = true)' : 'Không'}`,
        `Lý do: ${payload.reason}`,
        '',
        'Lệnh SQL chạy trên Railway Postgres:',
        payload.sqlCommand,
      ].join('\n');

      const html = `
        <div style="font-family: Arial, sans-serif; background:#131F24; color:#FFFFFF; padding:24px; border-radius:12px; max-width:620px;">
          <h2 style="color:#FFC800; margin-top:0;">CubiLingo — Yêu cầu xóa tài khoản trên Database</h2>
          <p style="color:#CBD5E1; line-height:1.5;">
            Một quản trị viên vừa gửi yêu cầu xóa vĩnh viễn tài khoản dưới đây. Hệ thống <strong>không tự xóa trực tiếp</strong> từ web để đảm bảo an toàn dữ liệu.
          </p>
          <table style="width:100%; border-collapse:collapse; margin:16px 0; background:#182228; border-radius:8px;">
            <tr><td style="padding:8px 12px; color:#8B9EA8;">Mã yêu cầu</td><td style="padding:8px 12px;"><code>${payload.requestId}</code></td></tr>
            <tr><td style="padding:8px 12px; color:#8B9EA8;">Tài khoản</td><td style="padding:8px 12px;"><strong>${payload.targetUsername}</strong> (${payload.targetEmail})</td></tr>
            <tr><td style="padding:8px 12px; color:#8B9EA8;">User ID</td><td style="padding:8px 12px;"><code>${payload.targetUserId}</code></td></tr>
            <tr><td style="padding:8px 12px; color:#8B9EA8;">Người yêu cầu</td><td style="padding:8px 12px;">${payload.requestedByEmail}</td></tr>
            <tr><td style="padding:8px 12px; color:#8B9EA8;">Khóa tạm ngay</td><td style="padding:8px 12px;">${payload.bannedImmediately ? 'Đã khóa (isBanned = true)' : 'Chưa khóa'}</td></tr>
            <tr><td style="padding:8px 12px; color:#8B9EA8;">Lý do</td><td style="padding:8px 12px;">${payload.reason}</td></tr>
          </table>
          <p style="color:#8B9EA8; margin-bottom:6px;">Câu lệnh SQL để xóa trên Railway PostgreSQL:</p>
          <pre style="background:#0D1518; color:#58CC02; padding:12px 14px; border-radius:8px; overflow:auto;">${payload.sqlCommand}</pre>
        </div>
      `;

      await transporter.sendMail({
        from: `"CubiLingo Admin" <${gmailUser}>`,
        to: recipient,
        subject,
        text,
        html,
      });

      this.logger.log(
        `Sent deletion notification email for ${payload.targetEmail} to ${recipient}`
      );
      return {
        status: 'SENT',
        recipient,
        error: null,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed to send deletion notification email: ${message}`);
      return {
        status: 'FAILED',
        recipient,
        error: message.slice(0, 300),
      };
    }
  }
}

