import { Providers } from './providers';
import { AppRouter } from './router';
import { useAppBootstrap } from './hooks/useAppBootstrap';
import { AppLoader } from './shell/AppLoader';
import { Layout } from './Layout';

export default function App() {
  const { isReady, error } = useAppBootstrap();
  if (!isReady) {
    return <AppLoader error={error} />;
  }
  return (
    <Providers>
      <Layout>
        <AppRouter />
      </Layout>
    </Providers>
  );
}
