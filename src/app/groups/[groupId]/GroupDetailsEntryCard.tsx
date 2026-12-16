'use client';

import { cryptoService } from '@/lib/crypto';
import { VaultEntry } from '@/lib/types/model';
import { copyToClipboard, entryTypeIcons, formatKey } from '@/lib/utils';
import VaultEntryDetailsSheet from '@/src/app/vault/VaultEntryDetailsSheet';
import { format } from 'date-fns';
import { Calendar } from 'elementa-icons';
import {
    Button,
    logger,
    Text,
    TextVariant,
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from 'get-elementa-ui';
import { Globe, Mail, User } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { toast } from 'sonner';

/**
 * This function renders the Entry details card on the Group Details page.
 *
 * @author Aayush Goyal
 * @created 2026-16-12
 */
export default function GroupDetailsEntryCard({
    groupEntry,
    index
}: {
    groupEntry: VaultEntry;
    index: number;
}) {
    // SECTION: Event Handlers
    /**
     * This function handles the logic for copying the decrypted password of a vault entry to the clipboard.
     *
     * @param encryptedBlob - The encrypted blob of the vault entry.
     */
    const handleCopyPassword = async (encryptedBlob: string): Promise<void> => {
        try {
            const plainText = await cryptoService.decodeAndDecrypt(
                encryptedBlob,
                await cryptoService.getEncryptionKey()
            );

            copyToClipboard(plainText);
        } catch (err: any) {
            logger.error('Failed to decrypt password:', err);
            toast.error(
                err?.message?.includes('HTTPS') ||
                    err?.message?.includes('session')
                    ? err.message
                    : 'Decryption failed! Please sign in again with your Master Key.'
            );
        }
    };
    // !SECTION: Event Handlers

    // SECTION: UI
    return (
        <motion.div
            className="bg-bg-raised-primary flex h-full w-full flex-col justify-between rounded-2xl p-5 shadow-md transition-shadow hover:shadow-lg"
            initial={{ scale: 1, y: 16, opacity: 0 }}
            animate={{
                scale: 1,
                y: 0,
                opacity: 1,
                transition: { duration: 0.25, delay: index * 0.05 }
            }}
            whileHover={{ y: -2 }}
        >
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        {groupEntry.icon ? (
                            <img
                                src={groupEntry.icon}
                                alt={groupEntry.name}
                                height={32}
                                width={32}
                                className="size-8 shrink-0 rounded-lg object-contain"
                            />
                        ) : (
                            <div className="bg-bg-base-accent-primary text-text-accent-primary flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold uppercase">
                                {groupEntry.name.substring(0, 2)}
                            </div>
                        )}
                        <div className="min-w-0">
                            <Text
                                variant={TextVariant.H5}
                                className="font-heading text-text-primary truncate font-semibold"
                            >
                                {groupEntry.name}
                            </Text>
                            {groupEntry.description && (
                                <Text
                                    variant={TextVariant.Caption}
                                    className="text-text-tertiary line-clamp-1"
                                >
                                    {groupEntry.description}
                                </Text>
                            )}
                        </div>
                    </div>

                    {(() => {
                        const iconObj = entryTypeIcons.find(
                            (icon) => icon.type === groupEntry.type
                        );
                        if (iconObj && iconObj.icon) {
                            const IconComponent = iconObj.icon;
                            return (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="bg-bg-base-accent-secondary text-text-accent-secondary flex size-8 shrink-0 items-center justify-center rounded-lg">
                                            <IconComponent
                                                height={16}
                                                width={16}
                                                stroke={0}
                                            />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <Text>
                                            {formatKey(groupEntry.type)}
                                        </Text>
                                    </TooltipContent>
                                </Tooltip>
                            );
                        }
                        return null;
                    })()}
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                    {groupEntry.websiteUrl && (
                        <div className="flex items-center gap-2 truncate text-xs">
                            <Globe className="text-text-tertiary size-3.5 shrink-0" />
                            <Link
                                href={groupEntry.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-text-info font-body truncate hover:underline"
                            >
                                {groupEntry.websiteUrl.replace(
                                    /^https?:\/\//,
                                    ''
                                )}
                            </Link>
                        </div>
                    )}
                    {groupEntry.email && (
                        <div className="flex items-center gap-2 truncate text-xs">
                            <Mail className="text-text-tertiary size-3.5 shrink-0" />
                            <Text
                                variant={TextVariant.Caption}
                                className="text-text-secondary truncate"
                            >
                                {groupEntry.email}
                            </Text>
                        </div>
                    )}
                    {(groupEntry.userId || groupEntry.userName) && (
                        <div className="flex items-center gap-2 truncate text-xs">
                            <User className="text-text-tertiary size-3.5 shrink-0" />
                            <Text
                                variant={TextVariant.Caption}
                                className="text-text-secondary truncate font-mono"
                            >
                                {groupEntry.userId ?? groupEntry.userName}
                            </Text>
                        </div>
                    )}
                    <div className="flex items-center gap-2 text-xs">
                        <Calendar className="text-text-tertiary size-3.5 shrink-0" />
                        <Text
                            variant={TextVariant.Caption}
                            className="text-text-tertiary"
                        >
                            Updated{' '}
                            {format(new Date(groupEntry.updatedAt), 'PP')}
                        </Text>
                    </div>
                </div>
            </div>

            {/* Bottom-Aligned Action Buttons (TODO.md Item 13) */}
            <div className="mt-6 grid w-full grid-cols-2 items-center gap-2 pt-1">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyPassword(groupEntry.encryptedBlob)}
                    className="w-full text-xs"
                >
                    Copy Key
                </Button>
                <VaultEntryDetailsSheet vaultEntry={groupEntry} />
            </div>
        </motion.div>
    );
    // !SECTION: UI
}
