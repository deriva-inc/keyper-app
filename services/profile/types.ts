/** This file contains Zod schemas and TypeScript types for the profile service. */

import { z } from 'zod';
import type { Group, Profile, VaultEntry } from '@/lib/types/model';

// SECTION: Zod Schemas
const ProfilePayloadSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    icon: z.string().min(1),
    isArchived: z.boolean().optional()
});
// !SECTION: Zod Schemas

// SECTION: Export Zod Schemas
export { ProfilePayloadSchema };
// !SECTION: Export Zod Schemas

// SECTION: Types
export type ProfilePayload = z.infer<typeof ProfilePayloadSchema>;

export interface ListProfilesResponse {
    data: Profile[];
    error?: string;
}

export interface SingleProfileResponse {
    data: Profile;
    error?: string;
}

export interface ProfileGroupsResponse {
    data: Group[];
    error?: string;
}

export interface ProfileEntriesResponse {
    data: VaultEntry[];
    error?: string;
}

export interface CountResponse {
    data: number;
    error?: string;
}
// !SECTION: Types
