import { RouterProvider } from "react-router";
import { router } from "./routes";

import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { CartProvider } from "./context/CartContext";
import { AppointmentProvider } from "./context/AppointmentContext";
import { HealthProvider } from "./context/HealthContext";
import { NotificationProvider } from "./context/NotificationContext";

import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <CartProvider>
          <AppointmentProvider>
            <HealthProvider>
              <NotificationProvider>
                <RouterProvider router={router} />
                <Toaster richColors position="top-right" />
              </NotificationProvider>
            </HealthProvider>
          </AppointmentProvider>
        </CartProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
