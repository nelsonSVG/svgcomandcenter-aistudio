import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Empty Project',
  description: 'A blank starter project ready to build on.',
  openGraph: {
    title: 'Empty Project',
    description: 'A blank starter project ready to build on.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Empty Project',
    description: 'A blank starter project ready to build on.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
