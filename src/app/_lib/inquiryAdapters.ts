import nodemailer from 'nodemailer';

import type { InquiryDeps } from './inquiry';
import { verifyCaptcha } from './verifyCaptcha';

/** Google reCAPTCHA and Gmail, configured from the environment. */
export const inquiryAdapters: InquiryDeps = {
  verifyCaptcha,

  async sendMail(email) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      ...email,
    });
  },
};
