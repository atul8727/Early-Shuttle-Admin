import { ArrowLeft, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmployeeForm } from '@/features/corporate/components/EmployeeForm';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

export default function EmployeeCreatePage() {
  const { organizationId } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await corporateService.createEmployee(payload);
      toast.success('Employee added successfully.');
      navigate(`/corporate/${organizationId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Employee"
        description="Register a new employee under this corporate organization."
        actions={
          <Button asChild variant="outline">
            <Link to={`/corporate/${organizationId}`}>
              <ArrowLeft />
              Back to employees
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <UserPlus className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Employee Information</h2>
              <p className="text-sm text-muted-foreground">
                All fields are required to create a corporate employee account.
              </p>
            </div>
          </div>

          <EmployeeForm
            mode="create"
            organizationId={organizationId}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
