
"use client";

import { Droppable, DroppableProps } from 'react-beautiful-dnd';
import { safeBool } from '@/lib/safeBool';

type SDProps = Omit<DroppableProps, 'isDropDisabled' | 'isCombineEnabled' | 'ignoreContainerClipping'> & {
  isDropDisabled?: unknown;
  isCombineEnabled?: unknown;
  ignoreContainerClipping?: unknown;
  children: DroppableProps["children"];
};

export function SafeDroppable({
    isDropDisabled,
    isCombineEnabled,
    ignoreContainerClipping,
    children,
    ...rest
  }: SDProps) {
  return (
    <Droppable
      {...(rest as DroppableProps)}
      isDropDisabled={safeBool(isDropDisabled, false)}
      isCombineEnabled={safeBool(isCombineEnabled, false)}
      ignoreContainerClipping={safeBool(ignoreContainerClipping, false)}
    >
      {children}
    </Droppable>
  );
}
