import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, CreditCard, FileText, KeyRound, MapPin, Phone, User } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { formatIndianPhoneInput } from '@/lib/format';
import {
  buildDriverPayload,
  createDriverSchema,
  editDriverSchema,
} from '@/utils/vehicleDriver/vehicleDriver.schemas';

export function DriverForm({ mode = 'edit', driver, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const form = useForm({
    resolver: zodResolver(editing ? editDriverSchema : createDriverSchema),
    defaultValues: {
      full_name: '',
      phone_number: '',
      license_number: '',
      experience: '',
      address: '',
      aadhaar_number: '',
      pan_number: '',
      pin: '',
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (editing && driver) {
      reset({
        full_name: driver.fullName ?? '',
        phone_number: driver.phoneNumber ?? '',
        license_number: driver.licenseNumber ?? '',
        experience: driver.experience ?? '',
        address: driver.address ?? '',
        aadhaar_number: driver.aadhaarNumber ?? '',
        pan_number: driver.panNumber ?? '',
        pin: driver.pin ?? '',
      });
    }
  }, [driver, editing, reset]);

  const phoneField = register('phone_number');
  const handlePhoneChange = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onChange(event);
  };
  const handlePhoneBlur = (event) => {
    event.target.value = formatIndianPhoneInput(event.target.value);
    phoneField.onBlur(event);
  };

  const licenseField = register('license_number');
  const handleLicenseChange = (event) => {
    event.target.value = event.target.value.toUpperCase();
    licenseField.onChange(event);
  };

  const panField = register('pan_number');
  const handlePanChange = (event) => {
    event.target.value = event.target.value.toUpperCase();
    panField.onChange(event);
  };

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(buildDriverPayload(values)))}
      noValidate
      className="space-y-6"
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <FormField label="Driver Name" required error={errors.full_name?.message}>
          <Input icon={User} placeholder="Enter driver name" {...register('full_name')} />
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

        <FormField label="License Number" required error={errors.license_number?.message}>
          <Input
            icon={CreditCard}
            placeholder="Enter license number"
            {...licenseField}
            onChange={handleLicenseChange}
          />
        </FormField>

        <FormField label="Experience" required error={errors.experience?.message}>
          <Input
            icon={Briefcase}
            suffix="Yrs"
            type="number"
            min="0"
            max="50"
            placeholder="Enter experience"
            {...register('experience')}
          />
        </FormField>

        <FormField label="Full Address" required error={errors.address?.message}>
          <Textarea
            icon={MapPin}
            rows={3}
            placeholder="Enter full address"
            {...register('address')}
          />
        </FormField>

        <FormField label="Aadhaar Card Number" required error={errors.aadhaar_number?.message}>
          <Input
            icon={FileText}
            inputMode="numeric"
            maxLength={12}
            placeholder="Enter Aadhaar number"
            {...register('aadhaar_number')}
          />
        </FormField>

        <FormField label="PAN Card Number" required error={errors.pan_number?.message}>
          <Input
            icon={CreditCard}
            maxLength={10}
            placeholder="Enter PAN number"
            {...panField}
            onChange={handlePanChange}
          />
        </FormField>

        <FormField label="Login PIN" required error={errors.pin?.message}>
          <Input
            icon={KeyRound}
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6-digit login PIN"
            {...register('pin')}
          />
        </FormField>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" loading={submitting}>
          {editing ? 'Save changes' : 'Add Driver'}
        </Button>
      </div>
    </form>
  );
}
