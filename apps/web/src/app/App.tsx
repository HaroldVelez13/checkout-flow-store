import { Providers } from './providers';
import { AppRouter } from './router';
import { useAppBootstrap } from './hooks/useAppBootstrap';
import { AppLoader } from './shell/AppLoader';
import { Layout } from './Layout';
import ScrollToTop from '@/components/ScrollToTop';
import { ToastProvider } from '@/components/ui/Toast';

export default function App() {
  const { isReady, error } = useAppBootstrap();
  if (!isReady) {
    return <AppLoader error={error} />;
  }
  return (
    <ToastProvider>
      <Providers>
        <ScrollToTop />
        <Layout>
          <AppRouter />
        </Layout>
      </Providers>
    </ToastProvider>
  );
}
