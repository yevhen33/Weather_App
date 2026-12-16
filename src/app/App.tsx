import { useState, type ReactElement } from 'react';
import { BrowserRouter } from 'react-router';
import { onlineManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createPersistOptions, createQueryClient } from './queryClient';
import { CURRENT_PLACE_QUERY_KEY } from '../hooks/queries';
import { UpdatePrompt } from '../pwa/UpdatePrompt';
import { AppRoutes } from './AppRoutes';
import { useApplyTheme } from '../hooks/useApplyTheme';

export function App(): ReactElement {
  const [queryClient] = useState(createQueryClient);
  const [persistOptions] = useState(() => createPersistOptions());
  useApplyTheme();

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={() => {
        // The restored location shows instantly; when online, detect it again in the
        // background in case the user has moved since the last visit.
        const restoredPlace = queryClient.getQueryData(CURRENT_PLACE_QUERY_KEY);
        if (restoredPlace !== undefined && onlineManager.isOnline()) {
          void queryClient.invalidateQueries({ queryKey: CURRENT_PLACE_QUERY_KEY });
        }
      }}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <UpdatePrompt />
    </PersistQueryClientProvider>
  );
}
