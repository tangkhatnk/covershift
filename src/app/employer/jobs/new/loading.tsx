import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton gap={6} sub={3} boxes={['h-[40rem]']} />;
}
