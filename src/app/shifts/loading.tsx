import { PageSkeleton } from '@/components/ui';

export default function Loading() {
  return <PageSkeleton sub={0} lead="refresh" filter boxes={['h-[26rem] lg:h-[24rem]', 'h-[26rem] lg:h-[24rem]', 'h-[26rem] lg:h-[24rem]']} />;
}
