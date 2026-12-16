'use client';

import { Group } from '@/lib/types/model';
import { groupCategories, groupProviders } from '@/lib/utils';
import { fetchGroupEntriesCountFromNetwork } from '@/services/group/network';
import { Badge, ClientSideError, Text, TextVariant } from 'get-elementa-ui';
import { motion } from 'motion/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * This function renders the Group Card to display basic information about a
 * user group on the Groups page.
 *
 * @author Aayush Goyal
 * @created 2026-12-16
 */
export default function GroupCard({
    group,
    index
}: {
    group: Group;
    index: number;
}) {
    // SECTION: Constants and Variables
    const router = useRouter();
    // !SECTION: Constants and Variables

    // SECTION: States
    const [entriesCount, setEntriesCount] = useState(0);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * This function fetches the vault entries count for the group.
     */
    const fetchEntriesCount = async (): Promise<void> => {
        const res = await fetchGroupEntriesCountFromNetwork(group.id);
        setEntriesCount(res instanceof ClientSideError ? 0 : res.data || 0);
    };
    // !SECTION API Queries

    // SECTION: Event Handlers
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        fetchEntriesCount();
    }, []);
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <motion.div
            className="bg-bg-raised-primary flex h-72 w-full cursor-pointer flex-col justify-between rounded-xl p-6 shadow-sm transition-shadow hover:shadow-md active:scale-95"
            key={group.id}
            role="button"
            onClick={() => router.push(`/groups/${group.id}`)}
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
                    <div className="bg-bg-base-accent-primary rounded-md p-2">
                        <Image
                            src={
                                group.type === 'category'
                                    ? groupCategories.find(
                                          (category) =>
                                              category.id === group.icon
                                      )?.icon
                                    : groupProviders.find(
                                          (provider) =>
                                              provider.id === group.icon
                                      )?.icon
                            }
                            alt={group.name}
                            height={24}
                            width={24}
                        />
                    </div>
                    <div className="flex items-center gap-1">
                        <motion.div
                            initial={{ opacity: 0, x: 4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Badge
                                variant="secondary"
                                className="bg-bg-base-accent-secondary"
                            >
                                {group.type.substring(0, 1).toUpperCase() +
                                    group.type.substring(1)}
                            </Badge>
                        </motion.div>
                        {group.isArchived && (
                            <motion.div
                                initial={{ opacity: 0, x: 4 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <Badge variant="warning">Archived</Badge>
                            </motion.div>
                        )}
                    </div>
                </div>
                <div className="flex flex-col gap-1">
                    <Text
                        variant={TextVariant.H3}
                        color="text-text-accent-primary"
                    >
                        {group.name}
                    </Text>
                    <Text className="text-text-secondary line-clamp-2">
                        {group.description}
                    </Text>
                </div>
            </div>
            <div className="mt-auto flex items-center gap-8 pt-4">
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
