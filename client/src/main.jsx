import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import { HotelDataProvider } from './context/HotelDataContext';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HotelDataProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HotelDataProvider>
  </StrictMode>
);
