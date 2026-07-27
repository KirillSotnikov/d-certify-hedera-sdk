import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendVerificationCode(payload: {
    codeId: string;
    email: string;
    code: string;
  }) {
    await this.mailerService.sendMail({
      to: payload.email,
      subject: `Verification code #${payload.codeId}`,
      template: './send-verification-code',
      context: {
        id: payload.codeId,
        email: payload.email,
        code: payload.code,
      },
    });
  }

  async sendCustomerDocumentIssued(payload: {
    issuerName: string;
    email: string;
    link: string;
    file?: { name: string; url: string };
  }) {
    await this.mailerService.sendMail({
      to: payload.email,
      subject: 'You got a new document',
      template: './customer-document-issued',
      context: {
        issuerName: payload.issuerName,
        link: payload.link,
      },
      attachments: payload.file
        ? [{ filename: payload.file.name, path: payload.file.url }]
        : undefined,
    });
  }
}
