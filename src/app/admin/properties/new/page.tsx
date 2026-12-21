import {requireAdmin} from '@/lib/session';import {PropertyForm} from '@/components/admin/property-form';
export const dynamic='force-dynamic';export default async function Page(){await requireAdmin();return <PropertyForm/>}
