import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';

import { seedDatabase } from './db/seed';

import './index.css';

async function bootstrap() {
  const rootElement = document.getElementById('root');

  if (!rootElement) {
    throw new Error('No se encontró el elemento root.');
  }

  const root = ReactDOM.createRoot(rootElement);

  try {
    await seedDatabase();
  } catch (error) {
    console.error('Error inicializando la base de datos:', error);
  }

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

void bootstrap();
