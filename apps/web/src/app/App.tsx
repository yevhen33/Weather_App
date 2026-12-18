import { lazy, Suspense, useState, type ReactElement } from 'react';
import { BrowserRouter } from 'react-router';
import { onlineManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createPersistOptions, createQueryClient } from './queryClient';
import { CURRENT_PLACE_QUERY_KEY } from '../hooks/queries';
import { AppRoutes } from './AppRoutes';
import { useApplyTheme } from '../hooks/useApplyTheme';
import { useApplyLanguage } from '../hooks/useApplyLanguage';

// Registers the service worker too: both can wait until the first screen is there.
const UpdatePrompt = lazy(() => import('../pwa/UpdatePrompt'));

export function App(): ReactElement {
  const [queryClient] = useState(createQueryClient);
  const [persistOptions] = useState(() => createPersistOptions());
  useApplyTheme();
  useApplyLanguage();

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={() => {
        // The restored location shows instantly; when online, detect it again in the
        // background in case the user has moved since the last visit.
        const restoredPlaces = queryClient.getQueriesData({ queryKey: CURRENT_PLACE_QUERY_KEY });
        const hasRestoredPlace = restoredPlaces.some(([, data]) => data !== undefined);
        if (hasRestoredPlace && onlineManager.isOnline()) {
          void queryClient.invalidateQueries({ queryKey: CURRENT_PLACE_QUERY_KEY });
        }
      }}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <Suspense fallback={null}>
        <UpdatePrompt />
      </Suspense>
    </PersistQueryClientProvider>
  );
}
