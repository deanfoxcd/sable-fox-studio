export type Inquiry = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  recaptchaToken: string;
};

export type Email = {
  replyTo: string;
  subject: string;
  text: string;
};

export type InquiryDeps = {
  verifyCaptcha: (token: string) => Promise<boolean>;
  sendMail: (email: Email) => Promise<void>;
};

export type InquiryResult =
  | 'sent'
  | 'captcha-rejected'
  | 'captcha-unavailable'
  | 'send-failed';

/** Verifies the captcha, then emails the inquiry. Failures are returned, not thrown. */
export async function submitInquiry(
  inquiry: Inquiry,
  { verifyCaptcha, sendMail }: InquiryDeps
): Promise<InquiryResult> {
  const { firstName, lastName, email, subject, message, recaptchaToken } =
    inquiry;
  const name = `${firstName} ${lastName}`;

  try {
    if (!(await verifyCaptcha(recaptchaToken))) return 'captcha-rejected';
  } catch {
    return 'captcha-unavailable';
  }

  try {
    await sendMail({
      replyTo: email,
      subject: `New Contact Form Submission from ${name}: ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`,
    });
  } catch {
    return 'send-failed';
  }
  return 'sent';
}
