'use client';

import { useDataStore } from '@/lib/data-store';
import { Group } from '@/lib/types/model';
import { deleteGroupFromNetwork } from '@/services/group/network';
import {
    Button,
    ClientSideError,
    cn,
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    Input,
    logger,
    Text
} from 'get-elementa-ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

/**
 * This function renders the Delete Group Dialog which allows users to delete a group.
 *
 * @author Aayush Goyal
 * @created 2026-16-12
 */
export default function DeleteGroupDialog({
    groupDetails
}: {
    groupDetails: Group;
}) {
    // SECTION: Constants and Variables
    const router = useRouter();
    const groups = useDataStore((state) => state.groups);
    const dataActions = useDataStore((state) => state.actions);
    // !SECTION: Constants and Variables

    // SECTION: States
    const [groupName, setGroupName] = useState<string>('');
    const [isDeleteGroupDialogOpen, setIsDeleteGroupDialogOpen] =
        useState<boolean>(false);
    // !SECTION: States

    // SECTION: API Queries
    /**
     * This function handles the deletion of a user group.
     */
    const handleGroupDeletion = async (): Promise<void> => {
        try {
            const deleteGroupRes = await deleteGroupFromNetwork(
                groupDetails.id
            );

            if (deleteGroupRes instanceof ClientSideError) {
                toast.error('Failed to delete group. Please try again.');
                logger.error('Failed to delete group.');
            } else {
                toast.success(
                    `Group "${groupDetails.name}" deleted successfully!`
                );
                dataActions.setGroups(
                    groups.filter((g) => g.id !== groupDetails.id)
                );
                router.push('/groups');
            }
        } catch (error: any) {
            logger.error('Error deleting group:', error);
            toast.error('Failed to delete group. Please try again.');
        }
    };
    // !SECTION API Queries

    // SECTION: Event Handlers
    // !SECTION: Event Handlers

    // SECTION: Side Effects
    // !SECTION: Side Effects

    // SECTION: UI
    return (
        <Dialog
            open={isDeleteGroupDialogOpen}
            onOpenChange={setIsDeleteGroupDialogOpen}
        >
            <DialogTrigger
                className={cn(
                    "focus-visible:border-stroke-active-secondary focus-visible:ring-stroke-active-secondary aria-invalid:ring-destructive/20 aria-invalid:border-destructive font-body group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-transparent py-1 font-bold whitespace-nowrap shadow-md transition-all outline-none select-none focus-visible:ring-3 active:scale-95 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                    'bg-bg-destructive hover:bg-bg-hover-destructive focus-visible:ring-destructive/20 text-text-destructive focus-visible:border-destructive/40 border-stroke-destructive',
                    'h-10 gap-1.5 px-3 text-sm has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2'
                )}
            >
                Delete Group
            </DialogTrigger>
            <DialogContent
                showCloseButton
                className="w-[92vw] max-w-160 sm:w-full"
            >
                <DialogHeader>
                    <DialogTitle>
                        Are you sure you want to delete this group?
                    </DialogTitle>
                </DialogHeader>
                <div>
                    <Text>
                        Please enter the group name{' '}
                        <span className="font-code font-bold">
                            [{groupDetails.name}]
                        </span>{' '}
                        in the input field below to confirm deletion.
                    </Text>
                    <Input
                        className="mt-2"
                        id="input-profile-name"
                        type="text"
                        onChange={(e) => setGroupName(e.target.value)}
                    />
                </div>

                <DialogFooter>
                    <DialogClose>Cancel</DialogClose>
                    <Button
                        variant="destructive"
                        disabled={groupName !== groupDetails.name}
                        onClick={() => handleGroupDeletion()}
                    >
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
    // !SECTION: UI
}
