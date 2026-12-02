import { ArrowLeft, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserForm } from '@/features/userManagement/components/UserForm';
import { getErrorMessage } from '@/services/api/apiError';
import { userManagementService } from '@/services/userManagement/userManagement.service';

export default function UserCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const submit = async (values) => {
    setSubmitting(true);
    try { await userManagementService.create(values); toast.success('User created successfully.'); navigate('/users'); }
    catch (error) { toast.error(getErrorMessage(error)); } finally { setSubmitting(false); }
  };
  return <PageContainer className="max-w-5xl"><PageHeader title="Add user" description="Create an individual rider account." actions={<Button asChild variant="outline"><Link to="/users"><ArrowLeft />Back to users</Link></Button>} /><Card><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text"><UserPlus /></div><div><h2 className="font-display text-lg font-semibold">Account information</h2><p className="text-sm text-muted-foreground">All fields are required to create a user.</p></div></div><UserForm mode="create" onSubmit={submit} submitting={submitting} /></CardContent></Card></PageContainer>;
}
