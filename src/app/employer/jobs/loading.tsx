import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton gap={6} sub={2} action boxes={['h-[22rem]', 'h-[22rem]']} />;
}
