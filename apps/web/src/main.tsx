import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './design/fonts';
import './design/global.css';
import './design/components.css';
import './features/features.css';
import { cssVariables } from './design/tokens';
import { initI18n } from './i18n';
import { App } from './App';
import { bootstrapNative } from './native/bootstrap';
import { installOutboxHooks } from './features/sync/outbox';

const style = document.createElement('style');
style.textContent = `:root{${cssVariables()}}`;
document.head.prepend(style);

initI18n();
bootstrapNative();
installOutboxHooks();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
