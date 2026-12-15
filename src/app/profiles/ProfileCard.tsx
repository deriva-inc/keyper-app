'use client';

import { useDataStore } from '@/lib/data-store';
import { Profile } from '@/lib/types/model';
import { profileIcons } from '@/lib/utils';
import {
    fetchProfileEntriesCountFromNetwork,
    fetchProfileGroupsCountFromNetwork
} from '@/services/profile/network';
import { Badge, ClientSideError, Text, TextVariant } from 'get-elementa-ui';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * This function renders the Profile Card to display basic information about a
 * user profile on the Profiles page.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function ProfileCard({
    profile,
    index
}: {
    profile: Profile;
    index: number;
}) {
    // SECTION: Constants and Variables
    const activeProfile = useDataStore((state) => state.activeProfile);
    const router = useRouter();
    // !SECTION: Constants and Variables

    // SECTION: States
    const [entriesCount, setEntriesCount] = useState(0);
    const [groupsCount, setGroupsCount] = useState(0);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * This function fetches the groups count for the profile.
     */
    const fetchGroupsCount = async (): Promise<void> => {
        const res = await fetchProfileGroupsCountFromNetwork(profile.id);
        setGroupsCount(res instanceof ClientSideError ? 0 : res.data || 0);
    };

    /**
     * This function fetches the vault entries count for the profile.
     */
    const fetchEntriesCount = async (): Promise<void> => {
        const res = await fetchProfileEntriesCountFromNetwork(profile.id);
        setEntriesCount(res instanceof ClientSideError ? 0 : res.data || 0);
    };
    // !SECTION API Queries

    // SECTION: Event Handlers
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        fetchGroupsCount();
        fetchEntriesCount();
    }, []);
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <motion.div
            className="bg-bg-raised-primary flex h-72 w-full cursor-pointer flex-col justify-between rounded-xl p-6 shadow-sm transition-shadow hover:shadow-md active:scale-95"
            key={profile.id}
            role="button"
            onClick={() => router.push(`/profiles/${profile.id}`)}
            initial={{ scale: 0.98, y: 16, opacity: 0 }}
            animate={{
                scale: 1,
                y: 0,
                opacity: 1,
                transition: {
                    type: 'spring',
                    stiffness: 260,
                    damping: 22,
                    delay: Math.min(index * 0.05, 0.3)
                }
            }}
            whileHover={{ scale: 1.02 }}
        >
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                    {(() => {
                        const iconObj = profileIcons.find(
                            (icon) => icon.id === profile.icon
                        );
                        if (iconObj && iconObj.icon) {
                            const IconComponent = iconObj.icon;
                            return (
                                <div className="bg-bg-base-accent-primary rounded-md p-2">
                                    <IconComponent
                                        height={20}
                                        width={20}
                                        stroke={0}
                                        className="text-text-primary"
                                    />
                                </div>
                            );
                        }
                        return null;
                    })()}
                    {activeProfile && activeProfile.id === profile.id && (
                        <motion.div
                            initial={{ opacity: 0, x: 4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Badge className="bg-bg-base-accent-secondary">
                                Active
                            </Badge>
                        </motion.div>
                    )}
                    {profile.isArchived && (
                        <motion.div
                            initial={{ opacity: 0, x: 4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Badge variant="warning">Archived</Badge>
                        </motion.div>
                    )}
                </div>
                <div className="flex flex-col gap-1">
                    <Text
                        variant={TextVariant.H3}
                        color="text-text-accent-primary"
                    >
                        {profile.name}
                    </Text>
                    <Text className="text-text-secondary line-clamp-2">
                        {profile.description}
                    </Text>
                </div>
            </div>
            <div className="mt-auto flex items-center gap-8 pt-4">
                <div className="flex flex-col gap-0.5">
                    <Text color="text-text-secondary select-none">Groups</Text>
                    <Text className="font-bold select-none">{groupsCount}</Text>
                </div>
                <div className="flex flex-col gap-0.5">
                    <Text color="text-text-secondary select-none">Entries</Text>
                    <Text className="font-bold select-none">
                        {entriesCount}
                    </Text>
                </div>
            </div>
        </motion.div>
    );
    // !SECTION: UI
}
