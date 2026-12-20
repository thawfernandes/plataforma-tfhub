import React from 'react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AppRoutes from './routes/AppRoutes';
import { ToastContainer } from './components/index';
import IntroVideo from './components/IntroVideo/IntroVideo';

function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <CartProvider>
          <IntroVideo />
          <AppRoutes />
          <ToastContainer />
        </CartProvider>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
