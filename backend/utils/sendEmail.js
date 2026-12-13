// Sends mail through Brevo's HTTPS API (Render's free plan blocks normal SMTP).
export const emailReady = () =>
  Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM) || process.env.NODE_ENV !== 'production';

export const sendEmail = async ({ to, subject, text }) => {
  // Without a key on your own computer, the email is printed in the terminal.
  if (!process.env.BREVO_API_KEY) {
    console.log(`\n--- EMAIL to ${to} ---\n${subject}\n${text}\n---\n`);
    return;
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Expyro', email: process.env.EMAIL_FROM },
      to: [{ email: to }],
      subject,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Email failed: ${res.status} ${await res.text()}`);
};
