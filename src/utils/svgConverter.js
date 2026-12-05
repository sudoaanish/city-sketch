/**
 * Client-Side SVG-to-PNG Converter
 */

// Browsers/GPUs cannot allocate arbitrarily large canvases. Chrome's absolute
// maximum is 16384 x 16384, but many GPUs only support 8192 (or even 4096) and
// some browsers cap the total area. Exceeding the real limit makes toBlob()
// silently return a blank image, so we default to a safe 8192 px square.
const DEFAULT_MAX_CANVAS_DIMENSION = 8192;
const ABSOLUTE_MAX_CANVAS_DIMENSION = 16384;

/**
 * Load a URL as an HTMLImageElement
 * @param {string} url
 * @returns {Promise<HTMLImageElement>}
 */
const urlToImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', () =>
      reject(new Error('Failed to load SVG as an image element.'))
    );
    image.src = url;
  });

/**
 * Clamp the requested pixel ratio so the target canvas stays within the
 * maximum texture/canvas size reported by the GPU (or a safe fallback).
 * Returns a scale <= requestedScale.
 */
function fitScaleToCanvasLimits(baseWidth, baseHeight, requestedScale, maxDimension) {
  const limit = Math.min(maxDimension, ABSOLUTE_MAX_CANVAS_DIMENSION);
  const maxArea = limit * limit;
  const widthScale = limit / baseWidth;
  const heightScale = limit / baseHeight;
  const areaScale = Math.sqrt(maxArea / (baseWidth * baseHeight));

  return Math.min(requestedScale, widthScale, heightScale, areaScale);
}

/**
 * Convert a canvas to a PNG Blob.
 * toBlob is preferred over toDataURL for large exports: a base64 data URL of a
 * print-resolution poster can be tens of megabytes, and browsers can silently
 * fail to download data URLs that large.
 */
const canvasToBlob = (canvas) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(
          new Error(
            'The browser could not create a PNG at this resolution. Try a lower export scale.'
          )
        );
      }
    }, 'image/png');
  });

/**
 * Converts an SVG string into a high-DPI PNG Blob
 * @param {string} svgString - The raw SVG content string
 * @param {Object} options - Conversion settings
 * @param {number} options.scale - Resolution multiplier (e.g. 1, 2, 4)
 * @param {boolean} options.transparent - Whether to omit the background rect
 * @param {number} options.maxDimension - Maximum canvas edge in pixels
 * @returns {Promise<Blob>} PNG Blob
 */
export async function svgToPng(svgString, options = {}) {
  const requestedScale = options.scale || 1;
  const maxDimension = options.maxDimension || DEFAULT_MAX_CANVAS_DIMENSION;

  // 1. Parse the SVG string into a DOM document
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');

  if (!svgEl) {
    throw new Error('Invalid SVG content: no root <svg> element found.');
  }

  // 2. Handle transparency
  if (options.transparent) {
    // Find the first rect element (which is the background color rect) and remove it
    const bgRect = svgEl.querySelector('rect');
    if (bgRect && bgRect.getAttribute('width') === '100%' && bgRect.getAttribute('height') === '100%') {
      bgRect.remove();
    }
  }

  // 3. Retrieve base SVG dimensions
  const baseWidth = parseFloat(svgEl.getAttribute('width') || '800');
  const baseHeight = parseFloat(svgEl.getAttribute('height') || '600');

  if (!Number.isFinite(baseWidth) || !Number.isFinite(baseHeight) || baseWidth <= 0 || baseHeight <= 0) {
    throw new Error('Invalid SVG dimensions.');
  }

  // 4. Serialize the SVG document back to string
  const serializer = new XMLSerializer();
  const serializedSvg = serializer.serializeToString(svgEl);

  // 5. Load the SVG as an image. A Blob URL avoids data-URL length limits for
  // large city exports (a complex SVG can easily be several megabytes).
  const svgUrl = URL.createObjectURL(
    new Blob([serializedSvg], { type: 'image/svg+xml;charset=utf-8' })
  );

  let img;
  try {
    img = await urlToImage(svgUrl);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // 6. Paint the image to an offscreen canvas at the requested scale, reduced
  // when necessary to fit within the browser's maximum canvas size.
  const scale = fitScaleToCanvasLimits(baseWidth, baseHeight, requestedScale, maxDimension);
  if (scale < requestedScale) {
    console.warn(
      `Requested export scale ${requestedScale}x exceeds the ${maxDimension}px canvas limit; using ${scale.toFixed(2)}x instead.`
    );
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(baseWidth * scale));
  canvas.height = Math.max(1, Math.floor(baseHeight * scale));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context.');
  }

  // Clear canvas (default transparent background)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw image scaled to fill the canvas
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // 7. Return the PNG as a Blob (avoids data-URL size limits on download)
  return canvasToBlob(canvas);
}
