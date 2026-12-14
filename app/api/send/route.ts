import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const personalEmail = process.env.PERSONAL_EMAIL;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const name = field(body.name, 80);
  const email = field(body.email, 120);
  const message = field(body.message, 4000);
  if (!name || !email || !EMAIL.test(email) || !message) {
    return Response.json({ error: 'Name, a valid email and a message are required' }, { status: 400 });
  }

  try {
    const { data, error } = await resend.emails.send({
      from: "AF's thought wall <onboarding@resend.dev>",
      to: [personalEmail!],
      subject: `Message from: ${name}`,
      // Replies go straight to the sender.
      replyTo: email,
      text: `${message}\n\n— ${name} <${email}>`,
    });

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}
