import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Preview } from './Preview.tsx';
import './preview.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');
createRoot(container).render(
  <StrictMode>
    <Preview />
  </StrictMode>
);
