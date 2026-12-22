import { NextResponse } from 'next/server';

import { submitInquiry, type InquiryResult } from '@/app/_lib/inquiry';
import { inquiryAdapters } from '@/app/_lib/inquiryAdapters';

const responses: Record<InquiryResult, { status: number; message: string }> = {
  sent: { status: 200, message: 'Email sent successfully' },
  'captcha-rejected': { status: 400, message: 'reCAPTCHA verification failed' },
  'captcha-unavailable': {
    status: 500,
    message: 'reCAPTCHA verification error',
  },
  'send-failed': { status: 500, message: 'Failed to send email' },
};

export async function POST(req: Request) {
  const result = await submitInquiry(await req.json(), inquiryAdapters);
  const { status, message } = responses[result];
  return NextResponse.json({ message }, { status });
}
