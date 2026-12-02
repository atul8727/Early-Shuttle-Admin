import { Construction } from 'lucide-react';
import { useLocation } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Card } from '@/components/ui/Card';
import { findNavItem } from '@/config/navigation/navigation.config';

/** Local stand-in for every module that is not built yet. It makes no API calls and shows no data. */
export default function ModulePlaceholderPage() {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);
  const Icon = item?.icon ?? Construction;

  return (
    <PageContainer>
      <PageHeader title={item?.label ?? 'Module'} description={item?.description} />
      <Card>
        <EmptyState
          icon={Icon}
          title={`${item?.label ?? 'This module'} is not built yet`}
          description="This page is a placeholder. It does not load any data. We will build it next, using the shared layout and components."
        />
      </Card>
    </PageContainer>
  );
}
