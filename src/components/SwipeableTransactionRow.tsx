import React, { useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

interface SwipeableTransactionRowProps {
  onClick: () => void;
  onDelete: () => void;
  deleteAriaLabel: string;
  children: React.ReactNode;
  className?: string;
}

export const SwipeableTransactionRow: React.FC<SwipeableTransactionRowProps> = ({
  onClick,
  onDelete,
  deleteAriaLabel,
  children,
  className = '',
}) => {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const baseOffsetRef = useRef(0);
  const startTimeRef = useRef(0);
  const lockRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const didDragRef = useRef(false);

  const requestDelete = () => {
    setOffsetX(0);
    onDelete();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    baseOffsetRef.current = offsetX;
    startTimeRef.current = Date.now();
    lockRef.current = 'none';
    didDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (lockRef.current === 'none') {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        lockRef.current = 'vertical';
        setIsDragging(false);
        return;
      }
      if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
        lockRef.current = 'horizontal';
        didDragRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore environments where pointer capture is unavailable
        }
      }
    }

    if (lockRef.current === 'horizontal') {
      const nextOffset = Math.min(0, Math.max(-160, baseOffsetRef.current + dx));
      setOffsetX(nextOffset);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);

    if (lockRef.current === 'horizontal') {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      const elapsed = Math.max(1, Date.now() - startTimeRef.current);
      const dx = e.clientX - startXRef.current;
      const leftwardVelocity = -dx / elapsed;

      if (offsetX <= -115 || (offsetX <= -65 && leftwardVelocity > 0.5)) {
        requestDelete();
      } else if (offsetX <= -40) {
        setOffsetX(-88);
      } else {
        setOffsetX(0);
      }
    }

    lockRef.current = 'none';
  };

  const handleRowClick = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (offsetX < -10) {
      setOffsetX(0);
      return;
    }
    onClick();
  };

  const revealProgress = Math.min(1, Math.abs(offsetX) / 88);
  const fullSwipeArmed = offsetX <= -115;

  return (
    <div className="relative overflow-hidden">
      {/* Revealed Crimson Delete Action Underlay */}
      <div
        className={`absolute inset-y-0 right-0 flex items-stretch justify-end transition-colors duration-150 ${
          fullSwipeArmed ? 'bg-[#A80B1D]' : 'bg-[#CE1126]'
        }`}
        style={{
          width: `${Math.max(88, Math.abs(offsetX) + 8)}px`,
          opacity: revealProgress > 0.04 ? 1 : 0,
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            requestDelete();
          }}
          aria-label={deleteAriaLabel}
          tabIndex={offsetX <= -40 ? 0 : -1}
          className="flex w-[88px] flex-col items-center justify-center gap-1 text-white text-[11px] font-semibold transition-transform duration-150"
          style={{
            transform: `scale(${0.86 + revealProgress * 0.14})`,
          }}
        >
          <Trash2 className="h-4 w-4" />
          <span>{fullSwipeArmed ? 'Release' : 'Delete'}</span>
        </button>
      </div>

      {/* Foreground Swipeable Transaction Row */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClick={handleRowClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleRowClick();
          } else if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            requestDelete();
          }
        }}
        style={{
          transform: `translate3d(${offsetX}px, 0, 0)`,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative z-10 w-full touch-pan-y select-none cursor-pointer bg-white dark:bg-[#111B29] hover:bg-slate-50 dark:hover:bg-slate-800/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#003B71] ${className}`}
      >
        {children}
      </div>
    </div>
  );
};
