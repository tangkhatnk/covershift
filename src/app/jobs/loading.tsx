import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton sub={4} action boxes={['h-[21rem] sm:h-[18rem] lg:h-[14rem]', 'h-[24rem]', 'h-[24rem]']} />;
}
