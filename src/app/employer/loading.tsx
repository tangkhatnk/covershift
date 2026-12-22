import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton gap={6} sub={2} action boxes={['h-[28rem]', 'h-[24rem]']} />;
}
