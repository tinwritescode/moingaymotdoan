import type { ContentClient } from "@moingaymotdoan/core/content";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createMobileContentClient } from "../adapters/content-client";

const defaultClient = createMobileContentClient();
const ContentContext = createContext<ContentClient>(defaultClient);

export function ContentProvider({
  client,
  children,
}: {
  client?: ContentClient;
  children: ReactNode;
}) {
  const value = useMemo(() => client ?? defaultClient, [client]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContentClient(): ContentClient {
  return useContext(ContentContext);
}
