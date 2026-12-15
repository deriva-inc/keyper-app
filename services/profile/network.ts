/** This file contains the network functions for the profile service. */

import {
    ClientSideError,
    handleErrorOnClientSideAPICalls
} from 'get-elementa-ui';
import { apiFetch } from '@/lib/api-client';
import { PROFILE_API_ENDPOINTS } from '@/services/profile/constants';
import type {
    CountResponse,
    ListProfilesResponse,
    ProfileEntriesResponse,
    ProfileGroupsResponse,
    ProfilePayload,
    SingleProfileResponse
} from '@/services/profile/types';

/**
 * Fetches all user profiles from the network.
 */
export const fetchProfilesFromNetwork = async (): Promise<
    ListProfilesResponse | ClientSideError
> => {
    try {
        const response = await apiFetch(PROFILE_API_ENDPOINTS.BASE, {
            method: 'GET'
        });

        const data = (await response.json()) as ListProfilesResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch profiles.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches a single profile by ID from the network.
 */
export const fetchProfileByIdFromNetwork = async (
    profileId: string
): Promise<SingleProfileResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.BY_ID(profileId),
            {
                method: 'GET',
                headers: { 'x-profile-id': profileId }
            }
        );

        const data = (await response.json()) as SingleProfileResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch profile.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Creates a new profile in the network.
 */
export const createProfileInNetwork = async (
    payload: ProfilePayload
): Promise<SingleProfileResponse | ClientSideError> => {
    try {
        const response = await apiFetch(PROFILE_API_ENDPOINTS.BASE, {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        const data = (await response.json()) as SingleProfileResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to create profile.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Updates an existing profile in the network.
 */
export const updateProfileInNetwork = async (
    profileId: string,
    payload: ProfilePayload
): Promise<SingleProfileResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.BY_ID(profileId),
            {
                method: 'PATCH',
                headers: { 'x-profile-id': profileId },
                body: JSON.stringify(payload)
            }
        );

        const data = (await response.json()) as SingleProfileResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to update profile.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Deletes a profile from the network.
 */
export const deleteProfileFromNetwork = async (
    profileId: string
): Promise<{ success: boolean } | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.BY_ID(profileId),
            {
                method: 'DELETE',
                headers: { 'x-profile-id': profileId }
            }
        );

        if (!response.ok) {
            throw new Error('Failed to delete profile.');
        }
        return { success: true };
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches all groups belonging to a profile from the network.
 */
export const fetchProfileGroupsFromNetwork = async (
    profileId: string
): Promise<ProfileGroupsResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.GROUPS(profileId),
            {
                method: 'GET',
                headers: { 'x-profile-id': profileId }
            }
        );

        const data = (await response.json()) as ProfileGroupsResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch profile groups.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches all vault entries belonging to a profile from the network.
 */
export const fetchProfileEntriesFromNetwork = async (
    profileId: string
): Promise<ProfileEntriesResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.ENTRIES(profileId),
            {
                method: 'GET',
                headers: { 'x-profile-id': profileId }
            }
        );

        const data = (await response.json()) as ProfileEntriesResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch profile entries.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches the groups count for a profile from the network.
 */
export const fetchProfileGroupsCountFromNetwork = async (
    profileId: string
): Promise<CountResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.GROUPS_COUNT(profileId),
            {
                method: 'GET',
                headers: { 'x-profile-id': profileId }
            }
        );

        const data = (await response.json()) as CountResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch groups count.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches the vault entries count for a profile from the network.
 */
export const fetchProfileEntriesCountFromNetwork = async (
    profileId: string
): Promise<CountResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            PROFILE_API_ENDPOINTS.ENTRIES_COUNT(profileId),
            {
                method: 'GET',
                headers: { 'x-profile-id': profileId }
            }
        );

        const data = (await response.json()) as CountResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch entries count.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};
