import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { formatIndianPhoneInput } from '@/lib/format';
import { createUserSchema, editUserSchema } from '@/utils/userManagement/userManagement.schemas';

const CREATE_DEFAULTS = { name: '', email: '', phone_number: '', password: '' };

export function UserForm({ mode, user, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const form = useForm({
    resolver: zodResolver(editing ? editUserSchema : createUserSchema),
    defaultValues: CREATE_DEFAULTS,
  });
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (editing && user) {
      reset({
        name: user.name ?? '',
        email: user.email ?? '',
        corporate_email: user.corporateEmail ?? '',
        account_status: user.accountStatus === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
      });
    }
  }, [editing, reset, user]);

  const status = useWatch({ control, name: 'account_status' });
  const phoneField = register('phone_number');

  const handlePhoneChange = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onChange(event);
  };

  const handlePhoneBlur = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onBlur(event);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <FormField label="Full name" required error={errors.name?.message}>
          <Input
            icon={User}
            placeholder="Enter full name"
            autoComplete="name"
            {...register('name')}
          />
        </FormField>
        <FormField label="Email address" required error={errors.email?.message}>
          <Input
            icon={Mail}
            type="email"
            placeholder="Enter user email"
            autoComplete="email"
            {...register('email')}
          />
        </FormField>
        {editing ? (
          <FormField label="Corporate email" error={errors.corporate_email?.message}>
            <Input
              icon={Building2}
              type="email"
              placeholder="Enter corporate email"
              {...register('corporate_email')}
            />
          </FormField>
        ) : (
          <FormField label="Phone number" required error={errors.phone_number?.message}>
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
        )}
        {editing ? (
          <FormField label="Account status" required error={errors.account_status?.message}>
            <Select
              value={status}
              onValueChange={(value) =>
                setValue('account_status', value, { shouldValidate: true })
              }
            >
              <SelectTrigger icon={ShieldCheck}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        ) : (
          <FormField label="Password" required error={errors.password?.message}>
            <PasswordInput
              icon={Lock}
              placeholder="Enter password"
              autoComplete="new-password"
              {...register('password')}
            />
          </FormField>
        )}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" loading={submitting}>
          {editing ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  );
}
