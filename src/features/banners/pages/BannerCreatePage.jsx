import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowUpDown,
  Globe,
  Hash,
  ImagePlus,
  Link2,
  MousePointerClick,
  Smartphone,
  Type,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import {
  BANNER_CLICK_TYPE_OPTIONS,
  BANNER_SCREEN_OPTIONS,
} from '@/config/banners/banners.config';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { bannersService } from '@/services/banners/banners.service';
import {
  buildBannerFormData,
  createBannerSchema,
} from '@/utils/banners/banners.schemas';

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function BannerCreatePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createBannerSchema),
    defaultValues: {
      title: '',
      sort_order: '',
      click_type: 'NONE',
      screen: '',
      target_id: '',
      external_url: '',
      image: undefined,
    },
  });

  const clickType = useWatch({ control, name: 'click_type' });
  const screenValue = useWatch({ control, name: 'screen' });
  const selectedImage = useWatch({ control, name: 'image' });

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setValue('image', file, { shouldValidate: true });
  };

  const handleClearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setValue('image', undefined, { shouldValidate: true });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClickTypeChange = (nextType) => {
    setValue('click_type', nextType, { shouldValidate: true });
    if (nextType !== 'INTERNAL') {
      setValue('screen', '');
      setValue('target_id', '');
    }
    if (nextType !== 'EXTERNAL') {
      setValue('external_url', '');
    }
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const formData = buildBannerFormData(values);
      await bannersService.create(formData);
      toast.success('Banner created successfully.');
      navigate(ROUTES.banners);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Banner"
        description="Upload a promotional banner image and configure optional tap navigation."
        actions={
          <Button asChild variant="outline">
            <Link to={ROUTES.banners}>
              <ArrowLeft />
              Back to banners
            </Link>
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Banner Details</CardTitle>
            <CardDescription>
              Set banner title, display sort order, tap action, and upload a JPG, PNG, or WEBP
              image (under 5 MB).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <FormField label="Title" error={errors.title?.message} required>
                <Input
                  icon={Type}
                  iconClassName="text-primary"
                  placeholder="Enter banner title"
                  {...register('title')}
                />
              </FormField>

              <FormField label="Sort Order" error={errors.sort_order?.message} required>
                <Input
                  icon={ArrowUpDown}
                  iconClassName="text-primary"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 1"
                  {...register('sort_order')}
                />
              </FormField>

              <FormField label="On Tap (Click Type)" error={errors.click_type?.message} required>
                <Select value={clickType} onValueChange={handleClickTypeChange}>
                  <SelectTrigger icon={MousePointerClick} iconClassName="text-accent">
                    <SelectValue placeholder="Select tap action" />
                  </SelectTrigger>
                  <SelectContent>
                    {BANNER_CLICK_TYPE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            {clickType === 'INTERNAL' ? (
              <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4 md:grid-cols-2">
                <FormField label="Screen" error={errors.screen?.message} required>
                  <Select
                    value={screenValue || undefined}
                    onValueChange={(val) => setValue('screen', val, { shouldValidate: true })}
                  >
                    <SelectTrigger icon={Smartphone} iconClassName="text-primary">
                      <SelectValue placeholder="Select app screen" />
                    </SelectTrigger>
                    <SelectContent>
                      {BANNER_SCREEN_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField label="Target ID" error={errors.target_id?.message} required>
                  <Input
                    icon={Hash}
                    iconClassName="text-primary"
                    placeholder="Enter target route or pass ID"
                    {...register('target_id')}
                  />
                </FormField>
              </div>
            ) : null}

            {clickType === 'EXTERNAL' ? (
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <FormField label="External URL" error={errors.external_url?.message} required>
                  <Input
                    icon={Globe}
                    iconClassName="text-primary"
                    placeholder="https://example.com"
                    {...register('external_url')}
                  />
                </FormField>
              </div>
            ) : null}

            <FormField label="Banner Image" error={errors.image?.message} required>
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewUrl && selectedImage ? (
                  <div className="relative overflow-hidden rounded-lg border border-border bg-muted/20 p-3">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <img
                        src={previewUrl}
                        alt="Selected banner preview"
                        className="h-28 w-52 shrink-0 rounded-md border border-border object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {selectedImage.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(selectedImage.size)} · {selectedImage.type || 'Image'}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Link2 />
                            Replace Image
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={handleClearImage}
                          >
                            <X />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-input bg-muted/15 px-6 py-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/25"
                  >
                    <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <ImagePlus className="size-5" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      Click to upload banner image
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      JPG, PNG, or WEBP (maximum 5 MB)
                    </span>
                  </button>
                )}
              </div>
            </FormField>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(ROUTES.banners)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? 'Uploading Banner...' : 'Confirm'}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
