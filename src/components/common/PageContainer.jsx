import { cn } from '@/lib/utils';

/** Standard page wrapper: consistent max width and vertical rhythm for every module page. */
export function PageContainer({ className, children }) {
  return <div className={cn('mx-auto w-full max-w-[88rem] space-y-6', className)}>{children}</div>;
}
