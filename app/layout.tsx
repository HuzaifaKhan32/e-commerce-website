import React from 'react';
import Providers from '@/components/Providers';
import ClientLayout from '@/components/ClientLayout';
import { playfair, plusJakarta } from '@/lib/fonts';
import '@/app/globals.css';

export const metadata = {
  title: 'Leather Land — Bespoke Full-Grain Leather Outerwear',
  description:
    'Handcrafted full-grain lambskin & cowhide leather jackets, tailored blazers, and timeless coats by Leather Land. Complimentary express shipping.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${plusJakarta.variable} bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col overflow-x-hidden selection:bg-amber-gold/25`}
      >
        <Providers>
          <ClientLayout>{children}</ClientLayout>
        </Providers>
      </body>
    </html>
  );
}
