import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import {
    HTTP_STATUS_CODE,
    ListGroupResponse,
    SingleGroupResponse
} from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle creating a new profile group. */
export async function POST(req: Request) {
    const targetUrl = `${getServerBaseUrl(req)}/groups`;
    const body = await req.json();

    logger.info(`[POST] | ${targetUrl} | Handling create a new profile group.`);

    try {
        const createGroupRes = await fetch(`${targetUrl}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            },
            body: JSON.stringify(body)
        });

        const data = (await createGroupRes.json()) as SingleGroupResponse;

        return NextResponse.json(data, { status: createGroupRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to create a new profile group on the platform.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[POST] /api/v1/groups`
        );
    }
}

/** Get information for all groups under a user profile. */
export async function GET(req: Request) {
    const targetUrl = `${getServerBaseUrl(req)}/groups`;
    const headers = await req.headers;

    logger.info(
        `[GET] | ${targetUrl} | Handling fetching all the user profile groups.`
    );

    try {
        const groupRes = await fetch(
            `${targetUrl}?profileId=${headers.get('x-profile-id')}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: (await getServerAuthHeader(req)) || ''
                }
            }
        );

        const data = (await groupRes.json()) as ListGroupResponse;

        return NextResponse.json(data, { status: groupRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to fetch profile groups on the platform.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/v1/groups`
        );
    }
}
