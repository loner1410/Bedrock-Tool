"use client";

import { Droppable, DroppableProps } from 'react-beautiful-dnd';
import { safeBool } from '@/lib/safeBool';

type SDProps = Omit<DroppableProps, 'isDropDisabled' | 'isCombineEnabled' | 'ignoreContainerClipping'> & {
  isDropDisabled?: unknown;
  isCombineEnabled?: unknown;
  ignoreContainerClipping?: unknown;
};

export function SafeDroppable(props: SDProps) {
  const {
    isDropDisabled, isCombineEnabled, ignoreContainerClipping,
    ...rest
  } = props as any;

  return (
    <Droppable
      {...rest}
      isDropDisabled={safeBool(isDropDisabled, false)}
      isCombineEnabled={safeBool(isCombineEnabled, false)}
      ignoreContainerClipping={safeBool(ignoreContainerClipping, false)}
    />
  );
}
