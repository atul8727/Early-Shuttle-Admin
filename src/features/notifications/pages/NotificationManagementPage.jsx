import { zodResolver } from '@hookform/resolvers/zod';
import { Bell, FileSpreadsheet, Send, Tag, Type, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  NOTIFICATION_MODES,
  NOTIFICATION_SEND_TO_OPTIONS,
  NOTIFICATION_TEMPLATES,
} from '@/config/notifications/notifications.config';
import { UserSelector } from '@/features/notifications/components/UserSelector';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { notificationsService } from '@/services/notifications/notifications.service';
import {
  buildBroadcastPayload,
  buildCsvFormData,
  buildSendOnePayload,
  notificationSchema,
} from '@/utils/notifications/notifications.schemas';

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function NotificationManagementPage() {
  const fileInputRef = useRef(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [selectedUserObj, setSelectedUserObj] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    register,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      send_to: NOTIFICATION_MODES.allUsers,
      type: 'CUSTOM',
      title: '',
      body: '',
      user_id: '',
      file: undefined,
    },
  });

  const sendTo = useWatch({ control, name: 'send_to' });
  const notificationType = useWatch({ control, name: 'type' });
  const userId = useWatch({ control, name: 'user_id' });
  const csvFile = useWatch({ control, name: 'file' });

  const handleSendToChange = (nextMode) => {
    setValue('send_to', nextMode, { shouldValidate: false });
    if (nextMode !== NOTIFICATION_MODES.specificUser) {
      setValue('user_id', '');
      setSelectedUserObj(null);
    }
    if (nextMode !== NOTIFICATION_MODES.csvUsers) {
      setValue('file', undefined);
      setFileInputKey((k) => k + 1);
    }
  };

  const handleTypeChange = (nextType) => {
    setValue('type', nextType, { shouldValidate: true });
    const template = NOTIFICATION_TEMPLATES.find((item) => item.value === nextType);
    if (template && nextType !== 'CUSTOM') {
      setValue('title', template.title, { shouldValidate: true });
      setValue('body', template.body, { shouldValidate: true });
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setValue('file', file, { shouldValidate: true });
  };

  const handleClearFile = () => {
    setValue('file', undefined, { shouldValidate: true });
    setFileInputKey((k) => k + 1);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (values.send_to === NOTIFICATION_MODES.specificUser) {
        await notificationsService.sendToUser(buildSendOnePayload(values));
        toast.success('Notification sent successfully.');
      } else if (values.send_to === NOTIFICATION_MODES.csvUsers) {
        await notificationsService.sendCsv(buildCsvFormData(values));
        toast.success('CSV notification sent successfully.');
      } else {
        await notificationsService.broadcast(buildBroadcastPayload(values));
        toast.success('Notification sent to all users successfully.');
      }

      reset({
        send_to: values.send_to,
        type: 'CUSTOM',
        title: '',
        body: '',
        user_id: '',
        file: undefined,
      });
      setSelectedUserObj(null);
      setFileInputKey((k) => k + 1);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel =
    sendTo === NOTIFICATION_MODES.specificUser
      ? 'Send to User'
      : sendTo === NOTIFICATION_MODES.csvUsers
        ? 'Send to CSV Users'
        : 'Send to All Users';

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Notification Management"
        description="Send targeted push notifications to a single rider, CSV user list, or broadcast to all users."
      />

      <Card>
        <CardHeader className="flex flex-row items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Bell className="size-4" />
          </span>
          <div>
            <CardTitle>Send Notification</CardTitle>
            <CardDescription>
              Choose recipients, pick a template or customize message content, and send.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField label="Send To" error={errors.send_to?.message} required>
              <RadioGroup
                value={sendTo}
                onValueChange={handleSendToChange}
                className="flex flex-wrap gap-3"
              >
                {NOTIFICATION_SEND_TO_OPTIONS.map((option) => {
                  const selected = sendTo === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-control border px-3.5 py-2 text-sm font-medium transition-colors',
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

            {sendTo === NOTIFICATION_MODES.specificUser ? (
              <FormField label="Select User" error={errors.user_id?.message} required>
                <UserSelector
                  value={userId}
                  selectedUser={selectedUserObj}
                  onSelect={(user) => {
                    setSelectedUserObj(user);
                    setValue('user_id', user.id, { shouldValidate: true });
                  }}
                />
              </FormField>
            ) : null}

            {sendTo === NOTIFICATION_MODES.csvUsers ? (
              <FormField label="CSV File" error={errors.file?.message} required>
                <div>
                  <input
                    key={fileInputKey}
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {csvFile ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                          <FileSpreadsheet className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {csvFile.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(csvFile.size)}
                          </p>
                        </div>
                      </div>
                      <Button type="button" size="sm" variant="ghost" onClick={handleClearFile}>
                        <X />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-dashed border-input bg-muted/15 px-4 py-5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-primary-soft/25 hover:text-foreground"
                    >
                      <Upload className="size-4 text-primary" />
                      <span>Click to upload `.csv` users file</span>
                    </button>
                  )}
                </div>
              </FormField>
            ) : null}

            <FormField label="Notification Type" error={errors.type?.message} required>
              <Select value={notificationType} onValueChange={handleTypeChange}>
                <SelectTrigger icon={Tag} iconClassName="text-primary">
                  <SelectValue placeholder="Select notification type" />
                </SelectTrigger>
                <SelectContent>
                  {NOTIFICATION_TEMPLATES.map((template) => (
                    <SelectItem key={template.value} value={template.value}>
                      {template.label} ({template.value})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Title" error={errors.title?.message} required>
              <Input
                icon={Type}
                iconClassName="text-primary"
                placeholder="Notification title"
                {...register('title')}
              />
            </FormField>

            <FormField label="Message" error={errors.body?.message} required>
              <Textarea
                rows={4}
                placeholder="Notification message"
                {...register('body')}
              />
            </FormField>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={submitting}>
                <Send />
                {submitting ? 'Sending...' : submitLabel}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
