import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton gap={6} boxes={['h-[12.75rem] sm:h-[8.25rem]', 'h-[26rem]', 'h-[26rem]']} />;
}
