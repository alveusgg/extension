import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ChannelProvider } from "../../hooks/useChannel";
import { bindTwitchAuth } from "../../hooks/useTwitchAuth";

import App from "./App";

import "./globals.css";

bindTwitchAuth();

const root = createRoot(document.getElementById("root") as HTMLElement);

root.render(
  <StrictMode>
    <ChannelProvider>
      <App />
    </ChannelProvider>
  </StrictMode>,
);
