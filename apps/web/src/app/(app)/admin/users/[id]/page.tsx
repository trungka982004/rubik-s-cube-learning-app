import { UserActivityView } from '@/components/features/admin/UserActivityView';

export default async function AdminUserActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserActivityView userId={id} />;
}
