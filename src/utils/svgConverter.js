/**
 * Client-Side SVG-to-PNG Converter
 */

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
    image.addEventListener('error', (err) =>
      reject(new Error('Failed to load SVG as an image element: ' + err.message))
    );
    image.src = url;
  });

/**
 * Converts an SVG string into a high-DPI PNG Data URL
 * @param {string} svgString - The raw SVG content string
 * @param {Object} options - Conversion settings
 * @param {number} options.scale - Resolution multiplier (e.g. 1, 2, 4)
 * @param {boolean} options.transparent - Whether to omit the background rect
 * @returns {Promise<string>} PNG Data URL
 */
export async function svgToPng(svgString, options = { scale: 1, transparent: false }) {
  const scale = options.scale || 1;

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

  // 4. Serialize the SVG document back to string
  const serializer = new XMLSerializer();
  const serializedSvg = serializer.serializeToString(svgEl);

  // 5. Convert SVG string to a safe Data URL
  // encodeURIComponent is safe and clean for standard modern browsers
  const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serializedSvg);

  // 6. Load the SVG Data URL as an image
  const img = await urlToImage(svgUrl);

  // 7. Paint the image to an offscreen canvas at scaled resolution
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseWidth * scale);
  canvas.height = Math.round(baseHeight * scale);
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context.');
  }

  // Clear canvas (default transparent background)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw image scaled to fill the canvas
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // 8. Return PNG Data URL
  return canvas.toDataURL('image/png');
}
