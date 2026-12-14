import type { Metadata } from 'next';
import { Fragment_Mono, Gamja_Flower, Host_Grotesk, Instrument_Serif } from 'next/font/google';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import './globals.css';

const sans = Host_Grotesk({ subsets: ['latin'], variable: '--f-sans' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--f-serif' });
const mono = Fragment_Mono({ subsets: ['latin'], weight: '400', variable: '--f-mono' });
// The hand-drawn face for the hero headline: loopy, loose, a bit backpacker.
const hand = Gamja_Flower({ subsets: ['latin'], weight: '400', variable: '--f-hand' });

export const metadata: Metadata = {
  metadataBase: new URL('https://web-blue-nu-35.vercel.app'),
  title: 'Whoopers: themed hostels for backpackers',
  description: 'Themed hostels in Kasol, Tosh, Jibhi, Manali, Bir and Palolem. Check in solo, check out with a flock.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable} ${hand.variable}`}>
      <body>
        {/* Smooth, eased wheel scrolling for the whole page. Touch keeps the native scroll. */}
        <ReactLenis root options={{ lerp: 0.09 }} />
        {children}
      </body>
    </html>
  );
}
