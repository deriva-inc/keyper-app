/** This file contains Zod schemas and TypeScript types for the group service. */

import { z } from 'zod';
import type { Group, VaultEntry } from '@/lib/types/model';

// SECTION: Zod Schemas
const GroupPayloadSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    profileId: z.string().min(1),
    type: z.string(),
    icon: z.string().min(1),
    isArchived: z.boolean().optional()
});
// !SECTION: Zod Schemas

// SECTION: Export Zod Schemas
export { GroupPayloadSchema };
// !SECTION: Export Zod Schemas

// SECTION: Types
export type GroupPayload = z.infer<typeof GroupPayloadSchema>;

export interface ListGroupsResponse {
    data: Group[];
    error?: string;
}

export interface SingleGroupResponse {
    data: Group;
    error?: string;
}

export interface GroupEntriesResponse {
    data: VaultEntry[];
    error?: string;
}

export interface GroupEntriesCountResponse {
    data: number;
    error?: string;
}
// !SECTION: Types
