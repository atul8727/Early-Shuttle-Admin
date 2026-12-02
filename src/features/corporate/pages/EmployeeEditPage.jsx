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
import { EmployeeForm } from '@/features/corporate/components/EmployeeForm';
import { useEmployee } from '@/hooks/corporate/useEmployee';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

export default function EmployeeEditPage() {
  const { organizationId, employeeId } = useParams();
  const navigate = useNavigate();
  const { data: employee, loading, error, refresh } = useEmployee(employeeId);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await corporateService.updateEmployee(employeeId, payload);
      toast.success('Employee updated successfully.');
      navigate(`/corporate/${organizationId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading employee details" />;
  if (error) {
    return (
      <PageContainer className="max-w-5xl">
        <ErrorState title="Could not load this employee" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Edit Employee"
        description={`Update ${employee.user?.name || 'employee'}'s corporate profile and contact details.`}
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
              <Pencil className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Employee Information</h2>
              <p className="text-sm text-muted-foreground">
                Update employee name, personal email, corporate email, and phone number.
              </p>
            </div>
          </div>

          <EmployeeForm
            mode="edit"
            organizationId={organizationId}
            employee={employee}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
