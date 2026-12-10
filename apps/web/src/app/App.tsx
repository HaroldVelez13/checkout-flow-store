import { Providers } from './providers.js';
import { AppRouter } from './router.js';
import { useAppBootstrap } from './hooks/useAppBootstrap.js';

export default function App() {
  const { isReady, error } = useAppBootstrap();
  if (!isReady) {
    return <div>Loading{error ? `: ${error}` : ''}...</div>;
  }
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
