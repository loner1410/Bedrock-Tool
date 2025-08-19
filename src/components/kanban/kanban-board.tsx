import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function KanbanBoard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ScrollArea className="w-full whitespace-nowrap rounded-md">
      <div className={cn('flex gap-4 pb-4', className)}>{children}</div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
