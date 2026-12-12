import { ROUTE_MANAGEMENT_TABS } from '@/config/routeManagement/routeManagement.config';
import { RouteStopImportView } from '@/features/routeManagement/components/RouteStopImportView';
import { ROUTES } from '@/routes/routeConfig';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';

export default function StopImportPage() {
  return (
    <RouteStopImportView
      backTo={`${ROUTES.routes}?tab=${ROUTE_MANAGEMENT_TABS.stops}`}
      backLabel="Back to stops"
      title="Import Stops"
      description="Upload a CSV file to add stops in bulk."
      sampleFilename="stops-sample.csv"
      onDownloadSample={stopManagementService.downloadSample}
      onUpload={(file) => stopManagementService.import(file)}
    />
  );
}
