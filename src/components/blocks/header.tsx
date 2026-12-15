'use client';

import { useDataStore } from '@/lib/data-store';
import { profileIcons } from '@/lib/utils';
import { fetchProfilesFromNetwork } from '@/services/profile/network';
import { Search } from 'elementa-icons';
import {
    ClientSideError,
    EnergySwitcher,
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    logger,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Text,
    ThemeSwitcher,
    useElementa
} from 'get-elementa-ui';
import { isEmpty } from 'lodash';
import Link from 'next/link';
import { useEffect } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the Header component of the app.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function Header() {
    // SECTION: Constants and Variables
    const { energy } = useElementa();
    const activeProfile = useDataStore((state) => state.activeProfile);
    const profiles = useDataStore((state) => state.profiles);
    const dataActions = useDataStore((state) => state.actions);
    // !SECTION: Constants and Variables

    // SECTION: API Queries
    /**
     * Fetches the user profiles from the server and updates the data store.
     */
    const fetchUserProfiles = async () => {
        const res = await fetchProfilesFromNetwork();
        if (res instanceof ClientSideError) {
            logger.error('Failed to fetch user profiles:', res.message);
            toast.error('Failed to fetch user profiles. Please try again.');
            return;
        }

        dataActions.setProfiles(res.data || []);
        if (!activeProfile && res.data?.length) {
            dataActions.setActiveProfile(res.data[0]);
        }
    };
    // !SECTION: API Queries

    // SECTION: Event Handlers
    /**
     * Sets the active profile based on the selected profile ID.
     */
    const handleSetActiveProfile = (profileId: string): void => {
        const selectedProfile =
            profiles.find((profile) => profile.id === profileId) || null;
        dataActions.setActiveProfile(selectedProfile);
    };
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    useEffect(() => {
        if (!activeProfile || isEmpty(profiles)) {
            fetchUserProfiles();
        }
    }, []);
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <header className="bg-bg-flat-primary sticky top-0 z-20 flex h-16 items-center justify-between gap-2 px-4 shadow-sm sm:gap-3 sm:px-8">
            {/* Left: Mobile Energy Logo + Center/Left Search */}
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                <Link
                    href="/dashboard"
                    className="flex shrink-0 items-center gap-2 md:hidden"
                    aria-label="Keyper Dashboard"
                >
                    <img
                        src={
                            energy
                                ? `/icons/logo-small-${energy}.svg`
                                : '/icons/logo-small-dusk-bloom.svg'
                        }
                        alt="Keyper"
                        className="size-8 shrink-0"
                    />
                </Link>

                <InputGroup
                    className={`flex w-full max-w-45 sm:mx-0 sm:max-w-xs lg:max-w-sm ${
                        isEmpty(profiles) ? 'ml-auto' : 'mx-auto'
                    }`}
                >
                    <InputGroupInput
                        id="inline-start-input"
                        placeholder="Search vault..."
                    />
                    <InputGroupAddon align="inline-start">
                        <Search className="text-text-tertiary size-4" />
                    </InputGroupAddon>
                </InputGroup>
            </div>

            {/* Right: Active Profile Selector, Energy & Theme Switchers (hidden on < 640px; available in Settings) */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {!isEmpty(profiles) && (
                    <Select
                        value={
                            activeProfile ? activeProfile.id : profiles[0].id
                        }
                        onValueChange={(value) => handleSetActiveProfile(value)}
                    >
                        <SelectTrigger className="border-stroke-flat-primary bg-bg-base-primary h-9 w-auto max-w-[120px] sm:max-w-50">
                            <SelectValue placeholder="Profile" />
                        </SelectTrigger>
                        <SelectContent>
                            {profiles.map((profile) => (
                                <SelectItem
                                    key={profile.id}
                                    value={profile.id}
                                    className="my-1 flex items-center gap-2 px-2 py-1.5"
                                >
                                    {(() => {
                                        const iconObj = profileIcons.find(
                                            (icon) => icon.id === profile.icon
                                        );
                                        if (iconObj && iconObj.icon) {
                                            const IconComponent = iconObj.icon;
                                            return (
                                                <IconComponent
                                                    height={18}
                                                    width={18}
                                                    stroke={0}
                                                    className="text-text-primary mr-2"
                                                />
                                            );
                                        }
                                        return null;
                                    })()}
                                    <Text className="truncate">
                                        {profile.name}
                                    </Text>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
                <div className="hidden items-center gap-2 sm:flex [&_div.hidden]:flex! [&_div.hidden]:flex-col!">
                    <EnergySwitcher />
                    <ThemeSwitcher />
                </div>
            </div>
        </header>
    );
    // !SECTION: UI
}
