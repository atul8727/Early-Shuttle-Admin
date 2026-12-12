import { toast } from 'sonner';
import { RouteStopImportView } from '@/features/routeManagement/components/RouteStopImportView';
import { ROUTES } from '@/routes/routeConfig';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';
import { downloadBlob } from '@/utils/downloadBlob';

export default function RouteImportPage() {
  return (
    <RouteStopImportView
      backTo={ROUTES.routes}
      backLabel="Back to routes"
      title="Import Routes"
      description="Upload a CSV file to add routes in bulk."
      sampleFilename="routes-sample.csv"
      onDownloadSample={routeManagementService.downloadSample}
      onExportStops={async () => {
        const blob = await stopManagementService.export();
        downloadBlob(blob, 'stops.csv');
        toast.success('Stops CSV downloaded.');
      }}
      onUpload={(file) => routeManagementService.import(file)}
    />
  );
}
