import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Tag } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { getErrorMessage } from '@/services/api/apiError';
import { holidaysService } from '@/services/holidays/holidays.service';
import {
  buildCreateHolidayPayload,
  buildEditHolidayPayload,
  holidaySchema,
} from '@/utils/holidays/holidays.schemas';

function HolidayDialogBody({ holiday, onClose, onSaved }) {
  const editing = Boolean(holiday?.id);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(holidaySchema),
    defaultValues: {
      holiday_name: holiday?.holidayName ?? '',
      holiday_date: holiday?.holidayDate ?? '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editing) {
        const payload = buildEditHolidayPayload(values, holiday.isActive);
        await holidaysService.update(holiday.id, payload);
        toast.success('Holiday updated successfully.');
      } else {
        const payload = buildCreateHolidayPayload(values);
        await holidaysService.create(payload);
        toast.success('Holiday added successfully.');
      }
      onSaved?.();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DialogContent className="max-w-xl">
      <DialogHeader>
        <DialogTitle>{editing ? 'Edit Holiday' : 'Add Holiday'}</DialogTitle>
        <DialogDescription>
          {editing
            ? 'Update holiday details shown across the platform.'
            : 'Add a new holiday. It will be visible across the platform.'}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Holiday Name" error={errors.holiday_name?.message} required>
            <Input
              icon={Tag}
              iconClassName="text-primary"
              placeholder="e.g. Gandhi Jayanti"
              {...register('holiday_name')}
            />
          </FormField>

          <FormField label="Holiday Date" error={errors.holiday_date?.message} required>
            <Input
              icon={Calendar}
              iconClassName="text-primary"
              type="date"
              {...register('holiday_date')}
            />
          </FormField>
        </div>

        <DialogFooter className="border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? (editing ? 'Updating...' : 'Saving...') : 'Confirm'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export function HolidayFormDialog({ open, onOpenChange, holiday, onSaved }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <HolidayDialogBody
          key={holiday?.id || 'create'}
          holiday={holiday}
          onClose={() => onOpenChange(false)}
          onSaved={onSaved}
        />
      ) : null}
    </Dialog>
  );
}
