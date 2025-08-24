import * as React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type KanbanColumnProps = React.PropsWithChildren<{
  title: string;
  count: number;
  listProps?: React.HTMLAttributes<HTMLDivElement>;
  listRef?: React.Ref<HTMLDivElement>;
}>;

const KanbanColumn = React.forwardRef<
  HTMLDivElement,
  KanbanColumnProps & React.HTMLAttributes<HTMLDivElement>
>(({ title, count, children, className, listProps, listRef, ...props }, ref) => {
  return (
    <div ref={ref} className={cn("flex flex-col w-80 shrink-0", className)} {...props}>
      <div className="flex items-center justify-between p-2 mb-2">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">{title}</h2>
          <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
            {count}
          </span>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div 
          ref={listRef}
          {...listProps}
          className="flex flex-col gap-4 pr-3 h-[calc(100vh-220px)] min-h-8"
        >
          {children}
        </div>
      </ScrollArea>
    </div>
  );
});
KanbanColumn.displayName = "KanbanColumn";

export { KanbanColumn };
