'use client';

import { useDataStore } from '@/lib/data-store';
import { Group, Profile, TOP_NAV_LINKS, VaultEntry } from '@/lib/types/model';
import useUIStore from '@/lib/ui-store';
import {
    entryTypeIcons,
    formatKey,
    getEnergyIllustrationPath,
    groupCategories,
    groupProviders,
    profileIcons
} from '@/lib/utils';
import { fetchGroupEntriesCountFromNetwork } from '@/services/group/network';
import {
    fetchProfileByIdFromNetwork,
    fetchProfileEntriesFromNetwork,
    fetchProfileGroupsFromNetwork
} from '@/services/profile/network';
import DeleteProfileDialog from '@/src/app/profiles/[profileId]/DeleteProfileDialog';
import UpdateProfileDetailsSheet from '@/src/app/profiles/[profileId]/UpdateProfileDetailsSheet';
import Header from '@/src/components/blocks/header';
import AppSidebar from '@/src/components/ui/app-sidebar';
import {
    Badge,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
    Button,
    ClientSideError,
    ErrorState,
    LoadingState,
    logger,
    SidebarProvider,
    Text,
    TextVariant,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    UI_STATE_ENUM,
    useElementa
} from 'get-elementa-ui';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the SingleProfilePage component which shows the details of a profile.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function SingleProfilePage() {
    // SECTION: Constants and Variables
    const { energy } = useElementa();
    const pathname = usePathname();
    const router = useRouter();
    const actions = useUIStore((state) => state.actions);
    const dataActions = useDataStore((state) => state.actions);
    const activeProfile = useDataStore((state) => state.activeProfile);
    // !SECTION: Constants and Variables

    // SECTION: States
    const [uiState, setUIState] = useState<UI_STATE_ENUM>(
        UI_STATE_ENUM.LOADING
    );
    const [profileDetails, setProfileDetails] = useState<Profile | null>(null);
    const [profileGroups, setProfileGroups] = useState<Group[]>([]);
    const [profileGroupEntriesCount, setProfileGroupEntriesCount] = useState<
        { groupId: string; entriesCount: number }[]
    >([]);
    const [profileVaultEntries, setProfileVaultEntries] = useState<
        VaultEntry[]
    >([]);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * This function fetches a single profile details from the server.
     *
     * @param profileId - The ID of the profile to fetch details for.
     */
    /**
     * Loads all profile data in parallel and manages UI state.
     *
     * @param profileId - The ID of the profile to fetch data for.
     */
    const loadProfileData = async (profileId: string) => {
        setUIState(UI_STATE_ENUM.LOADING);
        try {
            const [detailsRes, groupsRes, entriesRes] = await Promise.all([
                fetchProfileByIdFromNetwork(profileId),
                fetchProfileGroupsFromNetwork(profileId),
                fetchProfileEntriesFromNetwork(profileId)
            ]);
            if (
                detailsRes instanceof ClientSideError ||
                groupsRes instanceof ClientSideError ||
                entriesRes instanceof ClientSideError
            ) {
                setUIState(UI_STATE_ENUM.ERROR);
                return;
            }
            setProfileDetails(detailsRes.data);
            setProfileGroups(groupsRes.data || []);
            setProfileVaultEntries(entriesRes.data || []);
            setUIState(UI_STATE_ENUM.IDLE);
        } catch (error) {
            logger.error('Failed to load profile data:', error);
            setUIState(UI_STATE_ENUM.ERROR);
        }
    };

    /**
     * Fetches entry counts for all groups under this profile.
     */
    const fetchProfileGroupsEntriesCount = async () => {
        await Promise.all(
            profileGroups.map(async (group) => {
                const countRes = await fetchGroupEntriesCountFromNetwork(
                    group.id
                );
                if (countRes instanceof ClientSideError) return;
                const countValue = countRes.data ?? 0;
                setProfileGroupEntriesCount((prev) => {
                    const existing = prev.find(
                        (count) => count.groupId === group.id
                    );
                    if (existing) {
                        return prev.map((count) =>
                            count.groupId === group.id
                                ? { ...count, entriesCount: countValue }
                                : count
                        );
                    }
                    return [
                        ...prev,
                        { groupId: group.id, entriesCount: countValue }
                    ];
                });
            })
        );
    };
    // !SECTION API Queries

    // SECTION: Event Handlers
    /**
     * This function handles the selection of a user profile by setting it as the active profile in the global state.
     */
    const handleSelectProfile = (profile: Profile | null) => {
        if (profile) {
            dataActions.setActiveProfile(profile);
            toast.success(`Profile [${profile.name}] selected as active!`);
        } else {
            toast.error('Failed to select profile. Please try again.');
        }
    };
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        actions.setCurrentPage(TOP_NAV_LINKS.PROFILES);

        const profileIdFromPath = pathname.split('/')[2];
        if (profileIdFromPath) {
            loadProfileData(profileIdFromPath);
        } else {
            router.push('/profiles');
        }
    }, [pathname]);

    useEffect(() => {
        if (!isEmpty(profileGroups)) {
            fetchProfileGroupsEntriesCount();
        }
    }, [profileGroups]);
    // !SECTION: Side Effects

    // SECTION: UI
    const isCurrentActive = activeProfile?.id === profileDetails?.id;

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
                                    text="Loading profile details..."
                                    illustration={getEnergyIllustrationPath(
                                        'loading-state',
                                        energy
                                    )}
                                />
                            </div>
                        ) : uiState === UI_STATE_ENUM.ERROR ? (
                            <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center py-6">
                                <ErrorState
                                    heading="Unable to Load Profile"
                                    text="We couldn't load this profile. Please try again."
                                    primaryButtonOptions={{
                                        text: 'Retry',
                                        onClick: () => {
                                            const profileIdFromPath =
                                                pathname.split('/')[2];
                                            if (profileIdFromPath) {
                                                loadProfileData(
                                                    profileIdFromPath
                                                );
                                            }
                                        }
                                    }}
                                    secondaryButtonOptions={{
                                        text: 'Go to Profiles',
                                        onClick: () => router.push('/profiles')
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
                                            <Link href="/profiles">
                                                Profiles
                                            </Link>
                                        </BreadcrumbLink>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {profileDetails?.name}
                                        </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>

                                {/* Responsive Header Section (TODO.md Item 18) */}
                                <div className="bg-bg-raised-primary flex flex-col justify-between gap-6 rounded-2xl p-6 shadow-md sm:flex-row sm:items-center">
                                    <div className="flex min-w-0 flex-col gap-3">
                                        <div className="flex items-center gap-4 sm:gap-5">
                                            {(() => {
                                                const iconObj =
                                                    profileIcons.find(
                                                        (icon) =>
                                                            icon.id ===
                                                            profileDetails?.icon
                                                    );
                                                if (iconObj && iconObj.icon) {
                                                    const IconComponent =
                                                        iconObj.icon;
                                                    return (
                                                        <div className="bg-bg-base-accent-primary flex size-16 shrink-0 items-center justify-center rounded-2xl p-3">
                                                            <IconComponent
                                                                height={44}
                                                                width={44}
                                                                stroke={0}
                                                                className="text-text-accent-primary"
                                                            />
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })()}
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <Text
                                                        variant={
                                                            TextVariant.Caption
                                                        }
                                                        className="text-text-tertiary font-semibold uppercase"
                                                    >
                                                        Vault Profile
                                                    </Text>
                                                    {isCurrentActive && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="bg-bg-active-fill-accent-primary text-text-accent-primary"
                                                        >
                                                            Active
                                                        </Badge>
                                                    )}
                                                    {profileDetails?.isArchived && (
                                                        <Badge variant="warning">
                                                            Archived
                                                        </Badge>
                                                    )}
                                                </div>
                                                <Text
                                                    variant={TextVariant.H2}
                                                    className="font-heading text-text-primary truncate font-bold"
                                                >
                                                    {profileDetails?.name}
                                                </Text>
                                                {profileDetails?.description && (
                                                    <Text
                                                        variant={
                                                            TextVariant.Body
                                                        }
                                                        className="text-text-tertiary hidden sm:block"
                                                    >
                                                        {
                                                            profileDetails.description
                                                        }
                                                    </Text>
                                                )}
                                            </div>
                                        </div>
                                        {profileDetails?.description && (
                                            <Text
                                                variant={TextVariant.Body}
                                                className="text-text-tertiary sm:hidden"
                                            >
                                                {profileDetails.description}
                                            </Text>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 self-start sm:self-center">
                                        <Button
                                            variant={
                                                isCurrentActive
                                                    ? 'secondary'
                                                    : 'default'
                                            }
                                            onClick={() =>
                                                handleSelectProfile(
                                                    profileDetails
                                                )
                                            }
                                        >
                                            {isCurrentActive
                                                ? 'Current Active'
                                                : 'Select Profile'}
                                        </Button>
                                        {!isEmpty(profileDetails) && (
                                            <UpdateProfileDetailsSheet
                                                profileDetails={profileDetails!}
                                                updateProfileDetails={
                                                    setProfileDetails
                                                }
                                            />
                                        )}
                                        <DeleteProfileDialog
                                            profileId={profileDetails?.id || ''}
                                        />
                                    </div>
                                </div>

                                {/* Responsive Two-Column Details Grid */}
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    {/* Groups in Profile */}
                                    <div className="bg-bg-raised-primary flex flex-col gap-4 rounded-2xl p-6 shadow-md">
                                        <div className="flex items-center justify-between pb-1">
                                            <Text
                                                variant={TextVariant.H4}
                                                className="font-heading text-text-primary font-semibold"
                                            >
                                                Profile Groups
                                            </Text>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    dataActions.setActiveProfile(
                                                        profileDetails
                                                    );
                                                    router.push('/groups');
                                                }}
                                            >
                                                <Text
                                                    variant={
                                                        TextVariant.Caption
                                                    }
                                                    className="text-text-accent-primary font-medium underline"
                                                >
                                                    {profileGroups.length}{' '}
                                                    Groups
                                                </Text>
                                            </Button>
                                        </div>
                                        {profileGroups.length === 0 ? (
                                            <Text
                                                variant={TextVariant.Body}
                                                className="text-text-tertiary py-4"
                                            >
                                                No groups created under this
                                                profile yet.
                                            </Text>
                                        ) : (
                                            <div className="divide-stroke-base-primary flex flex-col divide-y">
                                                {profileGroups.map((group) => (
                                                    <div
                                                        key={group.id}
                                                        className="flex items-center justify-between py-3"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <Image
                                                                src={
                                                                    group.type ===
                                                                    'category'
                                                                        ? groupCategories.find(
                                                                              (
                                                                                  category
                                                                              ) =>
                                                                                  category.id ===
                                                                                  group.icon
                                                                          )
                                                                              ?.icon ||
                                                                          ''
                                                                        : groupProviders.find(
                                                                              (
                                                                                  provider
                                                                              ) =>
                                                                                  provider.id ===
                                                                                  group.icon
                                                                          )
                                                                              ?.icon ||
                                                                          ''
                                                                }
                                                                alt={group.name}
                                                                height={24}
                                                                width={24}
                                                                className="size-6 object-contain"
                                                            />
                                                            <Text
                                                                variant={
                                                                    TextVariant.Body
                                                                }
                                                                className="text-text-primary truncate font-medium"
                                                            >
                                                                {group.name}
                                                            </Text>
                                                            <Badge
                                                                variant="outline"
                                                                className="hidden text-xs sm:inline-flex"
                                                            >
                                                                {group.type
                                                                    .charAt(0)
                                                                    .toUpperCase() +
                                                                    group.type.slice(
                                                                        1
                                                                    )}
                                                            </Badge>
                                                        </div>
                                                        <div className="bg-bg-base-accent-secondary text-text-accent-secondary shrink-0 rounded-full px-3 py-1 font-mono text-xs font-medium">
                                                            {profileGroupEntriesCount.find(
                                                                (c) =>
                                                                    c.groupId ===
                                                                    group.id
                                                            )?.entriesCount ??
                                                                0}{' '}
                                                            entries
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Vault Entries in Profile */}
                                    <div className="bg-bg-raised-primary flex flex-col gap-4 rounded-2xl p-6 shadow-md">
                                        <div className="flex items-center justify-between pb-1">
                                            <Text
                                                variant={TextVariant.H4}
                                                className="font-heading text-text-primary font-semibold"
                                            >
                                                Vault Entries
                                            </Text>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    dataActions.setActiveProfile(
                                                        profileDetails
                                                    );
                                                    router.push('/vault');
                                                }}
                                            >
                                                <Text
                                                    variant={
                                                        TextVariant.Caption
                                                    }
                                                    className="text-text-accent-primary font-medium underline"
                                                >
                                                    {profileVaultEntries.length}{' '}
                                                    Entries
                                                </Text>
                                            </Button>
                                        </div>
                                        {profileVaultEntries.length === 0 ? (
                                            <Text
                                                variant={TextVariant.Body}
                                                className="text-text-tertiary py-4"
                                            >
                                                No vault entries stored in this
                                                profile yet.
                                            </Text>
                                        ) : (
                                            <div className="divide-stroke-base-primary flex flex-col divide-y">
                                                {profileVaultEntries
                                                    .slice(0, 6)
                                                    .map((entry) => (
                                                        <div
                                                            key={entry.id}
                                                            className="flex items-center justify-between py-3"
                                                        >
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                {entry.icon ? (
                                                                    <img
                                                                        height={
                                                                            24
                                                                        }
                                                                        width={
                                                                            24
                                                                        }
                                                                        src={
                                                                            entry.icon
                                                                        }
                                                                        alt={
                                                                            entry.name
                                                                        }
                                                                        className="size-6 rounded object-contain"
                                                                    />
                                                                ) : (
                                                                    <div className="bg-bg-base-accent-primary text-text-accent-primary flex size-6 items-center justify-center rounded text-xs font-bold uppercase">
                                                                        {entry.name.substring(
                                                                            0,
                                                                            2
                                                                        )}
                                                                    </div>
                                                                )}
                                                                <Text
                                                                    variant={
                                                                        TextVariant.Body
                                                                    }
                                                                    className="text-text-primary truncate font-medium"
                                                                >
                                                                    {entry.name}
                                                                </Text>
                                                            </div>
                                                            {(() => {
                                                                const iconObj =
                                                                    entryTypeIcons.find(
                                                                        (
                                                                            icon
                                                                        ) =>
                                                                            icon.type ===
                                                                            entry.type
                                                                    );
                                                                if (
                                                                    iconObj &&
                                                                    iconObj.icon
                                                                ) {
                                                                    const IconComponent =
                                                                        iconObj.icon;
                                                                    return (
                                                                        <Tooltip>
                                                                            <TooltipTrigger
                                                                                asChild
                                                                            >
                                                                                <div className="bg-bg-base-accent-secondary text-text-accent-secondary flex size-7 items-center justify-center rounded-lg">
                                                                                    <IconComponent
                                                                                        height={
                                                                                            16
                                                                                        }
                                                                                        width={
                                                                                            16
                                                                                        }
                                                                                        stroke={
                                                                                            0
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>
                                                                                <Text>
                                                                                    {formatKey(
                                                                                        entry.type
                                                                                    )}
                                                                                </Text>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    );
                                                                }
                                                                return null;
                                                            })()}
                                                        </div>
                                                    ))}
                                            </div>
                                        )}
                                    </div>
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
