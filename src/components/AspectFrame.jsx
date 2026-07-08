import React from 'react';

export default function AspectFrame({ aspectRatio, frameStyle }) {
  if (aspectRatio === 'free') return null;

  return (
    <div className="aspect-overlay-container">
      <div 
        className="aspect-crop-frame" 
        style={{
          width: frameStyle.width,
          height: frameStyle.height,
          left: frameStyle.left,
          top: frameStyle.top,
          position: 'absolute'
        }}
      />
    </div>
  );
}
