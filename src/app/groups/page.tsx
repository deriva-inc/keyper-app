'use client';

import { useDataStore } from '@/lib/data-store';
import { Group, TOP_NAV_LINKS } from '@/lib/types/model';
import useUIStore from '@/lib/ui-store';
import { getEnergyIllustrationPath } from '@/lib/utils';
import { fetchGroupsFromNetwork } from '@/services/group/network';
import CreateNewGroupSheet from '@/src/app/groups/CreateNewGroupSheet';
import GroupCard from '@/src/app/groups/GroupCard';
import Header from '@/src/components/blocks/header';
import AppSidebar from '@/src/components/ui/app-sidebar';
import {
    ClientSideError,
    EmptyState,
    ErrorState,
    LoadingState,
    SidebarProvider,
    Text,
    TextVariant,
    UI_STATE_ENUM,
    useElementa
} from 'get-elementa-ui';
import { isEmpty } from 'lodash';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the Groups page on the app.
 *
 * @author Aayush Goyal
 * @created 2026-16-12
 */
export default function GroupsPage() {
    // SECTION: Constants and Variables
    const { energy } = useElementa();
    const actions = useUIStore((state) => state.actions);
    const dataActions = useDataStore((state) => state.actions);
    const activeProfile = useDataStore((state) => state.activeProfile);
    const groups = useDataStore((state) => state.groups);
    // !SECTION: Constants and Variables

    // SECTION: States
    const [uiState, setUIState] = useState<UI_STATE_ENUM>(
        UI_STATE_ENUM.LOADING
    );
    const [isCreateNewGroupSheetOpen, setIsCreateNewGroupSheetOpen] =
        useState(false);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * This function fetches the groups for a given user profile from the server.
     *
     * @param profileId - The ID of the profile for which to fetch groups.
     */
    const fetchGroupsForProfile = async (profileId: string) => {
        setUIState(UI_STATE_ENUM.LOADING);
        const res = await fetchGroupsFromNetwork(profileId);
        if (res instanceof ClientSideError) {
            setUIState(UI_STATE_ENUM.ERROR);
            return;
        }
        dataActions.setGroups(res.data || []);
        setUIState(UI_STATE_ENUM.SUCCESS);
    };
    // !SECTION API Queries

    // SECTION: Event Handlers
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        actions.setCurrentPage(TOP_NAV_LINKS.GROUPS);
    }, []);

    useEffect(() => {
        if (activeProfile) {
            fetchGroupsForProfile(activeProfile.id);
        } else {
            toast.info(
                'No active profile found. Please select one from top nav bar.'
            );
        }
    }, [activeProfile]);
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <div className="bg-bg-base-primary min-h-screen transition-colors duration-300">
            <SidebarProvider>
                <AppSidebar />
                <div className="w-full pb-8">
                    <Header />
                    {uiState === UI_STATE_ENUM.LOADING ? (
                        <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center py-6">
                            <LoadingState
                                text="Loading groups..."
                                illustration={getEnergyIllustrationPath(
                                    'loading-state',
                                    energy
                                )}
                            />
                        </div>
                    ) : uiState === UI_STATE_ENUM.ERROR ? (
                        <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center py-6">
                            <ErrorState
                                heading="Unable to Load Groups"
                                text="An error occurred while loading your groups."
                                primaryButtonOptions={{
                                    text: 'Retry',
                                    onClick: () => {
                                        if (activeProfile) {
                                            fetchGroupsForProfile(
                                                activeProfile.id
                                            );
                                        }
                                    }
                                }}
                                illustration={getEnergyIllustrationPath(
                                    'error-state',
                                    energy
                                )}
                            />
                        </div>
                    ) : isEmpty(groups) ? (
                        <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-6">
                            <EmptyState
                                heading="Things are empty here!"
                                text="There are no active groups in this profile. Start by creating one."
                                primaryButtonOptions={{
                                    text: 'Create New Group',
                                    onClick: () => {
                                        setIsCreateNewGroupSheetOpen(true);
                                    }
                                }}
                            />
                            <CreateNewGroupSheet
                                isCreateNewGroupSheetOpen={
                                    isCreateNewGroupSheetOpen
                                }
                                setIsCreateNewGroupSheetOpen={
                                    setIsCreateNewGroupSheetOpen
                                }
                                showTrigger={false}
                            />
                        </div>
                    ) : (
                        <div className="px-4 sm:px-8">
                            <div className="my-8">
                                <Text
                                    variant={TextVariant.H2}
                                    color="text-text-accent-primary"
                                >
                                    Groups
                                </Text>
                                <Text variant={TextVariant.H5}>
                                    Group your vault entries into different
                                    categories for easier management and
                                    organization.
                                </Text>
                            </div>
                            <div className="mt-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                                <CreateNewGroupSheet
                                    isCreateNewGroupSheetOpen={
                                        isCreateNewGroupSheetOpen
                                    }
                                    setIsCreateNewGroupSheetOpen={
                                        setIsCreateNewGroupSheetOpen
                                    }
                                />
                                {groups.map((group: Group, idx: number) => (
                                    <GroupCard
                                        key={group.id}
                                        group={group}
                                        index={idx}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </SidebarProvider>
        </div>
    );
    // !SECTION: UI
}
