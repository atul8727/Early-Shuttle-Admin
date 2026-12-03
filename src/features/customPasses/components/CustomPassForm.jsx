import { zodResolver } from '@hookform/resolvers/zod';
import { BadgePercent, CalendarClock, Hash } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import { cn } from '@/lib/utils';
import {
  buildCustomPassPayload,
  createCustomPassSchema,
  editCustomPassSchema,
} from '@/utils/customPasses/customPasses.schemas';

export function CustomPassForm({
  mode = 'create',
  customPass,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const editing = mode === 'edit';

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editing ? editCustomPassSchema : createCustomPassSchema),
    defaultValues: {
      name: customPass?.name ?? '',
      validity_period:
        customPass?.validityPeriod !== null && customPass?.validityPeriod !== undefined
          ? String(customPass.validityPeriod)
          : '',
      rides:
        customPass?.rides !== null && customPass?.rides !== undefined
          ? String(customPass.rides)
          : '',
      carry_forward_enabled:
        customPass?.carryForwardEnabled !== undefined
          ? String(Boolean(customPass.carryForwardEnabled))
          : '',
    },
  });

  const carryForward = useWatch({ control, name: 'carry_forward_enabled' });

  const handleFormSubmit = (values) => onSubmit(buildCustomPassPayload(values));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Custom Pass Details</CardTitle>
          <CardDescription>
            Configure the pass type name, validity duration in days, total rides, and carry forward
            setting.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <FormField label="Pass name" error={errors.name?.message} required>
            <Input
              icon={BadgePercent}
              iconClassName="text-primary"
              placeholder="Enter pass name"
              {...register('name')}
            />
          </FormField>

          <FormField label="Validity period (in day)" error={errors.validity_period?.message} required>
            <Input
              icon={CalendarClock}
              iconClassName="text-primary"
              type="number"
              min="1"
              step="1"
              placeholder="Enter validity period"
              {...register('validity_period')}
            />
          </FormField>

          <FormField label="Number of rides" error={errors.rides?.message} required>
            <Input
              icon={Hash}
              iconClassName="text-primary"
              type="number"
              min="1"
              step="1"
              placeholder="Enter number of rides"
              {...register('rides')}
            />
          </FormField>

          <FormField
            label="Carry forward enable"
            error={errors.carry_forward_enabled?.message}
            required
          >
            <RadioGroup
              value={carryForward}
              onValueChange={(value) =>
                setValue('carry_forward_enabled', value, { shouldValidate: true })
              }
              className="grid grid-cols-2 gap-3"
            >
              {[
                { value: 'true', label: 'Yes' },
                { value: 'false', label: 'No' },
              ].map((option) => {
                const selected = carryForward === option.value;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      'flex h-10 cursor-pointer items-center gap-2.5 rounded-control border px-3 text-sm font-medium transition-colors',
                      selected
                        ? 'border-primary bg-primary-soft text-foreground'
                        : 'border-input bg-card text-foreground hover:border-primary/50',
                    )}
                  >
                    <RadioGroupItem value={option.value} />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </RadioGroup>
          </FormField>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting}>
          {submitting
            ? editing
              ? 'Updating Custom Pass...'
              : 'Creating Custom Pass...'
            : editing
              ? 'Update Custom Pass'
              : 'Confirm'}
        </Button>
      </div>
    </form>
  );
}
