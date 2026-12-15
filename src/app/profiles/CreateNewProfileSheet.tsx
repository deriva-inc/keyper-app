'use client';

import { useDataStore } from '@/lib/data-store';
import { profileIcons } from '@/lib/utils';
import { createProfileInNetwork } from '@/services/profile/network';
import { Add } from 'elementa-icons';
import {
    Button,
    ClientSideError,
    Input,
    Label,
    logger,
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    Switch,
    Text,
    Textarea,
    TextVariant,
    useIsMobile
} from 'get-elementa-ui';
import { motion } from 'motion/react';
import { useState } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the Create New Profile Sheet which allows users to
 * create a new profile.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function CreateNewProfileSheet({
    isCreateNewProfileSheetOpen,
    setIsCreateNewProfileSheetOpen,
    showTrigger = true
}: {
    isCreateNewProfileSheetOpen: boolean;
    setIsCreateNewProfileSheetOpen: (open: boolean) => void;
    showTrigger?: boolean;
}) {
    // SECTION: Constants and Variables
    const dataActions = useDataStore((state) => state.actions);
    const isMobile = useIsMobile();
    // !SECTION: Constants and Variables

    // SECTION: States
    const [activeIcon, setActiveIcon] = useState<string>('');
    const [isArchived, setIsArchived] = useState<boolean>(false);
    // !SECTION: States

    // SECTION: API Queries
    // !SECTION API Queries

    // SECTION: Event Handlers
    const handleIconClick = (iconId: string) => {
        setActiveIcon(iconId);
    };

    /**
     * This function handles the creation of a new profile by sending a POST request.
     */
    const handleCreateProfile = async () => {
        try {
            const profileName = (
                document.getElementById(
                    'input-profile-name'
                ) as HTMLInputElement
            ).value;
            const profileDescription = (
                document.getElementById(
                    'textarea-profile-description'
                ) as HTMLTextAreaElement
            ).value;

            const res = await createProfileInNetwork({
                name: profileName,
                description: profileDescription,
                icon: activeIcon,
                isArchived
            });

            if (!(res instanceof ClientSideError) && res.data) {
                dataActions.addProfile(res.data);
                toast.success('Profile created successfully!');
                setIsCreateNewProfileSheetOpen(false);
            }
        } catch (error: any) {
            toast.error(
                'Something went wrong while creating the profile. Please try again.'
            );
            logger.error('Error while creating a new profile: ', error);
        }
    };
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <Sheet
            open={isCreateNewProfileSheetOpen}
            onOpenChange={setIsCreateNewProfileSheetOpen}
        >
            {showTrigger && (
                <SheetTrigger asChild>
                    <motion.div
                        className="bg-bg-raised-primary border-stroke-base-primary flex h-72 w-full cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 shadow-sm transition-shadow hover:shadow-md active:scale-95"
                        initial={{ scale: 1 }}
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="border-stroke-active-accent-primary bg-bg-base-accent-primary w-fit rounded-full border border-dashed p-4">
                            <Add
                                className="text-text-accent-primary"
                                height={24}
                                width={24}
                            />
                        </div>
                        <Text
                            variant={TextVariant.H3}
                            color="text-text-accent-primary"
                        >
                            Create Profile
                        </Text>
                        <Text className="text-text-secondary text-center">
                            Set up a new isolated vault for your specific needs.
                        </Text>
                    </motion.div>
                </SheetTrigger>
            )}
            <SheetContent
                side={isMobile ? 'bottom' : 'right'}
                data-lenis-prevent
                className="max-h-[82dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl p-6 md:max-h-screen md:max-w-md md:rounded-t-none"
            >
                <SheetHeader>
                    <SheetTitle className="text-text-accent-primary">
                        Create New Profile
                    </SheetTitle>
                    <SheetDescription>
                        <Text>
                            Create a new profile to manage all your vault
                            entries in an isolated and contextual environment.
                        </Text>
                    </SheetDescription>
                </SheetHeader>
                <motion.form
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="px-4"
                >
                    <Label htmlFor="input-profile-name">Profile Name</Label>
                    <Input className="mt-2" id="input-profile-name" />
                    <Label
                        className="mt-6"
                        htmlFor="textarea-profile-description"
                    >
                        Profile Description
                    </Label>
                    <Textarea
                        className="mt-2"
                        id="textarea-profile-description"
                    />
                    <Label className="mt-6">Profile Icon</Label>
                    <div className="mt-2 grid grid-cols-4 items-start justify-items-center gap-4">
                        {profileIcons.map((icon, index) => (
                            <motion.div
                                role="button"
                                key={index}
                                className={`hover:bg-bg-base-accent-primary active cursor-pointer rounded-md border p-4 active:scale-95 ${activeIcon === icon.id ? 'bg-bg-active-accent-primary' : 'bg-bg-active-primary'}`}
                                initial={{ scale: 1 }}
                                whileHover={{ scale: 1.05 }}
                                onClick={() => handleIconClick(icon.id)}
                            >
                                <icon.icon
                                    height={32}
                                    width={32}
                                    stroke={0}
                                    className={
                                        activeIcon === icon.id
                                            ? 'text-bg-base-primary'
                                            : ''
                                    }
                                />
                            </motion.div>
                        ))}
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                        <Label className="">Archived?</Label>
                        <Switch
                            checked={isArchived}
                            onCheckedChange={(checked) =>
                                setIsArchived(checked)
                            }
                        />
                    </div>
                </motion.form>
                <SheetFooter>
                    <Button
                        onClick={() => handleCreateProfile()}
                        className="w-full"
                    >
                        Create Profile
                    </Button>
                    <SheetClose asChild>
                        <Button variant="outline" className="w-full">
                            Cancel
                        </Button>
                    </SheetClose>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
    // !SECTION: UI
}
