import {requireAdmin} from '@/lib/session';
import {getStore} from '@/lib/store';
import {AdminClient} from '@/components/admin/admin-client';
export const dynamic='force-dynamic';
export default async function Page(){await requireAdmin();const [properties,stats]=await Promise.all([getStore().listProperties(),getStore().getAdminStats()]);return <AdminClient properties={properties} stats={stats}/>}
