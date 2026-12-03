import { GalleryHorizontal, ImageOff, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { BANNER_STATUS_OPTIONS } from '@/config/banners/banners.config';
import { useBanners } from '@/hooks/banners/useBanners';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { bannersService } from '@/services/banners/banners.service';

function BannerThumbnail({ banner, onPreview }) {
  const [broken, setBroken] = useState(false);

  if (!banner.imageUrl || broken) {
    return (
      <div className="flex h-12 w-24 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
        <ImageOff className="size-4" />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(banner)}
      className="group relative block overflow-hidden rounded-md border border-border bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      aria-label={`Preview ${banner.title || 'banner'}`}
    >
      <img
        src={banner.imageUrl}
        alt={banner.title || 'Promotional banner'}
        onError={() => setBroken(true)}
        className="h-12 w-24 object-cover transition-transform duration-200 group-hover:scale-105"
      />
    </button>
  );
}

function getClickTypeVariant(clickType) {
  if (clickType === 'INTERNAL') return 'primary';
  if (clickType === 'EXTERNAL') return 'accent';
  return 'neutral';
}

export default function BannerManagementPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [statusTarget, setStatusTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const { data: banners, loading, error, refresh } = useBanners();

  const filteredBanners = useMemo(() => {
    const needle = deferredSearch.trim().toLowerCase();
    return (banners ?? []).filter((banner) => {
      if (needle && !banner.title.toLowerCase().includes(needle)) {
        return false;
      }
      if (status === 'true' && !banner.isActive) return false;
      if (status === 'false' && banner.isActive) return false;
      return true;
    });
  }, [banners, deferredSearch, status]);

  const hasFilters = Boolean(search.trim()) || status !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setStatus('ALL');
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      await bannersService.toggleStatus(statusTarget.id, nextActive);
      toast.success(`${statusTarget.title || 'Banner'} is now ${nextActive ? 'active' : 'inactive'}.`);
      setStatusTarget(null);
      refresh();
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await bannersService.remove(deleteTarget.id);
      toast.success(`${deleteTarget.title || 'Banner'} deleted permanently.`);
      setDeleteTarget(null);
      refresh();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setBusyId(null);
    }
  };

  const nextStatusLabel = statusTarget?.isActive ? 'INACTIVE' : 'ACTIVE';
  const isActivating = nextStatusLabel === 'ACTIVE';

  const columns = [
    {
      key: 'image',
      header: 'Image',
      className: 'w-32',
      cell: (banner) => <BannerThumbnail banner={banner} onPreview={setPreviewTarget} />,
    },
    {
      key: 'title',
      header: 'Title',
      className: 'min-w-48 font-semibold text-foreground',
      cell: (banner) => banner.title || 'N/A',
    },
    {
      key: 'sortOrder',
      header: 'Sort Order',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (banner) => banner.sortOrder ?? 'N/A',
    },
    {
      key: 'clickType',
      header: 'On Tap',
      className: 'whitespace-nowrap',
      cell: (banner) => (
        <Badge variant={getClickTypeVariant(banner.clickType)}>
          {banner.clickTypeLabel || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (banner) => (
        <Switch
          checked={banner.isActive}
          disabled={busyId === banner.id}
          onCheckedChange={() => setStatusTarget(banner)}
          aria-label={`Set banner ${banner.title || ''} ${banner.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (banner) => (
        <Button
          size="icon"
          variant="ghost"
          disabled={busyId === banner.id}
          onClick={() => setDeleteTarget(banner)}
          aria-label={`Delete banner ${banner.title || ''}`}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Banner Management"
        description="Manage promotional banners shown on the app."
        actions={
          <Button asChild>
            <Link to={ROUTES.bannerCreate}>
              <Plus />
              Add Banner
            </Link>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search banner title..."
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BANNER_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasFilters ? (
                <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcw />
                  Reset
                </Button>
              ) : null}
            </div>
          }
        />

        <DataTable
          columns={columns}
          data={filteredBanners}
          loading={loading && banners.length === 0}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={GalleryHorizontal}
              title="No banners found"
              description="Try adjusting your search or status filter, or upload a new banner."
              action={
                <Button asChild>
                  <Link to={ROUTES.bannerCreate}>
                    <Plus />
                    Add Banner
                  </Link>
                </Button>
              }
            />
          }
        />
      </Card>

      <Dialog
        open={Boolean(previewTarget)}
        onOpenChange={(open) => {
          if (!open) setPreviewTarget(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewTarget?.title || 'Banner Preview'}</DialogTitle>
          </DialogHeader>
          {previewTarget?.imageUrl ? (
            <img
              src={previewTarget.imageUrl}
              alt={previewTarget.title || 'Banner preview'}
              className="max-h-[70vh] w-full rounded-lg border border-border object-contain"
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmAlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        tone={isActivating ? 'primary' : 'destructive'}
        icon={GalleryHorizontal}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          { label: 'Title', value: statusTarget?.title || 'N/A' },
          { label: 'Sort Order', value: statusTarget?.sortOrder ?? 'N/A' },
          { label: 'On Tap', value: statusTarget?.clickTypeLabel || 'N/A' },
        ]}
        title="Update Banner Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change this banner status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />

      <ConfirmAlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        tone="destructive"
        icon={Trash2}
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        details={[
          { label: 'Title', value: deleteTarget?.title || 'N/A' },
          { label: 'Sort Order', value: deleteTarget?.sortOrder ?? 'N/A' },
          { label: 'On Tap', value: deleteTarget?.clickTypeLabel || 'N/A' },
        ]}
        title="Delete Banner"
        highlightText={deleteTarget?.title || ''}
        description="This banner will be permanently deleted and cannot be recovered."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  );
}
