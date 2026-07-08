import React, { useState } from 'react';

export default function TextOverlay({ textProps, onChangeText, theme, frameStyle }) {
  const [isDragging, setIsDragging] = useState(false);

  if (!textProps.showOverlay) return null;

  // Handle Drag Start (mouse and touch)
  const startDrag = (clientX, clientY, currentTarget) => {
    setIsDragging(true);
    const textElement = currentTarget;
    const parentElement = textElement.parentElement;
    const parentRect = parentElement.getBoundingClientRect();
    const rect = textElement.getBoundingClientRect();
    const initialLeft = rect.left - parentRect.left;
    const initialTop = rect.top - parentRect.top;

    const handleDragMove = (currentX, currentY) => {
      const deltaX = currentX - clientX;
      const deltaY = currentY - clientY;
      let newLeft = initialLeft + deltaX;
      let newTop = initialTop + deltaY;

      // Constrain boundaries within parent box
      newLeft = Math.max(0, Math.min(newLeft, parentRect.width - rect.width));
      newTop = Math.max(0, Math.min(newTop, parentRect.height - rect.height));

      // Calculate percentage positions
      const pctX = (newLeft / parentRect.width) * 100;
      const pctY = (newTop / parentRect.height) * 100;

      onChangeText({
        ...textProps,
        posX: pctX,
        posY: pctY
      });
    };

    const handleMouseMove = (e) => {
      handleDragMove(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleDragEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleDragEnd);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleDragEnd);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleDragEnd);
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    startDrag(e.clientX, e.clientY, e.currentTarget);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length > 0) {
      startDrag(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget);
    }
  };

  // Build styling
  const textGroupStyle = {
    left: `${textProps.posX}%`,
    top: `${textProps.posY}%`,
    fontFamily: textProps.fontFamily,
    color: theme.textColor,
    textAlign: textProps.alignment,
    alignItems: textProps.alignment === 'center' ? 'center' : textProps.alignment === 'right' ? 'flex-end' : 'flex-start'
  };

  return (
    <div className="text-overlay-wrapper" style={frameStyle}>
      <div
        className={`draggable-text-group ${isDragging ? 'dragging' : ''}`}
        style={textGroupStyle}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {textProps.title && (
          <h2 className="overlay-title" style={{ fontSize: '1.85rem' }}>
            {textProps.title}
          </h2>
        )}
        {textProps.subtitle && (
          <p className="overlay-subtitle" style={{ fontSize: '0.9rem' }}>
            {textProps.subtitle}
          </p>
        )}
        {textProps.showCoords && textProps.coords && (
          <p className="overlay-coords">
            {textProps.coords}
          </p>
        )}
      </div>
    </div>
  );
}
