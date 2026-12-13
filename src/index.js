import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { isMaintenanceMode } from './App';
import InstallPopup from './components/InstallPopup';


// The install event + service worker are handled in public/index.html.
// Here we only mount InstallPopup ONCE so it never unmounts between screens.

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
    {!isMaintenanceMode && <InstallPopup />}
  </React.StrictMode>
);