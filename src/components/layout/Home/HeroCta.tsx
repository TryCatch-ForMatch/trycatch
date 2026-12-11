import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

// O botão é o mesmo para quem está logado ou não: leva a "Como fazer parte".
// Quem está logado chega ao dashboard pelo menu do topo.
export default function HeroCta() {
  return (
    <Button
      asChild
      className="flex h-10 justify-between rounded-[84px] bg-gray-400 p-[3px] pl-5 hover:bg-gray-400/90 xxl:h-16 xxl:w-auto xxl:pr-2"
    >
      <Link href="/how-to-join">
        <span className="text-[14px] font-medium md:text-[16px] lg:pr-2 xxl:text-[20px]">
          Como fazer parte
        </span>
        <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white xxl:h-[50px] xxl:w-[50px]">
          <ArrowUpRight
            aria-hidden
            className="h-5 w-5 text-gray-400 xxl:h-7! xxl:w-7!"
          />
        </span>
      </Link>
    </Button>
  );
}
