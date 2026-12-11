/**
 * Layout - app shell wrapper with sticky header and footer.
 * Single responsibility: composes header + children + footer.
 */
import { cn } from '@/shared/lib/utils.js';
import { Header } from './Header.js';
import { Footer } from './Footer.js';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function Layout({ children, className }: LayoutProps) {
  return (
    <div className={cn('flex flex-col min-h-screen', className)}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
