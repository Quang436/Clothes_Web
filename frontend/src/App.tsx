import React from "react";
import { BrowserRouter } from "react-router-dom";
import { MyProvider } from "./context/MyContext";
import { CartProvider } from "./context/CartContext";
import AppRoutes from "./routes/AppRoutes";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <MyProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </MyProvider>
    </BrowserRouter>
  );
};

export default App;

