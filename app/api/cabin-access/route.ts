import {runtimeEnv,json} from '../_shared';
import {verificationConfigured} from '../../../domain/cabin-access.mjs';
import {accessSession} from './_verification';
export async function GET(request:Request){const environment=runtimeEnv(),enabled=verificationConfigured(environment)&&!!environment.DB,session=enabled?await accessSession(request):null;return json({enabled,verified:!!session,...(session?{name:session.name,expiresAt:session.exp}:{})})}
