/**
 * main.tsx - Entry point for the React application
 * 
 * This file:
 * - Imports React and ReactDOM
 * - Renders the App component into the root div
 * - Enables React Strict Mode for development checks
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

