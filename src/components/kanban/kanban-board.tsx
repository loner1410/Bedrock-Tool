
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { DragDropContext, DropResult } from 'react-beautiful-dnd';

export function KanbanBoard({ children, className, onDragEnd }: { children: ReactNode; className?: string, onDragEnd?: (result: DropResult) => void }) {
  return (
    <DragDropContext onDragEnd={onDragEnd || (() => {})}>
      <ScrollArea className="w-full whitespace-nowrap rounded-md">
        <div className={cn('flex gap-4 pb-4', className)}>{children}</div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </DragDropContext>
  );
}
