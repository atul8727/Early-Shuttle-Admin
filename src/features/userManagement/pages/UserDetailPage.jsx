import { ArrowLeft, Circle, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { UserStatusBadge } from '@/features/userManagement/components/UserStatusBadge';
import { useUser } from '@/hooks/userManagement/useUser';
import { formatCurrency } from '@/lib/format';

function Detail({ label, value }) { return <div className="border-b border-border py-3 last:border-0"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 break-words font-medium">{value || 'N/A'}</p></div>; }

export default function UserDetailPage() {
  const { userId } = useParams();
  const { data: user, loading, error, refresh } = useUser(userId);
  if (loading) return <LoadingState label="Loading user details" />;
  if (error) return <PageContainer><ErrorState title="Could not load this user" message={error} onRetry={refresh} /></PageContainer>;
  return <PageContainer className="max-w-6xl"><PageHeader title={user.name || 'N/A'} description="User account details and activity summary." actions={<><Button asChild variant="outline"><Link to="/users"><ArrowLeft />Back to users</Link></Button><Button asChild><Link to={`/users/${user.id}/edit`}><Pencil />Edit user</Link></Button></>} />
    <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]"><Card><CardHeader><CardTitle>Account information</CardTitle></CardHeader><CardContent className="grid gap-x-8 md:grid-cols-2"><Detail label="Full name" value={user.name} /><Detail label="Email address" value={user.email} /><Detail label="Phone number" value={user.phoneNumber} /><Detail label="Corporate email" value={user.corporateEmail} /><Detail label="User type" value={user.userType} /><Detail label="Company" value={user.organizationName} /></CardContent></Card><div className="space-y-6"><Card><CardHeader><CardTitle>Account status</CardTitle></CardHeader><CardContent><div className="flex items-center gap-3"><UserStatusBadge status={user.accountStatus} /><span className="text-sm text-muted-foreground">{user.accountStatus === 'ACTIVE' ? 'This user can use their account.' : 'This account is currently disabled.'}</span></div><div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Circle className={`size-2 fill-current ${user.isOnline ? 'text-success' : 'text-muted-foreground'}`} />{user.isOnline ? 'Online now' : 'Offline'}</div></CardContent></Card><Card><CardHeader><CardTitle>Activity</CardTitle></CardHeader><CardContent className="grid grid-cols-2 gap-3"><div className="rounded-control border border-border bg-muted/40 p-4"><p className="text-sm text-muted-foreground">Total rides</p><p className="mt-1 font-display text-2xl font-bold">{user.totalRides}</p></div><div className="rounded-control border border-border bg-muted/40 p-4"><p className="text-sm text-muted-foreground">Total spent</p><p className="mt-1 font-display text-2xl font-bold">{user.totalSpentFormatted ? `₹${user.totalSpentFormatted}` : formatCurrency(user.totalSpent)}</p></div></CardContent></Card></div></div>
  </PageContainer>;
}
