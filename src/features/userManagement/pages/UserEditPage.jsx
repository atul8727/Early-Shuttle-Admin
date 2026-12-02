import { ArrowLeft, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { UserForm } from '@/features/userManagement/components/UserForm';
import { useUser } from '@/hooks/userManagement/useUser';
import { getErrorMessage } from '@/services/api/apiError';
import { userManagementService } from '@/services/userManagement/userManagement.service';

export default function UserEditPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { data: user, loading, error, refresh } = useUser(userId);
  const [submitting, setSubmitting] = useState(false);
  const submit = async (values) => {
    setSubmitting(true);
    try { await userManagementService.update(userId, values); toast.success('User updated successfully.'); navigate(`/users/${userId}`); }
    catch (submitError) { toast.error(getErrorMessage(submitError)); } finally { setSubmitting(false); }
  };
  if (loading) return <LoadingState label="Loading user details" />;
  if (error) return <PageContainer><ErrorState title="Could not load this user" message={error} onRetry={refresh} /></PageContainer>;
  return <PageContainer className="max-w-5xl"><PageHeader title="Edit user" description={`Update ${user.name || 'user'}'s account details.`} actions={<Button asChild variant="outline"><Link to={`/users/${userId}`}><ArrowLeft />Back to profile</Link></Button>} /><Card><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text"><Pencil /></div><div><h2 className="font-display text-lg font-semibold">Editable account fields</h2><p className="text-sm text-muted-foreground">Account ID and ride history are kept unchanged.</p></div></div><UserForm mode="edit" user={user} onSubmit={submit} submitting={submitting} /></CardContent></Card></PageContainer>;
}
