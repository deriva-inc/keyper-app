'use client';

import { useDataStore } from '@/lib/data-store';
import useUIStore from '@/lib/ui-store';
import { TOP_NAV_LINKS } from '@/lib/utils';
import CreateNewProfileSheet from '@/src/app/profiles/CreateNewProfileSheet';
import ProfileCard from '@/src/app/profiles/ProfileCard';
import Header from '@/src/components/blocks/header';
import AppSidebar from '@/src/components/ui/app-sidebar';
import {
    EmptyState,
    SidebarProvider,
    Text,
    TextVariant
} from 'get-elementa-ui';
import { isEmpty } from 'lodash';
import { useEffect, useState } from 'react';

/**
 * This function renders the Profiles page of the app.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function ProfilesPage() {
    // SECTION: Constants and Variables
    const actions = useUIStore((state) => state.actions);
    const profiles = useDataStore((state) => state.profiles);
    // !SECTION: Constants and Variables

    // SECTION: States
    const [isCreateNewProfileSheetOpen, setIsCreateNewProfileSheetOpen] =
        useState(false);
    // !SECTION: States

    // SECTION: API Queries
    // !SECTION API Queries

    // SECTION: Event Handlers
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        actions.setCurrentPage(
            TOP_NAV_LINKS.find((link) => link.id === 'profiles')?.id || ''
        );
    }, []);
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <div className="bg-bg-base-primary min-h-screen transition-colors duration-300">
            <SidebarProvider>
                <AppSidebar />
                <div className="w-full pb-8">
                    <Header />
                    {isEmpty(profiles) ? (
                        <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-6">
                            <EmptyState
                                heading="Oh this is a mixed bag."
                                text="You like to keep things a little unpredictable."
                                primaryButtonOptions={{
                                    text: 'Create New Profile',
                                    onClick: () => {
                                        setIsCreateNewProfileSheetOpen(true);
                                    }
                                }}
                            />
                            <CreateNewProfileSheet
                                isCreateNewProfileSheetOpen={
                                    isCreateNewProfileSheetOpen
                                }
                                setIsCreateNewProfileSheetOpen={
                                    setIsCreateNewProfileSheetOpen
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
                                    Profiles
                                </Text>
                                <Text variant={TextVariant.H5}>
                                    Each profile is separated for better
                                    organization of related groups and vault
                                    entries.
                                </Text>
                            </div>
                            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                                <CreateNewProfileSheet
                                    isCreateNewProfileSheetOpen={
                                        isCreateNewProfileSheetOpen
                                    }
                                    setIsCreateNewProfileSheetOpen={
                                        setIsCreateNewProfileSheetOpen
                                    }
                                />
                                {profiles.map((profile, idx) => (
                                    <ProfileCard
                                        key={profile.id}
                                        profile={profile}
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
