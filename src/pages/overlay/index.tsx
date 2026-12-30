import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ChannelProvider } from "../../hooks/useChannel";
import { bindTwitchAuth } from "../../hooks/useTwitchAuth";

import { SettingsProvider } from "./hooks/useSettings";
import { SleepingProvider } from "./hooks/useSleeping";

import App from "./App";

import "./globals.css";

bindTwitchAuth();

const root = createRoot(document.getElementById("root") as HTMLElement);

root.render(
  <StrictMode>
    <ChannelProvider>
      <SettingsProvider>
        <SleepingProvider>
          <App />
        </SleepingProvider>
      </SettingsProvider>
    </ChannelProvider>
  </StrictMode>,
);
