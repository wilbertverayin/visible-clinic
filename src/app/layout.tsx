import type { Metadata } from 'next';
import { Inter, Nunito, Playfair_Display, Poppins, Roboto } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

const siteUrl = 'https://visibleclinic.com';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-playfair' });
const poppins = Poppins({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-poppins' });
const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-roboto' });
const nunito = Nunito({ subsets: ['latin'], weight: ['400', '700', '800'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: {
    default: 'Visible Clinic',
    template: '%s | Visible Clinic',
  },
  description: 'Empowering your online presence. Visibility builds credibility. We build professional websites and digital tools for clinics and doctors.',
  keywords: ['clinic website', 'doctor website', 'medical practice marketing', 'patient engagement', 'online booking', 'medical SEO'],
  metadataBase: new URL(siteUrl),
  openGraph: {
    title: 'Visible Clinic | Digital Growth for Medical Practices',
    description: 'Empowering your online presence. Visibility builds credibility. We build professional websites and digital tools for clinics and doctors.',
    url: siteUrl,
    siteName: 'Visible Clinic',
    images: [
      {
        url: '/192x192.png',
        width: 192,
        height: 192,
        alt: 'Visible Clinic promotional image',
      },
    ],
    locale: 'en_PH',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Visible Clinic | Digital Growth for Medical Practices',
    description: 'Empowering your online presence. Visibility builds credibility. We build professional websites and digital tools for clinics and doctors.',
    images: ['/192x192.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${playfair.variable} ${poppins.variable} ${roboto.variable} ${nunito.variable}`}
    >
      <body className="font-body antialiased bg-[linear-gradient(to_bottom,hsl(var(--background))_40rem,hsl(var(--accent))_80rem,hsl(var(--background))_150rem)]">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
