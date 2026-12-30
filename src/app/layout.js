import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { Anton, Inter } from 'next/font/google';
import { StoreProvider } from '@/components/StoreProvider';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '600', '800'],
  variable: '--font-inter',
});

export const metadata = {
  title: {
    default: 'Home | IronPulse Fitness',
    template: '%s | IronPulse Fitness',
  },
  description:
    'IronPulse Fitness: gym memberships, classes, personal training and free trial booking.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M12 4h8l-8 24H4z M22 4h6l-8 24h-6z' fill='%23e5242a'/%3E%3C/svg%3E",
  },
};

export const viewport = {
  themeColor: '#08080a',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-bs-theme="dark"
      className={`${anton.variable} ${inter.variable}`}
    >
      <body>
        <StoreProvider>
          <SiteHeader />
          <main id="content">{children}</main>
          <SiteFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
