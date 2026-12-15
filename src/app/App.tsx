import { useState, type ReactElement } from 'react';
import { BrowserRouter } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from './queryClient';
import { AppRoutes } from './AppRoutes';
import { useApplyTheme } from '../hooks/useApplyTheme';

export function App(): ReactElement {
  const [queryClient] = useState(createQueryClient);
  useApplyTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
