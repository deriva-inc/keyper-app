import { getServerAuthHeader, getServerBaseUrl } from '@/lib/api-server';
import { CountResponse, HTTP_STATUS_CODE } from '@/lib/types/api';
import { handleErrorOnServerSideAPICalls, logger } from 'get-elementa-ui';
import { NextResponse } from 'next/server';

/** Handle GET for fetching vault entries count for a specific user profile. */
export async function GET(req: Request) {
    const profileId = req.headers.get('x-profile-id') as string;

    const targetUrl = `${getServerBaseUrl(req)}/profiles/${profileId}/entries/count`;
    logger.info(
        `[GET] ${targetUrl} | Fetching vault entries count for profile: ${profileId}`
    );

    try {
        const profileDetailsRes = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: (await getServerAuthHeader(req)) || ''
            }
        });

        const data = (await profileDetailsRes.json()) as CountResponse;

        return NextResponse.json(data, { status: profileDetailsRes.status });
    } catch (error: unknown) {
        return handleErrorOnServerSideAPICalls(
            error,
            `Failed to retrieve vault entries count for profile ${profileId}.`,
            HTTP_STATUS_CODE.INTERNAL_ERROR,
            `[GET] /api/profiles/${profileId}/entries/count`
        );
    }
}
