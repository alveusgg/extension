import { createContext, use, useEffect, useState } from "react";

import { fetchCurrentChannelInfo } from "../utils/twitchApi";

import useTwitchAuth from "./useTwitchAuth";

const Context = createContext<string | undefined>(undefined);

export const ChannelProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const auth = useTwitchAuth();
  const [channelName, setChannelName] = useState<string>();

  useEffect(() => {
    if (!auth) return;

    fetchCurrentChannelInfo(auth)
      .then((newChannelInfo) => {
        if (typeof newChannelInfo?.broadcaster_login === "string") {
          setChannelName(newChannelInfo.broadcaster_login.toLowerCase());
        }
      })
      .catch((e) => {
        console.error("Failed to fetch channel info", e);
        return undefined;
      });
  }, [auth]);

  return <Context value={channelName}>{children}</Context>;
};

export default () => use(Context);
