import { zodResolver } from '@hookform/resolvers/zod';
import { Bus, Calendar, Hash, MapPin, Phone, User, Users } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatIndianPhoneInput } from '@/lib/format';
import {
  buildVehiclePayload,
  createVehicleSchema,
  editVehicleSchema,
} from '@/utils/vehicleDriver/vehicleDriver.schemas';

const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');
const todayDate = () => new Date().toISOString().split('T')[0];

export function VehicleForm({ mode = 'edit', vehicle, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const form = useForm({
    resolver: zodResolver(editing ? editVehicleSchema : createVehicleSchema),
    defaultValues: {
      vehicle_number: '',
      seating_capacity: '',
      chassis_number: '',
      registration_date: '',
      created_date: editing ? '' : todayDate(),
      owner_name: '',
      phone_number: '',
      vehicle_model: '',
      owner_address: '',
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (editing && vehicle) {
      reset({
        vehicle_number: vehicle.vehicleNumber ?? '',
        seating_capacity: vehicle.seatingCapacity ?? '',
        chassis_number: vehicle.chassisNumber ?? '',
        registration_date: toDateInput(vehicle.registrationDate),
        created_date: toDateInput(vehicle.createdDate),
        owner_name: vehicle.ownerName ?? '',
        phone_number: vehicle.phoneNumber ?? '',
        vehicle_model: vehicle.vehicleModel ?? '',
        owner_address: vehicle.ownerAddress ?? '',
      });
    }
  }, [editing, reset, vehicle]);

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
    <form
      onSubmit={handleSubmit((values) => onSubmit(buildVehiclePayload(values)))}
      noValidate
      className="space-y-6"
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <FormField label="Vehicle Number" required error={errors.vehicle_number?.message}>
          <Input
            icon={Bus}
            placeholder="Enter vehicle number"
            {...register('vehicle_number')}
          />
        </FormField>

        <FormField label="Seating Capacity" required error={errors.seating_capacity?.message}>
          <Input
            icon={Users}
            type="number"
            min="1"
            placeholder="Enter seating capacity"
            {...register('seating_capacity')}
          />
        </FormField>

        <FormField label="Chassis Number" required error={errors.chassis_number?.message}>
          <Input
            icon={Hash}
            placeholder="Enter chassis number"
            {...register('chassis_number')}
          />
        </FormField>

        <FormField label="Registration Date" required error={errors.registration_date?.message}>
          <Input icon={Calendar} type="date" {...register('registration_date')} />
        </FormField>

        <FormField label="Owner Name" required error={errors.owner_name?.message}>
          <Input icon={User} placeholder="Enter owner name" {...register('owner_name')} />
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

        <FormField label="Owner Address" required error={errors.owner_address?.message}>
          <Input
            icon={MapPin}
            placeholder="Enter owner address"
            {...register('owner_address')}
          />
        </FormField>

        <FormField label="Created Date" required error={errors.created_date?.message}>
          <Input icon={Calendar} type="date" {...register('created_date')} />
        </FormField>

        <FormField label="Make / Model" required error={errors.vehicle_model?.message}>
          <Input
            icon={Bus}
            placeholder="Enter make or model"
            {...register('vehicle_model')}
          />
        </FormField>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" loading={submitting}>
          {editing ? 'Save changes' : 'Add Vehicle'}
        </Button>
      </div>
    </form>
  );
}
