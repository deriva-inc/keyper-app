import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import { HTTP_STATUS_CODE, ListGroupResponse } from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle GET for fetching vault groups for a specific user profile. */
export async function GET(req: Request) {
    const profileId = req.headers.get('x-profile-id') as string;

    const targetUrl = `${getServerBaseUrl(req)}/profiles/${profileId}/groups/`;
    logger.info(
        `[GET] ${targetUrl} | Fetching vault groups for profile: ${profileId}`
    );

    try {
        const profileDetailsRes = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            }
        });

        const data = (await profileDetailsRes.json()) as ListGroupResponse;

        return NextResponse.json(data, { status: profileDetailsRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to retrieve vault groups for profile ${profileId}.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/profiles/${profileId}/groups`
        );
    }
}
