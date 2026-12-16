'use client';

import { useDataStore } from '@/lib/data-store';
import { GroupType } from '@/lib/types/model';
import { groupCategories, groupProviders, profileIcons } from '@/lib/utils';
import { createGroupInNetwork } from '@/services/group/network';
import { Add } from 'elementa-icons';
import {
    Button,
    ClientSideError,
    Input,
    Label,
    logger,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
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
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the Create New Group Sheet which allows users to
 * create a new group.
 *
 * @author Aayush Goyal
 * @created 2026-16-12
 */
export default function CreateNewGroupSheet({
    isCreateNewGroupSheetOpen,
    setIsCreateNewGroupSheetOpen,
    showTrigger = true
}: {
    isCreateNewGroupSheetOpen: boolean;
    setIsCreateNewGroupSheetOpen: (open: boolean) => void;
    showTrigger?: boolean;
}) {
    // SECTION: Constants and Variables
    const activeProfile = useDataStore((state) => state.activeProfile);
    const profiles = useDataStore((state) => state.profiles);
    const groups = useDataStore((state) => state.groups);
    const dataActions = useDataStore((state) => state.actions);
    const isMobile = useIsMobile();
    // !SECTION: Constants and Variables

    // SECTION: States
    const [activeIcon, setActiveIcon] = useState<string>('google');
    const [groupType, setGroupType] = useState<GroupType>('provider');
    const [isArchived, setIsArchived] = useState<boolean>(false);
    // !SECTION: States

    // SECTION: API Queries
    // !SECTION API Queries

    // SECTION: Event Handlers
    const handleIconClick = (iconId: string) => {
        setActiveIcon(iconId);
    };

    /**
     * This function handles the creation of a new group by sending a POST request.
     */
    const handleCreateGroup = async () => {
        try {
            const groupName = (
                document.getElementById('input-group-name') as HTMLInputElement
            ).value;
            const groupDescription = (
                document.getElementById(
                    'textarea-group-description'
                ) as HTMLTextAreaElement
            ).value;

            const res = await createGroupInNetwork({
                name: groupName,
                description: groupDescription,
                profileId: activeProfile?.id || '',
                type: groupType,
                icon: activeIcon,
                isArchived
            });

            if (!(res instanceof ClientSideError) && res.data) {
                dataActions.addGroup(res.data);
                toast.success('Group created successfully!');
                setIsCreateNewGroupSheetOpen(false);
            }
        } catch (error: any) {
            toast.error(
                'Something went wrong while creating the group. Please try again.'
            );
            logger.error('Error while creating a new group: ', error);
        }
    };
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <Sheet
            open={isCreateNewGroupSheetOpen}
            onOpenChange={setIsCreateNewGroupSheetOpen}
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
                            Create Group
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
                        Create New Group
                    </SheetTitle>
                    <SheetDescription>
                        <Text>
                            Create a new group to manage all your vault entries
                            in an isolated and contextual environment.
                        </Text>
                    </SheetDescription>
                </SheetHeader>
                <motion.form
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="px-4"
                >
                    <Label htmlFor="input-group-name">Group Name</Label>
                    <Input className="mt-2" id="input-group-name" />
                    <Label
                        className="mt-6"
                        htmlFor="textarea-group-description"
                    >
                        Group Description
                    </Label>
                    <Textarea
                        className="mt-2"
                        id="textarea-group-description"
                    />
                    <div className="flex items-center gap-8">
                        <div>
                            <Label className="mt-6">Group Profile</Label>
                            <Select value={activeProfile?.id}>
                                <SelectTrigger disabled className="mt-2">
                                    <SelectValue placeholder="Select Profile" />
                                </SelectTrigger>
                                <SelectContent>
                                    {profiles.map((profile) => (
                                        <SelectItem
                                            key={profile.id}
                                            value={profile.id}
                                            className="my-2 flex items-center gap-2 px-2 py-1"
                                        >
                                            {(() => {
                                                const iconObj =
                                                    profileIcons.find(
                                                        (icon) =>
                                                            icon.id ===
                                                            profile.icon
                                                    );
                                                if (iconObj && iconObj.icon) {
                                                    const IconComponent =
                                                        iconObj.icon;
                                                    return (
                                                        <IconComponent
                                                            height={20}
                                                            width={20}
                                                            stroke={0}
                                                            className="text-text-primary mr-2"
                                                        />
                                                    );
                                                }
                                                return null;
                                            })()}
                                            <Text>{profile.name}</Text>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label className="mt-6">Group Type</Label>
                            <Select
                                value={groupType}
                                onValueChange={(value) =>
                                    setGroupType(value as GroupType)
                                }
                            >
                                <SelectTrigger className="mt-2">
                                    <SelectValue placeholder="Select Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {['provider', 'category'].map((type) => (
                                        <SelectItem
                                            key={type}
                                            value={type}
                                            className="my-2 flex items-center gap-2 px-2 py-1"
                                        >
                                            <Text>
                                                {type
                                                    .substring(0, 1)
                                                    .toUpperCase() +
                                                    type.substring(1)}
                                            </Text>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <Label className="mt-6">Group Icon</Label>
                    <div className="mt-2 grid grid-cols-4 items-start justify-items-center gap-4">
                        {groupType === 'category'
                            ? groupCategories.map((category, index) => (
                                  <motion.div
                                      role="button"
                                      key={index}
                                      className={`hover:bg-bg-base-accent-primary active cursor-pointer rounded-md border p-4 active:scale-95 ${activeIcon === category.id ? 'bg-bg-active-accent-primary' : 'bg-bg-active-primary'}`}
                                      initial={{ scale: 1 }}
                                      whileHover={{ scale: 1.05 }}
                                      onClick={() =>
                                          handleIconClick(category.id)
                                      }
                                  >
                                      <Image
                                          src={category.icon}
                                          alt={category.name}
                                          height={32}
                                          width={32}
                                          className={`object-cover ${
                                              activeIcon === category.id
                                                  ? 'text-bg-base-primary'
                                                  : ''
                                          }`}
                                      />
                                  </motion.div>
                              ))
                            : groupProviders.map((provider, index) => (
                                  <motion.div
                                      role="button"
                                      key={index}
                                      className={`hover:bg-bg-base-accent-primary active cursor-pointer rounded-md border p-4 active:scale-95 ${activeIcon === provider.id ? 'bg-bg-active-accent-primary' : 'bg-bg-active-primary'}`}
                                      initial={{ scale: 1 }}
                                      whileHover={{ scale: 1.05 }}
                                      onClick={() =>
                                          handleIconClick(provider.id)
                                      }
                                  >
                                      <Image
                                          src={provider.icon}
                                          alt={provider.name}
                                          height={32}
                                          width={32}
                                          className={
                                              activeIcon === provider.id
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
                        onClick={() => handleCreateGroup()}
                        className="w-full"
                    >
                        Create Group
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
