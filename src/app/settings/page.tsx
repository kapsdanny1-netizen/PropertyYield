import { requireUser } from '@/lib/session';
import { SettingsClient } from '@/components/settings/settings-client';
export const dynamic='force-dynamic';
export default async function Page(){return <SettingsClient user={await requireUser('/settings')}/>}
