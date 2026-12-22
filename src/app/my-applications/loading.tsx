import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton sub={2} boxes={['h-[35rem]', 'h-[35rem]']} />;
}
