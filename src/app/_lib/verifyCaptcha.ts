/** Asks Google whether a reCAPTCHA token came from a person. */
export async function verifyCaptcha(token: string): Promise<boolean> {
  const response = await fetch(
    'https://www.google.com/recaptcha/api/siteverify',
    {
      method: 'POST',
      body: new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET_KEY ?? '',
        response: token,
      }),
    }
  );
  const data = await response.json();
  return Boolean(data.success);
}
