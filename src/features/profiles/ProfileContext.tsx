import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createRepositories } from '@/database/repositories';
import { Profile, ProfileInput } from '@/types/domain';

const SELECTED_PROFILE_KEY = 'selected_profile_id';

type Repositories = ReturnType<typeof createRepositories>;

async function loadProfileSnapshot(repositories: Repositories) {
  const profiles = await repositories.profiles.list();
  const savedId = await repositories.settings.get(SELECTED_PROFILE_KEY);
  const selectedId = profiles.some((profile) => profile.id === savedId)
    ? savedId
    : profiles[0]?.id ?? null;
  if (selectedId) await repositories.settings.set(SELECTED_PROFILE_KEY, selectedId);
  else await repositories.settings.remove(SELECTED_PROFILE_KEY);
  return { profiles, selectedId };
}

interface ProfileContextValue {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;
  selectProfile: (id: string) => Promise<void>;
  createProfile: (input: ProfileInput) => Promise<Profile>;
  updateProfile: (id: string, input: ProfileInput) => Promise<Profile>;
  deleteProfile: (id: string) => Promise<void>;
  reloadProfiles: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reloadProfiles = useCallback(async () => {
    const snapshot = await loadProfileSnapshot(repositories);
    setProfiles(snapshot.profiles);
    setSelectedId(snapshot.selectedId);
    setLoading(false);
  }, [repositories]);

  useEffect(() => {
    let cancelled = false;
    void loadProfileSnapshot(repositories).then((snapshot) => {
      if (cancelled) return;
      setProfiles(snapshot.profiles);
      setSelectedId(snapshot.selectedId);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [repositories]);

  const selectProfile = useCallback(async (id: string) => {
    if (!profiles.some((profile) => profile.id === id)) throw new Error('Profile not found.');
    await repositories.settings.set(SELECTED_PROFILE_KEY, id);
    setSelectedId(id);
  }, [profiles, repositories]);

  const createProfile = useCallback(async (input: ProfileInput) => {
    const profile = await repositories.profiles.create(input);
    await repositories.settings.set(SELECTED_PROFILE_KEY, profile.id);
    setProfiles((current) => [...current, profile]);
    setSelectedId(profile.id);
    return profile;
  }, [repositories]);

  const updateProfile = useCallback(async (id: string, input: ProfileInput) => {
    const updated = await repositories.profiles.update(id, input);
    setProfiles((current) => current.map((profile) => profile.id === id ? updated : profile));
    return updated;
  }, [repositories]);

  const deleteProfile = useCallback(async (id: string) => {
    await repositories.profiles.remove(id);
    const remaining = profiles.filter((profile) => profile.id !== id);
    const nextId = selectedId === id ? remaining[0]?.id ?? null : selectedId;
    if (nextId) await repositories.settings.set(SELECTED_PROFILE_KEY, nextId);
    else await repositories.settings.remove(SELECTED_PROFILE_KEY);
    setProfiles(remaining);
    setSelectedId(nextId);
  }, [profiles, repositories, selectedId]);

  const selectedProfile = profiles.find((profile) => profile.id === selectedId) ?? null;
  const value = useMemo<ProfileContextValue>(() => ({
    profiles,
    selectedProfile,
    loading,
    selectProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    reloadProfiles,
  }), [profiles, selectedProfile, loading, selectProfile, createProfile, updateProfile, deleteProfile, reloadProfiles]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfiles(): ProfileContextValue {
  const value = useContext(ProfileContext);
  if (!value) throw new Error('useProfiles must be used inside ProfileProvider.');
  return value;
}
