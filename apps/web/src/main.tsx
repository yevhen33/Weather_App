import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import '@fontsource/prosto-one/latin-400.css';
import '@skyhood/ui/styles.css';
import './styles/main.scss';
import { initMonitoring, reportError } from './lib/monitoring';
import { loadMessages } from './i18n';
import { useLanguageStore } from './store/languageStore';

initMonitoring();

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');
const root = createRoot(container);

function render(): void {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// A non-English UI waits for its dictionary so the first paint is already translated.
// If it can't load, the app still starts, in English.
loadMessages(useLanguageStore.getState().language)
  .catch((error: unknown) => reportError('Failed to load language', error))
  .finally(render);
