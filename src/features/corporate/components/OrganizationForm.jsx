import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Calendar, Globe, MapPin } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import {
  buildOrganizationPayload,
  createOrganizationSchema,
  editOrganizationSchema,
} from '@/utils/corporate/corporate.schemas';

const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

export function OrganizationForm({ mode = 'create', organization, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const form = useForm({
    resolver: zodResolver(editing ? editOrganizationSchema : createOrganizationSchema),
    defaultValues: {
      name: '',
      address: '',
      domain_name: '',
      launch_date: '',
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (editing && organization) {
      reset({
        name: organization.name ?? '',
        address: organization.address ?? '',
        domain_name: organization.domainName ?? '',
        launch_date: toDateInput(organization.launchDate),
      });
    }
  }, [editing, organization, reset]);

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(buildOrganizationPayload(values)))}
      noValidate
      className="space-y-6"
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <FormField label="Organization Name" required error={errors.name?.message}>
          <Input
            icon={Building2}
            placeholder="Enter organization name"
            {...register('name')}
          />
        </FormField>

        <FormField label="Domain Name" required error={errors.domain_name?.message}>
          <Input
            icon={Globe}
            placeholder="Enter domain name"
            {...register('domain_name')}
          />
        </FormField>

        <FormField label="Launch Date" required error={errors.launch_date?.message}>
          <Input icon={Calendar} type="date" {...register('launch_date')} />
        </FormField>

        <FormField
          label="Address"
          required
          error={errors.address?.message}
          className="md:col-span-2 lg:col-span-3"
        >
          <Textarea
            icon={MapPin}
            rows={3}
            placeholder="Enter organization address"
            {...register('address')}
          />
        </FormField>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" loading={submitting}>
          {editing ? 'Save changes' : 'Add Organization'}
        </Button>
      </div>
    </form>
  );
}
