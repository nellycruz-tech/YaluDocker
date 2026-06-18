import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import './utils/i18n';
import { Toaster } from "@/components/ui/sonner";

window.__YALU_CONFIG__ = {
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  },
  apiUrl: import.meta.env.VITE_API_URL,
};

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Toaster richColors position="top-right" />
  </>
);