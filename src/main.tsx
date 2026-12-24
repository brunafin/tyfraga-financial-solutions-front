import { QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App.tsx';
import { queryClient } from './lib/queryClient';

const themeColor = getComputedStyle(document.documentElement)
  .getPropertyValue('--primary')
  .trim();

if (themeColor) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themeColor);
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
);
