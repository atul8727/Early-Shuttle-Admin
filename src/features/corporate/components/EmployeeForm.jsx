import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Lock, Mail, Phone, User } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatIndianPhoneInput } from '@/lib/format';
import {
  buildCreateEmployeePayload,
  buildEditEmployeePayload,
  createEmployeeSchema,
  editEmployeeSchema,
} from '@/utils/corporate/corporate.schemas';

export function EmployeeForm({
  mode = 'create',
  organizationId,
  employee,
  onSubmit,
  submitting,
}) {
  const editing = mode === 'edit';
  const form = useForm({
    resolver: zodResolver(editing ? editEmployeeSchema : createEmployeeSchema),
    defaultValues: {
      organization_id: organizationId ?? '',
      name: '',
      personal_email: '',
      corporate_email: '',
      phone_number: '',
      password: '',
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (editing && employee) {
      reset({
        organization_id: employee.organizationId || organizationId || '',
        name: employee.user?.name ?? '',
        personal_email: employee.user?.email ?? '',
        corporate_email: employee.corporateEmail ?? '',
        phone_number: employee.user?.phoneNumber ?? '',
      });
    } else if (!editing && organizationId) {
      reset({
        organization_id: organizationId,
        name: '',
        personal_email: '',
        corporate_email: '',
        phone_number: '',
        password: '',
      });
    }
  }, [editing, employee, organizationId, reset]);

  const phoneField = register('phone_number');
  const handlePhoneChange = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onChange(event);
  };
  const handlePhoneBlur = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onBlur(event);
  };

  const handleFormSubmit = (values) => {
    const buildPayload = editing ? buildEditEmployeePayload : buildCreateEmployeePayload;
    onSubmit(buildPayload(values));
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-6">
      <input type="hidden" {...register('organization_id')} />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <FormField label="Full Name" required error={errors.name?.message}>
          <Input
            icon={User}
            placeholder="Enter full name"
            autoComplete="name"
            {...register('name')}
          />
        </FormField>

        <FormField label="Personal Email" required error={errors.personal_email?.message}>
          <Input
            icon={Mail}
            type="email"
            placeholder="Enter personal email"
            autoComplete="email"
            {...register('personal_email')}
          />
        </FormField>

        <FormField label="Corporate Email" required error={errors.corporate_email?.message}>
          <Input
            icon={Building2}
            type="email"
            placeholder="Enter corporate email"
            {...register('corporate_email')}
          />
        </FormField>

        <FormField label="Phone Number" required error={errors.phone_number?.message}>
          <Input
            icon={Phone}
            inputMode="tel"
            placeholder="Enter phone number"
            autoComplete="tel"
            {...phoneField}
            onChange={handlePhoneChange}
            onBlur={handlePhoneBlur}
          />
        </FormField>

        {!editing ? (
          <FormField label="Password" required error={errors.password?.message}>
            <PasswordInput
              icon={Lock}
              placeholder="Enter password"
              autoComplete="new-password"
              {...register('password')}
            />
          </FormField>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" loading={submitting}>
          {editing ? 'Save changes' : 'Add Employee'}
        </Button>
      </div>
    </form>
  );
}
