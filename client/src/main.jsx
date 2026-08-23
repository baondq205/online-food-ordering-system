import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { MyUserProvider } from "./contexts/MyUserContext.jsx";
import { ConfirmProvider } from "./contexts/ConfirmContext.jsx";
import { ToastProvider } from "./contexts/ToastProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MyUserProvider>
      <ToastProvider>
        <ConfirmProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ConfirmProvider>
      </ToastProvider>
    </MyUserProvider>
  </StrictMode>,
);
