import { Providers } from './providers.js';
import { AppRouter } from './router.js';
import { useAppBootstrap } from './hooks/useAppBootstrap.js';
import { AppLoader } from '@/shared/ui/AppLoader.js';

export default function App() {
  const { isReady, error } = useAppBootstrap();
  if (!isReady) {
    return <AppLoader error={error} />;
  }
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
