import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton gap={6} boxes={['h-[28rem] lg:h-[24.75rem]', 'h-48', 'h-48']} />;
}
