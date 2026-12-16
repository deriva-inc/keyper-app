/**
 * This file contains the network functions for the group service.
 *
 * @author Aayush Goyal
 * @modified 2026-16-12
 */

import { apiFetch } from '@/lib/api-client';
import { GROUP_API_ENDPOINTS } from '@/services/group/constants';
import type {
    GroupEntriesCountResponse,
    GroupEntriesResponse,
    GroupPayload,
    ListGroupsResponse,
    SingleGroupResponse
} from '@/services/group/types';
import {
    ClientSideError,
    handleErrorOnClientSideAPICalls
} from 'get-elementa-ui';

/**
 * Fetches all groups for a given profile from the network.
 */
export const fetchGroupsFromNetwork = async (
    profileId: string
): Promise<ListGroupsResponse | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.BASE, {
            method: 'GET',
            headers: { 'x-profile-id': profileId }
        });

        const data = (await response.json()) as ListGroupsResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch groups.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches a single group by ID from the network.
 */
export const fetchGroupByIdFromNetwork = async (
    groupId: string
): Promise<SingleGroupResponse | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.BY_ID(groupId), {
            method: 'GET',
            headers: { 'x-group-id': groupId }
        });

        const data = (await response.json()) as SingleGroupResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch group.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Creates a new group in the network.
 */
export const createGroupInNetwork = async (
    payload: GroupPayload
): Promise<SingleGroupResponse | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.BASE, {
            method: 'POST',
            headers: { 'x-profile-id': payload.profileId },
            body: JSON.stringify(payload)
        });

        const data = (await response.json()) as SingleGroupResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to create group.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Updates an existing group in the network.
 */
export const updateGroupInNetwork = async (
    groupId: string,
    payload: GroupPayload
): Promise<SingleGroupResponse | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.BY_ID(groupId), {
            method: 'PATCH',
            headers: { 'x-group-id': groupId },
            body: JSON.stringify(payload)
        });

        const data = (await response.json()) as SingleGroupResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to update group.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Deletes a group from the network.
 */
export const deleteGroupFromNetwork = async (
    groupId: string
): Promise<{ success: boolean } | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.BY_ID(groupId), {
            method: 'DELETE',
            headers: { 'x-group-id': groupId }
        });

        if (!response.ok) {
            throw new Error('Failed to delete group.');
        }
        return { success: true };
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches all vault entries within a group from the network.
 */
export const fetchGroupEntriesFromNetwork = async (
    groupId: string
): Promise<GroupEntriesResponse | ClientSideError> => {
    try {
        const response = await apiFetch(GROUP_API_ENDPOINTS.ENTRIES(groupId), {
            method: 'GET',
            headers: { 'x-group-id': groupId }
        });

        const data = (await response.json()) as GroupEntriesResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch group entries.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};

/**
 * Fetches the entry count for a group from the network.
 */
export const fetchGroupEntriesCountFromNetwork = async (
    groupId: string
): Promise<GroupEntriesCountResponse | ClientSideError> => {
    try {
        const response = await apiFetch(
            GROUP_API_ENDPOINTS.ENTRIES_COUNT(groupId),
            {
                method: 'GET',
                headers: { 'x-group-id': groupId }
            }
        );

        const data = (await response.json()) as GroupEntriesCountResponse;
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch entries count.');
        }
        return data;
    } catch (error: unknown) {
        return handleErrorOnClientSideAPICalls(error);
    }
};
