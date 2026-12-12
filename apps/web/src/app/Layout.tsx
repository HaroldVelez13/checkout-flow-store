/**
 * Layout - app shell wrapper with sticky Header and Footer.
 * Single responsibility: composes header + children + footer.
 */
import { cn } from '@/shared/lib/utils';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function Layout({ children, className }: LayoutProps) {
  return (
    <div className={cn('flex flex-col min-h-screen', className)}>
      <Header />
      <main className="flex-1 pt-0">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
