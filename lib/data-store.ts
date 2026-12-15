import {
    Group,
    Profile,
    UserDetailsWOSecrets,
    VaultEntry
} from '@/lib/types/model';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * State and Action interfaces for user, profiles, groups, and vault entities.
 *
 * @author Aayush Goyal
 * @modified 2026-12-15
 */
interface State {
    isUserLoggedIn: boolean;
    activeProfile: Profile | null;
    profiles: Profile[];
    groups: Group[];
    vaultEntries: VaultEntry[];
    userDetails: UserDetailsWOSecrets | null;
}

interface Actions {
    actions: {
        setIsUserLoggedIn: (loggedIn: boolean) => void;
        setActiveProfile: (profile: Profile | null) => void;
        setProfiles: (profiles: Profile[]) => void;
        addProfile: (profile: Profile) => void;
        updateProfile: (profile: Profile) => void;
        deleteProfile: (profileId: string) => void;
        setGroups: (groups: Group[]) => void;
        addGroup: (group: Group) => void;
        updateGroup: (group: Group) => void;
        deleteGroup: (groupId: string) => void;
        setVaultEntries: (vaultEntries: VaultEntry[]) => void;
        addVaultEntry: (vaultEntry: VaultEntry) => void;
        updateVaultEntry: (vaultEntry: VaultEntry) => void;
        deleteVaultEntry: (vaultEntryId: string) => void;
        setUserDetails: (userDetails: UserDetailsWOSecrets | null) => void;
    };
}

export const useDataStore = create<State & Actions>()(
    persist(
        (set) => ({
            isUserLoggedIn: false,
            activeProfile: null,
            profiles: [],
            groups: [],
            vaultEntries: [],
            userDetails: null,
            actions: {
                setIsUserLoggedIn: (loggedIn: boolean) =>
                    set({ isUserLoggedIn: loggedIn }),
                setActiveProfile: (profile: Profile | null) =>
                    set({ activeProfile: profile }),
                setProfiles: (profiles: Profile[]) => set({ profiles }),
                addProfile: (profile: Profile) =>
                    set((state) => ({
                        profiles: [profile, ...state.profiles],
                        activeProfile: state.activeProfile ?? profile
                    })),
                updateProfile: (updatedProfile: Profile) =>
                    set((state) => ({
                        profiles: state.profiles.map((p) =>
                            p.id === updatedProfile.id ? updatedProfile : p
                        ),
                        activeProfile:
                            state.activeProfile?.id === updatedProfile.id
                                ? updatedProfile
                                : state.activeProfile
                    })),
                deleteProfile: (profileId: string) =>
                    set((state) => {
                        const newProfiles = state.profiles.filter(
                            (p) => p.id !== profileId
                        );
                        return {
                            profiles: newProfiles,
                            activeProfile:
                                state.activeProfile?.id === profileId
                                    ? newProfiles[0] || null
                                    : state.activeProfile
                        };
                    }),
                setGroups: (groups: Group[]) => set({ groups }),
                addGroup: (group: Group) =>
                    set((state) => ({
                        groups: [group, ...state.groups]
                    })),
                updateGroup: (updatedGroup: Group) =>
                    set((state) => ({
                        groups: state.groups.map((g) =>
                            g.id === updatedGroup.id ? updatedGroup : g
                        )
                    })),
                deleteGroup: (groupId: string) =>
                    set((state) => ({
                        groups: state.groups.filter((g) => g.id !== groupId)
                    })),
                setVaultEntries: (vaultEntries: VaultEntry[]) =>
                    set({ vaultEntries }),
                addVaultEntry: (vaultEntry: VaultEntry) =>
                    set((state) => ({
                        vaultEntries: [vaultEntry, ...state.vaultEntries]
                    })),
                updateVaultEntry: (updatedEntry: VaultEntry) =>
                    set((state) => ({
                        vaultEntries: state.vaultEntries.map((e) =>
                            e.id === updatedEntry.id ? updatedEntry : e
                        )
                    })),
                deleteVaultEntry: (vaultEntryId: string) =>
                    set((state) => ({
                        vaultEntries: state.vaultEntries.filter(
                            (e) => e.id !== vaultEntryId
                        )
                    })),
                setUserDetails: (userDetails: UserDetailsWOSecrets | null) =>
                    set({ userDetails })
            }
        }),
        {
            name: 'keyper-data-store',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                isUserLoggedIn: state.isUserLoggedIn,
                activeProfile: state.activeProfile
            })
        }
    )
);
