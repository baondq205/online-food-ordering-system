import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Polyfill global for sockjs-client in Vite
if (typeof window !== "undefined" && typeof window.global === "undefined") {
  window.global = window;
}
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { MyUserProvider } from "./contexts/MyUserContext.jsx";
import { ConfirmProvider } from "./contexts/ConfirmContext.jsx";
import { ToastProvider } from "./contexts/ToastProvider.jsx";
import { CartProvider } from "./contexts/CartContext.jsx";
import { FavoriteProvider } from "./contexts/FavoriteContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MyUserProvider>
      <CartProvider>
        <FavoriteProvider>
          <ToastProvider>
            <ConfirmProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </ConfirmProvider>
          </ToastProvider>
        </FavoriteProvider>
      </CartProvider>
    </MyUserProvider>
  </StrictMode>,
);
