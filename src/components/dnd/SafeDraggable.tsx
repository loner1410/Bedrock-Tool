"use client";

import { Draggable, DraggableProps } from 'react-beautiful-dnd';
import { safeBool } from '@/lib/safeBool';

type SGProps = Omit<DraggableProps, 'isDragDisabled' | 'disableInteractiveElementBlocking' | 'shouldRespectForcePress'> & {
  isDragDisabled?: unknown;
  disableInteractiveElementBlocking?: unknown;
  shouldRespectForcePress?: unknown;
};

export function SafeDraggable(props: SGProps) {
  const {
    isDragDisabled, disableInteractiveElementBlocking, shouldRespectForcePress,
    ...rest
  } = props as any;

  return (
    <Draggable
      {...rest}
      isDragDisabled={safeBool(isDragDisabled, false)}
      disableInteractiveElementBlocking={safeBool(disableInteractiveElementBlocking, false)}
      shouldRespectForcePress={safeBool(shouldRespectForcePress, false)}
    />
  );
}
