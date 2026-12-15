/** This file contains constants for the profile service. */

// SECTION: Constants
export const PROFILE_API_ENDPOINTS = {
    BASE: '/api/profiles',
    BY_ID: (profileId: string) => `/api/profiles/${profileId}`,
    GROUPS: (profileId: string) => `/api/profiles/${profileId}/groups`,
    ENTRIES: (profileId: string) => `/api/profiles/${profileId}/entries`,
    GROUPS_COUNT: (profileId: string) =>
        `/api/profiles/${profileId}/groups/count`,
    ENTRIES_COUNT: (profileId: string) =>
        `/api/profiles/${profileId}/entries/count`
} as const;
// !SECTION: Constants
