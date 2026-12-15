import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import {
    HTTP_STATUS_CODE,
    ListProfileResponse,
    SingleProfileResponse
} from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle creating a new user profile. */
export async function POST(req: Request) {
    const targetUrl = `${getServerBaseUrl(req)}/profiles`;
    const body = await req.json();

    logger.info(`[POST] | ${targetUrl} | Handling create a new profile.`);

    try {
        const createProfileRes = await fetch(`${targetUrl}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            },
            body: JSON.stringify(body)
        });

        const data = (await createProfileRes.json()) as SingleProfileResponse;

        return NextResponse.json(data, { status: createProfileRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to create a new profile on the platform.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[POST] /api/v1/profiles`
        );
    }
}

/** Get information for a specific profile. */
export async function GET(req: Request) {
    const targetUrl = `${getServerBaseUrl(req)}/profiles`;
    const headers = await req.headers;

    logger.info(
        `[GET] | ${targetUrl} | Handling fetching all the user profiles.`
    );

    try {
        const profileRes = await fetch(`${targetUrl}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            }
        });

        const data = (await profileRes.json()) as ListProfileResponse;

        return NextResponse.json(data, { status: profileRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to fetch user profiles on the platform.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/v1/profiles`
        );
    }
}
