import { createHttpProfileRemote, type ProfileRemote } from "@moingaymotdoan/core/history";
import { parseProfile, type ReaderProfile } from "@moingaymotdoan/core/profile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { readStorage, STORAGE_KEYS, writeStorage } from "../adapters/storage";
import { getHistoryApiUrl } from "../config/env";
import { useAuth } from "./AuthProvider";

export type ProfileContextValue = {
  profile: ReaderProfile | null;
  onCard: boolean;
  setOnCard: (on: boolean) => void;
  save: (profile: ReaderProfile) => Promise<void>;
};

const ProfileContext = createContext<ProfileContextValue>({
  profile: null,
  onCard: true,
  setOnCard: () => {},
  save: async () => {},
});

function readDeviceProfile(): ReaderProfile | null {
  try {
    return parseProfile(JSON.parse(readStorage(STORAGE_KEYS.profile) ?? "null"));
  } catch {
    return null;
  }
}

export function ProfileProvider({
  remoteFor,
  children,
}: {
  remoteFor?: (userId: string) => ProfileRemote | null;
  children: ReactNode;
}) {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [device, setDevice] = useState<ReaderProfile | null>(readDeviceProfile);
  const [onCard, setOnCardState] = useState<boolean>(
    () => readStorage(STORAGE_KEYS.cardIdentity) !== "off",
  );

  const getTokenRef = useRef(auth.getAccessToken);
  getTokenRef.current = auth.getAccessToken;
  const deviceRef = useRef(device);
  deviceRef.current = device;

  const user = auth.user;
  const userId = user?.id ?? "";

  const remote = useMemo<ProfileRemote | null>(() => {
    if (!userId) return null;
    if (remoteFor) return remoteFor(userId);
    const baseUrl = getHistoryApiUrl();
    return baseUrl
      ? createHttpProfileRemote({
          baseUrl,
          getAccessToken: (force) => getTokenRef.current(force),
        })
      : null;
  }, [userId, remoteFor]);

  const accountQuery = useQuery({
    queryKey: ["profile", userId] as const,
    queryFn: async () => {
      if (!remote) return null;
      const fetched = await remote.fetch();
      if (fetched) return fetched;
      return deviceRef.current ? remote.save(deviceRef.current) : null;
    },
    enabled: userId !== "" && remote !== null,
    staleTime: Infinity,
  });

  const saveMutation = useMutation({
    mutationFn: async (args: { targetUserId: string; nextProfile: ReaderProfile }) => {
      if (!remote) throw new Error("No profile service configured");
      return remote.save(args.nextProfile);
    },
    onSuccess: (saved, { targetUserId }) => {
      queryClient.setQueryData(["profile", targetUserId], saved);
    },
  });

  const profile = useMemo<ReaderProfile | null>(() => {
    if (!user) return device;
    const own = accountQuery.isSuccess ? accountQuery.data : null;
    if (own) return own;
    return user.name ? { name: user.name, avatar: user.avatarUrl } : null;
  }, [user, device, accountQuery.isSuccess, accountQuery.data]);

  const setOnCard = useCallback((on: boolean) => {
    setOnCardState(on);
    writeStorage(STORAGE_KEYS.cardIdentity, on ? null : "off");
  }, []);

  const save = useCallback(
    async (next: ReaderProfile) => {
      if (!user || !remote) {
        setDevice(next);
        writeStorage(STORAGE_KEYS.profile, JSON.stringify(next));
        return;
      }
      await saveMutation.mutateAsync({ targetUserId: user.id, nextProfile: next });
    },
    [user, remote, saveMutation],
  );

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      onCard,
      setOnCard,
      save,
    }),
    [profile, onCard, setOnCard, save],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  return useContext(ProfileContext);
}
