import nodemailer from 'nodemailer';

import type { InquiryDeps } from './inquiry';

/** Google reCAPTCHA and Gmail, configured from the environment. */
export const inquiryAdapters: InquiryDeps = {
  async verifyCaptcha(token) {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    const verificationUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${token}`;
    const response = await fetch(verificationUrl, { method: 'POST' });
    const data = await response.json();
    return Boolean(data.success);
  },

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
