/** This file contains constants for the group service. */

// SECTION: Constants
export const GROUP_API_ENDPOINTS = {
    BASE: '/api/groups',
    BY_ID: (groupId: string) => `/api/groups/${groupId}`,
    ENTRIES: (groupId: string) => `/api/groups/${groupId}/entries`,
    ENTRIES_COUNT: (groupId: string) => `/api/groups/${groupId}/entries/count`
} as const;
// !SECTION: Constants
