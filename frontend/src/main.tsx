/* main.tsx: starts the application: the styles, then what every page shares, from the theme inwards to the watchlist. */
import "@fontsource-variable/sofia-sans/wght.css";
import "@fontsource-variable/sofia-sans-extra-condensed/wght.css";
import "./styles/base.css";
import "./styles/parts.css";
import "./styles/pages.css";

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import { AuthInterceptor } from "./components/AuthInterceptor.tsx";
import { AuthProvider } from "./contexts/auth.tsx";
import { NotificationProvider } from "./contexts/notification";
import { ThemeProvider } from "./contexts/theme.tsx";
import { UserProvider } from "./contexts/user.tsx";
import { WatchlistProvider } from "./contexts/watchlist.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <AuthInterceptor />
            <UserProvider>
              <WatchlistProvider>
                <App />
              </WatchlistProvider>
            </UserProvider>
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
