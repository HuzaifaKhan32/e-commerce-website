import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendContactNotificationEmail } from '@/lib/mailer';
import { sanitizeInput } from '@/utils/security';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const cleanName = sanitizeInput(String(name).trim());
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSubject = sanitizeInput(String(subject).trim());
    const cleanMessage = sanitizeInput(String(message).trim());

    await prisma.contactMessage.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      },
    });

    await sendContactNotificationEmail({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });

    return NextResponse.json({
      message: 'Thank you for your message! We will get back to you soon.',
    });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
