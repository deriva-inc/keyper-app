import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import { HTTP_STATUS_CODE, ListVaultEntriesResponse } from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle GET requests to retrieve the entries for a specific group. */
export async function GET(req: Request) {
    const groupId = req.headers.get('x-group-id') as string;
    const headers = await req.headers;

    const targetUrl = `${getServerBaseUrl(req)}/groups/${groupId}/entries`;
    logger.info(`[GET] ${targetUrl} | Fetching entries for group: ${groupId}`);

    try {
        const groupEntriesRes = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            }
        });

        const data = (await groupEntriesRes.json()) as ListVaultEntriesResponse;

        return NextResponse.json(data, { status: groupEntriesRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to retrieve entries for group ${groupId}.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/groups/${groupId}/entries`
        );
    }
}
