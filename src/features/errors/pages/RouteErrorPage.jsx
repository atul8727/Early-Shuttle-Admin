import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ErrorState } from '@/components/feedback/ErrorState';

/** Router errorElement: shows a friendly screen instead of a blank page if rendering crashes. */
export default function RouteErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <ErrorState
        className="min-h-screen"
        title="Page not found"
        message="This page does not exist."
      />
    );
  }
  return (
    <ErrorState
      className="min-h-screen"
      title="Something broke on this page"
      message="Reload the page. If it keeps happening, tell the development team."
      onRetry={() => window.location.reload()}
      retryLabel="Reload"
    />
  );
}
