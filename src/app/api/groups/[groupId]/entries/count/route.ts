import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import { CountResponse, HTTP_STATUS_CODE } from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle GET requests to retrieve the count of entries for a specific group. */
export async function GET(req: Request) {
    const groupId = req.headers.get('x-group-id') as string;
    const headers = await req.headers;

    const targetUrl = `${getServerBaseUrl(req)}/groups/${groupId}/entries/count`;
    logger.info(
        `[GET] ${targetUrl} | Fetching entries count for group: ${groupId}`
    );

    try {
        const groupEntriesCountRes = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            }
        });

        const data = (await groupEntriesCountRes.json()) as CountResponse;

        return NextResponse.json(data, { status: groupEntriesCountRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to retrieve entries count for group ${groupId}.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/groups/${groupId}/entries/count`
        );
    }
}
