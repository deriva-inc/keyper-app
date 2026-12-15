'use client';

import { useDataStore } from '@/lib/data-store';
import { Profile } from '@/lib/types/model';
import { profileIcons } from '@/lib/utils';
import { updateProfileInNetwork } from '@/services/profile/network';
import { Edit } from 'elementa-icons';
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
    useIsMobile
} from 'get-elementa-ui';
import { motion } from 'motion/react';
import { useState } from 'react';
import { toast } from 'sonner';

type UpdateProfileFields = Pick<
    Profile,
    'name' | 'description' | 'icon' | 'isArchived'
>;

/**
 * This function renders the UpdateProfileDetailsSheet component which is used to update the details of a user profile such as name and avatar.
 *
 * @author Aayush Goyal
 * @created 2026-12-15
 */
export default function UpdateProfileDetailsSheet({
    profileDetails,
    updateProfileDetails
}: {
    profileDetails: Profile;
    updateProfileDetails: (profileData: Profile) => void;
}) {
    // SECTION: Constants and Variables
    const dataActions = useDataStore((state) => state.actions);
    const isMobile = useIsMobile();
    // !SECTION: Constants and Variables

    // SECTION: States
    const [editProfileDetails, setEditProfileDetails] =
        useState<UpdateProfileFields>({
            name: profileDetails.name,
            description: profileDetails.description || '',
            icon: profileDetails.icon,
            isArchived: profileDetails.isArchived
        });
    const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
    // !SECTION: States

    // SECTION: API Queries
    // !SECTION API Queries

    // SECTION: Event Handlers
    const handleIconClick = (iconId: string) => {
        setEditProfileDetails((prev) => ({ ...prev, icon: iconId }));
    };

    /**
     * This function handles the updating of an existing profile by sending a POST request.
     */
    const handleUpdateProfile = async () => {
        try {
            const res = await updateProfileInNetwork(profileDetails.id, {
                name: editProfileDetails.name,
                description: editProfileDetails.description,
                icon: editProfileDetails.icon,
                isArchived: editProfileDetails.isArchived
            });

            if (!(res instanceof ClientSideError) && res.data) {
                dataActions.updateProfile(res.data);
                updateProfileDetails(res.data);
                toast.success('Profile updated successfully!');
                setIsSheetOpen(false);
            }
        } catch (error: any) {
            toast.error(
                'Something went wrong while updating the profile. Please try again.'
            );
            logger.error('Error while updating the profile: ', error);
        }
    };
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <Sheet open={isSheetOpen} onOpenChange={(open) => setIsSheetOpen(open)}>
            <SheetTrigger asChild>
                <Button
                    variant="secondary"
                    onClick={() => setIsSheetOpen(true)}
                >
                    <Edit height={24} width={24} />
                    Update
                </Button>
            </SheetTrigger>
            <SheetContent
                side={isMobile ? 'bottom' : 'right'}
                data-lenis-prevent
                className="max-h-[82dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl p-6 md:max-h-screen md:max-w-md md:rounded-t-none"
            >
                <SheetHeader>
                    <SheetTitle className="text-text-accent-primary">
                        Update Profile
                    </SheetTitle>
                    <SheetDescription>
                        <Text>
                            Update your profile to manage all your vault entries
                            in an isolated and contextual environment.
                        </Text>
                    </SheetDescription>
                </SheetHeader>
                <motion.form
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="my-4 flex-1 overflow-y-auto px-4"
                >
                    <Label htmlFor="input-profile-name">Profile Name</Label>
                    <Input
                        className="mt-2"
                        id="input-profile-name"
                        value={editProfileDetails.name}
                        onChange={(e) =>
                            setEditProfileDetails((prev) => ({
                                ...prev,
                                name: e.target.value
                            }))
                        }
                    />
                    <Label
                        className="mt-6"
                        htmlFor="textarea-profile-description"
                    >
                        Profile Description
                    </Label>
                    <Textarea
                        className="mt-2"
                        id="textarea-profile-description"
                        value={editProfileDetails.description}
                        onChange={(e) =>
                            setEditProfileDetails((prev) => ({
                                ...prev,
                                description: e.target.value
                            }))
                        }
                    />
                    <Label className="mt-6">Profile Icon</Label>
                    <div className="mt-2 grid grid-cols-4 items-start justify-items-center gap-4">
                        {profileIcons.map((icon, index) => (
                            <motion.div
                                role="button"
                                key={index}
                                className={`hover:bg-bg-base-accent-primary active cursor-pointer rounded-md border p-4 active:scale-95 ${editProfileDetails.icon === icon.id ? 'bg-bg-active-accent-primary' : 'bg-bg-active-primary'}`}
                                initial={{ scale: 1 }}
                                whileHover={{ scale: 1.05 }}
                                onClick={() => handleIconClick(icon.id)}
                            >
                                <icon.icon
                                    height={32}
                                    width={32}
                                    stroke={0}
                                    className={
                                        editProfileDetails.icon === icon.id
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
                            checked={editProfileDetails.isArchived}
                            onCheckedChange={(checked) =>
                                setEditProfileDetails((prev) => ({
                                    ...prev,
                                    isArchived: checked
                                }))
                            }
                        />
                    </div>
                </motion.form>
                <SheetFooter>
                    <Button
                        onClick={() => handleUpdateProfile()}
                        className="w-full"
                    >
                        Update Profile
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
