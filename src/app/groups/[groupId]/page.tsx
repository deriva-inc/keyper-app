'use client';

import { useDataStore } from '@/lib/data-store';
import { Group, TOP_NAV_LINKS, VaultEntry } from '@/lib/types/model';
import useUIStore from '@/lib/ui-store';
import {
    getEnergyIllustrationPath,
    groupCategories,
    groupProviders
} from '@/lib/utils';
import {
    fetchGroupByIdFromNetwork,
    fetchGroupEntriesFromNetwork
} from '@/services/group/network';
import DeleteGroupDialog from '@/src/app/groups/[groupId]/DeleteGroupDialog';
import GroupDetailsEntryCard from '@/src/app/groups/[groupId]/GroupDetailsEntryCard';
import UpdateGroupDetailsSheet from '@/src/app/groups/[groupId]/UpdateGroupDetailsSheet';
import Header from '@/src/components/blocks/header';
import AppSidebar from '@/src/components/ui/app-sidebar';
import { format } from 'date-fns';
import {
    Badge,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
    ClientSideError,
    EmptyState,
    ErrorState,
    LoadingState,
    logger,
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SidebarProvider,
    Text,
    TextVariant,
    UI_STATE_ENUM,
    useElementa
} from 'get-elementa-ui';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

/**
 * This function renders the GroupDetailsPage component which shows the details of a group.
 *
 * @author Aayush Goyal
 * @created 2026-16-12
 */
export default function GroupDetailsPage() {
    // SECTION: Constants and Variables
    const { energy } = useElementa();
    const pathname = usePathname();
    const router = useRouter();
    const actions = useUIStore((state) => state.actions);
    const profiles = useDataStore((state) => state.profiles);
    // !SECTION: Constants and Variables

    // SECTION: States
    const [uiState, setUIState] = useState<UI_STATE_ENUM>(
        UI_STATE_ENUM.LOADING
    );
    const [groupDetails, setGroupDetails] = useState<Group | null>(null);
    const [groupEntries, setGroupEntries] = useState<VaultEntry[]>([]);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(6);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * Loads all group information and manages UI state.
     *
     * @param groupId - The ID of the group to fetch.
     */
    const loadGroupData = async (groupId: string) => {
        setUIState(UI_STATE_ENUM.LOADING);
        try {
            const [detailsRes, entriesRes] = await Promise.all([
                fetchGroupByIdFromNetwork(groupId),
                fetchGroupEntriesFromNetwork(groupId)
            ]);
            if (
                detailsRes instanceof ClientSideError ||
                entriesRes instanceof ClientSideError
            ) {
                setUIState(UI_STATE_ENUM.ERROR);
                return;
            }
            setGroupDetails(detailsRes.data);
            setGroupEntries(entriesRes.data || []);
            setCurrentPage(1);
            setUIState(UI_STATE_ENUM.SUCCESS);
        } catch (error) {
            logger.error('Failed to load group data:', error);
            setUIState(UI_STATE_ENUM.ERROR);
        }
    };
    // !SECTION: API Queries

    // SECTION: Side Effects
    useEffect(() => {
        actions.setCurrentPage(TOP_NAV_LINKS.GROUPS);
    }, []);

    useEffect(() => {
        const groupId = pathname.split('/')[2];
        if (groupId) {
            loadGroupData(groupId);
        } else {
            router.push('/groups');
        }
    }, [pathname]);
    // !SECTION: Side Effects

    // SECTION: Helpers
    const totalPages = Math.max(1, Math.ceil(groupEntries.length / pageSize));
    const paginatedEntries = groupEntries.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );
    // !SECTION: Helpers

    // SECTION: UI
    return (
        <div className="bg-bg-base-primary min-h-screen transition-colors duration-300">
            <SidebarProvider>
                <AppSidebar />
                <div className="w-full pb-8">
                    <Header />
                    <div className="px-4 sm:px-8">
                        {uiState === UI_STATE_ENUM.LOADING ? (
                            <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center py-6">
                                <LoadingState
                                    text="Loading group details..."
                                    illustration={getEnergyIllustrationPath(
                                        'loading-state',
                                        energy
                                    )}
                                />
                            </div>
                        ) : uiState === UI_STATE_ENUM.ERROR ? (
                            <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center py-6">
                                <ErrorState
                                    heading="Group Not Found"
                                    text="Failed to load group details or entries."
                                    primaryButtonOptions={{
                                        text: 'Retry',
                                        onClick: () => {
                                            const groupId =
                                                pathname.split('/')[2];
                                            if (groupId) {
                                                loadGroupData(groupId);
                                            }
                                        }
                                    }}
                                    secondaryButtonOptions={{
                                        text: 'Go to Groups',
                                        onClick: () => router.push('/groups')
                                    }}
                                    illustration={getEnergyIllustrationPath(
                                        'error-state',
                                        energy
                                    )}
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col gap-6 py-4">
                                <Breadcrumb>
                                    <BreadcrumbList>
                                        <BreadcrumbLink asChild>
                                            <Link href="/groups">Groups</Link>
                                        </BreadcrumbLink>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {groupDetails?.name}
                                        </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>

                                {/* Responsive Header Section */}
                                <div className="bg-bg-raised-primary flex flex-col justify-between gap-6 rounded-2xl p-6 shadow-md sm:flex-row sm:items-center">
                                    <div className="flex min-w-0 flex-col gap-3">
                                        <div className="flex items-center gap-4 sm:gap-5">
                                            <div className="bg-bg-base-accent-primary flex size-16 shrink-0 items-center justify-center rounded-2xl p-3">
                                                <Image
                                                    src={
                                                        groupDetails?.type ===
                                                        'category'
                                                            ? groupCategories.find(
                                                                  (category) =>
                                                                      category.id ===
                                                                      groupDetails?.icon
                                                              )?.icon || ''
                                                            : groupProviders.find(
                                                                  (provider) =>
                                                                      provider.id ===
                                                                      groupDetails?.icon
                                                              )?.icon || ''
                                                    }
                                                    alt={
                                                        groupDetails?.name ||
                                                        'Group'
                                                    }
                                                    height={44}
                                                    width={44}
                                                    className="size-11 object-contain"
                                                />
                                            </div>
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-bg-base-accent-secondary"
                                                    >
                                                        {groupDetails?.type
                                                            ? groupDetails.type
                                                                  .charAt(0)
                                                                  .toUpperCase() +
                                                              groupDetails.type.slice(
                                                                  1
                                                              )
                                                            : 'Group'}
                                                    </Badge>
                                                    {groupDetails?.isArchived && (
                                                        <Badge variant="warning">
                                                            Archived
                                                        </Badge>
                                                    )}
                                                </div>
                                                <Text
                                                    variant={TextVariant.H2}
                                                    className="font-heading text-text-primary truncate font-bold"
                                                >
                                                    {groupDetails?.name}
                                                </Text>
                                                {groupDetails?.description && (
                                                    <Text
                                                        variant={
                                                            TextVariant.Body
                                                        }
                                                        className="text-text-tertiary hidden sm:block"
                                                    >
                                                        {
                                                            groupDetails.description
                                                        }
                                                    </Text>
                                                )}
                                            </div>
                                        </div>
                                        {groupDetails?.description && (
                                            <Text
                                                variant={TextVariant.Body}
                                                className="text-text-tertiary sm:hidden"
                                            >
                                                {groupDetails.description}
                                            </Text>
                                        )}
                                    </div>
                                    {!isEmpty(groupDetails) && (
                                        <div className="flex items-center gap-2 self-start sm:self-center">
                                            <UpdateGroupDetailsSheet
                                                groupDetails={groupDetails!}
                                                updateGroupDetails={
                                                    setGroupDetails
                                                }
                                            />
                                            <DeleteGroupDialog
                                                groupDetails={groupDetails!}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Responsive Metadata Strip (TODO.md Item 16) */}
                                {groupDetails && (
                                    <div className="bg-bg-raised-primary grid grid-cols-2 gap-4 rounded-2xl p-5 shadow-md sm:grid-cols-4">
                                        <div>
                                            <Text
                                                variant={TextVariant.Caption}
                                                className="text-text-tertiary"
                                            >
                                                Created At
                                            </Text>
                                            <Text
                                                variant={TextVariant.Button}
                                                className="text-text-primary mt-1 block"
                                            >
                                                {format(
                                                    new Date(
                                                        groupDetails.createdAt
                                                    ),
                                                    'PPP'
                                                )}
                                            </Text>
                                        </div>
                                        <div>
                                            <Text
                                                variant={TextVariant.Caption}
                                                className="text-text-tertiary"
                                            >
                                                Updated At
                                            </Text>
                                            <Text
                                                variant={TextVariant.Button}
                                                className="text-text-primary mt-1 block"
                                            >
                                                {format(
                                                    new Date(
                                                        groupDetails.updatedAt
                                                    ),
                                                    'PPP'
                                                )}
                                            </Text>
                                        </div>
                                        <div>
                                            <Text
                                                variant={TextVariant.Caption}
                                                className="text-text-tertiary"
                                            >
                                                Assigned Profile
                                            </Text>
                                            <Text
                                                variant={TextVariant.Button}
                                                className="text-text-primary mt-1 block truncate"
                                            >
                                                {profiles.find(
                                                    (profile) =>
                                                        profile.id ===
                                                        groupDetails.profileId
                                                )?.name || 'Default'}
                                            </Text>
                                        </div>
                                        <div>
                                            <Text
                                                variant={TextVariant.Caption}
                                                className="text-text-tertiary"
                                            >
                                                Total Credentials
                                            </Text>
                                            <Text
                                                variant={TextVariant.Button}
                                                className="text-text-primary mt-1 block font-mono"
                                            >
                                                {groupEntries.length}{' '}
                                                {groupEntries.length === 1
                                                    ? 'entry'
                                                    : 'entries'}
                                            </Text>
                                        </div>
                                    </div>
                                )}

                                {/* Entry Cards Section */}
                                <div className="mt-4 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <Text
                                            variant={TextVariant.H4}
                                            className="font-heading text-text-secondary font-semibold"
                                        >
                                            Vault Entries ({groupEntries.length}
                                            )
                                        </Text>
                                    </div>

                                    {groupEntries.length === 0 ? (
                                        <EmptyState
                                            heading="No Entries in Group"
                                            text="This group currently holds no vault credentials."
                                            primaryButtonOptions={{
                                                text: 'Go to Vault',
                                                onClick: () =>
                                                    router.push('/vault')
                                            }}
                                        />
                                    ) : (
                                        <>
                                            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                                                {paginatedEntries.map(
                                                    (
                                                        groupEntry,
                                                        idx: number
                                                    ) => (
                                                        <GroupDetailsEntryCard
                                                            key={groupEntry.id}
                                                            groupEntry={
                                                                groupEntry
                                                            }
                                                            index={idx}
                                                        />
                                                    )
                                                )}
                                            </div>

                                            {/* Pagination and Items per Page (TODO.md Item 12) */}
                                            <div className="flex flex-col items-center justify-between gap-4 py-3 sm:flex-row">
                                                <div className="flex items-center gap-3">
                                                    <Text
                                                        variant={
                                                            TextVariant.Caption
                                                        }
                                                        className="text-text-tertiary"
                                                    >
                                                        Showing{' '}
                                                        {(currentPage - 1) *
                                                            pageSize +
                                                            1}
                                                        –
                                                        {Math.min(
                                                            currentPage *
                                                                pageSize,
                                                            groupEntries.length
                                                        )}{' '}
                                                        of {groupEntries.length}{' '}
                                                        entries
                                                    </Text>
                                                    <div className="flex items-center gap-2">
                                                        <Text
                                                            variant={
                                                                TextVariant.Caption
                                                            }
                                                            className="text-text-tertiary"
                                                        >
                                                            Per page:
                                                        </Text>
                                                        <Select
                                                            value={String(
                                                                pageSize
                                                            )}
                                                            onValueChange={(
                                                                val
                                                            ) => {
                                                                setPageSize(
                                                                    Number(val)
                                                                );
                                                                setCurrentPage(
                                                                    1
                                                                );
                                                            }}
                                                        >
                                                            <SelectTrigger className="h-8 w-18 text-xs">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="6">
                                                                    6
                                                                </SelectItem>
                                                                <SelectItem value="12">
                                                                    12
                                                                </SelectItem>
                                                                <SelectItem value="24">
                                                                    24
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                {totalPages > 1 && (
                                                    <Pagination className="mx-0 w-auto justify-end">
                                                        <PaginationContent>
                                                            <PaginationItem>
                                                                <PaginationPrevious
                                                                    onClick={(
                                                                        e
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        if (
                                                                            currentPage >
                                                                            1
                                                                        ) {
                                                                            setCurrentPage(
                                                                                currentPage -
                                                                                    1
                                                                            );
                                                                        }
                                                                    }}
                                                                    className={
                                                                        currentPage ===
                                                                        1
                                                                            ? 'pointer-events-none opacity-50'
                                                                            : 'cursor-pointer'
                                                                    }
                                                                />
                                                            </PaginationItem>
                                                            {Array.from(
                                                                {
                                                                    length: totalPages
                                                                },
                                                                (_, i) => i + 1
                                                            )
                                                                .filter(
                                                                    (p) =>
                                                                        p ===
                                                                            1 ||
                                                                        p ===
                                                                            totalPages ||
                                                                        Math.abs(
                                                                            p -
                                                                                currentPage
                                                                        ) <= 1
                                                                )
                                                                .map(
                                                                    (
                                                                        p,
                                                                        idx,
                                                                        arr
                                                                    ) => (
                                                                        <React.Fragment
                                                                            key={
                                                                                p
                                                                            }
                                                                        >
                                                                            {idx >
                                                                                0 &&
                                                                                arr[
                                                                                    idx -
                                                                                        1
                                                                                ] !==
                                                                                    p -
                                                                                        1 && (
                                                                                    <PaginationItem>
                                                                                        <PaginationEllipsis />
                                                                                    </PaginationItem>
                                                                                )}
                                                                            <PaginationItem>
                                                                                <PaginationLink
                                                                                    isActive={
                                                                                        currentPage ===
                                                                                        p
                                                                                    }
                                                                                    onClick={(
                                                                                        e
                                                                                    ) => {
                                                                                        e.preventDefault();
                                                                                        setCurrentPage(
                                                                                            p
                                                                                        );
                                                                                    }}
                                                                                    className="cursor-pointer"
                                                                                >
                                                                                    {
                                                                                        p
                                                                                    }
                                                                                </PaginationLink>
                                                                            </PaginationItem>
                                                                        </React.Fragment>
                                                                    )
                                                                )}
                                                            <PaginationItem>
                                                                <PaginationNext
                                                                    onClick={(
                                                                        e
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        if (
                                                                            currentPage <
                                                                            totalPages
                                                                        ) {
                                                                            setCurrentPage(
                                                                                currentPage +
                                                                                    1
                                                                            );
                                                                        }
                                                                    }}
                                                                    className={
                                                                        currentPage ===
                                                                        totalPages
                                                                            ? 'pointer-events-none opacity-50'
                                                                            : 'cursor-pointer'
                                                                    }
                                                                />
                                                            </PaginationItem>
                                                        </PaginationContent>
                                                    </Pagination>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </SidebarProvider>
        </div>
    );
    // !SECTION: UI
}
