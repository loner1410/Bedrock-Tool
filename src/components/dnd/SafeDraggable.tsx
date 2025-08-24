
"use client";

import { Draggable, DraggableProps } from 'react-beautiful-dnd';
import { safeBool } from '@/lib/safeBool';

type SGProps = Omit<DraggableProps, 'isDragDisabled' | 'disableInteractiveElementBlocking' | 'shouldRespectForcePress'> & {
  isDragDisabled?: unknown;
  disableInteractiveElementBlocking?: unknown;
  shouldRespectForcePress?: unknown;
  children: DraggableProps["children"];
};

export function SafeDraggable({
    isDragDisabled,
    disableInteractiveElementBlocking,
    shouldRespectForcePress,
    children,
    ...rest
  }: SGProps) {
  return (
    <Draggable
      {...(rest as DraggableProps)}
      isDragDisabled={safeBool(isDragDisabled, false)}
      disableInteractiveElementBlocking={safeBool(disableInteractiveElementBlocking, false)}
      shouldRespectForcePress={safeBool(shouldRespectForcePress, false)}
    >
      {children}
    </Draggable>
  );
}
