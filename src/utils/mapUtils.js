import maplibregl from 'maplibre-gl';

// 5 beautiful map presets
export const PRESETS = [
  {
    id: 'midnight',
    name: 'Midnight Slate',
    backgroundColor: '#0f172a', // Slate 900
    roadColor: '#38bdf8', // Light blue/cyan
    waterColor: '#1e293b', // Slate 800
    buildingColor: '#334155', // Slate 700
    landuseColor: '#020617', // Slate 950
    textColor: '#ffffff',
    roadWidthMultiplier: 1.0,
    showWater: true,
    showBuildings: false,
    showBuildings3D: false,
    showLanduse: true,
    showBoundaryOutline: false,
  },
  {
    id: 'vintage',
    name: 'Vintage Sand',
    backgroundColor: '#F7F2E8', // Warm parchment
    roadColor: '#2C2B29', // Charcoal
    waterColor: '#A6C3CF', // Muted slate-blue
    buildingColor: '#E6DEC9', // Slightly darker warm
    landuseColor: '#EBE2CD',
    textColor: '#2C2B29',
    roadWidthMultiplier: 1.1,
    showWater: true,
    showBuildings: false,
    showBuildings3D: false,
    showLanduse: true,
    showBoundaryOutline: true,
  },
  {
    id: 'nordic',
    name: 'Nordic Forest',
    backgroundColor: '#24302b', // Deep forest pine
    roadColor: '#E6F0EA', // Mint cream
    waterColor: '#151e1b', // Ink green
    buildingColor: '#33443d', // Dark pine
    landuseColor: '#1a2420',
    textColor: '#E6F0EA',
    roadWidthMultiplier: 1.0,
    showWater: true,
    showBuildings: false,
    showBuildings3D: false,
    showLanduse: true,
    showBoundaryOutline: true,
  },
  {
    id: 'cyberpunk',
    name: 'Cyber Neon',
    backgroundColor: '#0b0914', // Pitch purple
    roadColor: '#ff007f', // Hot neon pink
    waterColor: '#1d1233', // Deep violet
    buildingColor: '#3d1259', // Dark neon purple
    landuseColor: '#110d21',
    textColor: '#00ffff', // Cyan
    roadWidthMultiplier: 1.2,
    showWater: true,
    showBuildings: true,
    showBuildings3D: true,
    showLanduse: false,
    showBoundaryOutline: true,
  },
  {
    id: 'minimalist',
    name: 'Mono Light',
    backgroundColor: '#ffffff',
    roadColor: '#000000',
    waterColor: '#e4e4e7', // Light gray
    buildingColor: '#f4f4f5', // Extra light gray
    landuseColor: '#fafafa',
    textColor: '#000000',
    roadWidthMultiplier: 0.9,
    showWater: true,
    showBuildings: false,
    showBuildings3D: false,
    showLanduse: true,
    showBoundaryOutline: true,
  }
];

// Helper to create inverted polygon mask
export function createInvertedMask(geojson) {
  if (!geojson) return null;
  // World bounds ring (winding direction counter-clockwise)
  const worldRing = [
    [-180, 90],
    [-180, -90],
    [180, -90],
    [180, 90],
    [-180, 90]
  ];

  if (geojson.type === 'Polygon') {
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [worldRing, ...geojson.coordinates]
      }
    };
  } else if (geojson.type === 'MultiPolygon') {
    const rings = [worldRing];
    for (const polygon of geojson.coordinates) {
      // In a MultiPolygon, each polygon element is coordinates: [outer, inner1, inner2...]
      for (const ring of polygon) {
        rings.push(ring);
      }
    }
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: rings
      }
    };
  }
  return null;
}

// Helper to style MapLibre layers based on options
export function applyMapStyles(map, options) {
  if (!map || !map.getStyle()) return;

  const style = map.getStyle();
  if (!style || !style.layers) return;

  // 1. Update background color
  if (map.getLayer('background')) {
    map.setPaintProperty('background', 'background-color', options.backgroundColor);
  }

  // 2. Update mask layer color
  if (map.getLayer('mask-layer')) {
    map.setPaintProperty('mask-layer', 'fill-color', options.backgroundColor);
  }

  // 3. Update boundary outline
  if (map.getLayer('boundary-outline-layer')) {
    map.setPaintProperty('boundary-outline-layer', 'line-color', options.roadColor);
    map.setLayoutProperty('boundary-outline-layer', 'visibility', options.showBoundaryOutline ? 'visible' : 'none');
  }

  // Define base road widths for different classes
  const baseRoadWidths = [
    'match',
    ['get', 'class'],
    'motorway', 3.0,
    'trunk', 2.5,
    'primary', 2.0,
    'secondary', 1.5,
    'tertiary', 1.2,
    'minor', 0.8,
    'service', 0.5,
    'path', 0.3,
    0.6 // Default width
  ];

  // Iterate over all layers and apply paint properties
  style.layers.forEach((layer) => {
    const sourceLayer = layer['source-layer'];

    // We hide everything else (e.g. labels, administrative borders, POIs, transit)
    // unless it is one of our stylized categories.
    const isSpecialLayer =
      sourceLayer === 'transportation' ||
      sourceLayer === 'water' ||
      sourceLayer === 'waterway' ||
      sourceLayer === 'building' ||
      sourceLayer === 'landuse' ||
      sourceLayer === 'landcover';

    const isSystemLayer = 
      layer.id === 'background' || 
      layer.id === 'mask-layer' || 
      layer.id === 'boundary-outline-layer' ||
      layer.id === 'building-3d';

    if (!isSpecialLayer && !isSystemLayer) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
      return;
    }

    // Apply styles to customized layers
    if (sourceLayer === 'transportation') {
      if (layer.type === 'line') {
        // Style roads
        map.setLayoutProperty(layer.id, 'visibility', 'visible');
        map.setPaintProperty(layer.id, 'line-color', options.roadColor);
        map.setPaintProperty(layer.id, 'line-width', [
          '*',
          baseRoadWidths,
          options.roadWidthMultiplier || 1.0
        ]);
        // Remove road casing or other visual noise
        map.setPaintProperty(layer.id, 'line-opacity', 0.95);
      } else {
        // Hide transportation labels or point features
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }

    if (sourceLayer === 'water') {
      if (layer.type === 'fill') {
        map.setLayoutProperty(layer.id, 'visibility', options.showWater ? 'visible' : 'none');
        map.setPaintProperty(layer.id, 'fill-color', options.waterColor);
      } else {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }

    if (sourceLayer === 'waterway') {
      if (layer.type === 'line') {
        map.setLayoutProperty(layer.id, 'visibility', options.showWater ? 'visible' : 'none');
        map.setPaintProperty(layer.id, 'line-color', options.waterColor);
      } else {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }

    if (sourceLayer === 'building') {
      // Toggle 2D building footprints. Note: 3D is added as a separate custom layer.
      if (layer.type === 'fill') {
        const isVisible = options.showBuildings && !options.showBuildings3D;
        map.setLayoutProperty(layer.id, 'visibility', isVisible ? 'visible' : 'none');
        map.setPaintProperty(layer.id, 'fill-color', options.buildingColor);
        map.setPaintProperty(layer.id, 'fill-opacity', 0.7);
      } else {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }

    if (sourceLayer === 'landuse' || sourceLayer === 'landcover') {
      if (layer.type === 'fill') {
        map.setLayoutProperty(layer.id, 'visibility', options.showLanduse ? 'visible' : 'none');
        map.setPaintProperty(layer.id, 'fill-color', options.landuseColor);
        map.setPaintProperty(layer.id, 'fill-opacity', 0.2); // keep landuse subtle
      } else {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }
  });

  // Handle 3D Extrusion Buildings
  if (map.getLayer('building-3d')) {
    map.setLayoutProperty('building-3d', 'visibility', (options.showBuildings && options.showBuildings3D) ? 'visible' : 'none');
    map.setPaintProperty('building-3d', 'fill-extrusion-color', options.buildingColor);
  } else if (options.showBuildings && options.showBuildings3D) {
    // Add custom 3D building layer if it doesn't exist
    map.addLayer({
      id: 'building-3d',
      type: 'fill-extrusion',
      source: 'openfreemap', // OpenFreeMap source
      'source-layer': 'building',
      paint: {
        'fill-extrusion-color': options.buildingColor,
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 15],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
        'fill-extrusion-opacity': 0.85
      }
    }, 'mask-layer'); // Render buildings underneath the mask layer so they are clipped nicely!
  }
}

// Generate SVG string from current viewport features
export function generateSVGString(map, theme, textProps, boundaryGeojson) {
  const canvas = map.getCanvas();
  // Use CSS pixels, not the canvas backing-store size. MapLibre's projection
  // helpers (project/queryRenderedFeatures) work in CSS pixels, and including
  // devicePixelRatio here made the exported layout wrong on HiDPI screens and
  // could push the PNG canvas past the browser's maximum size.
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  const layers = map.getStyle().layers;
  const queryBox = [[0, 0], [width, height]];

  // Helper to serialize coordinates into SVG path by projecting [lon, lat] to pixel [x, y]
  function coordsToSVGPath(coords) {
    if (!coords || coords.length === 0) return '';
    const p0 = map.project(coords[0]);
    let path = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      const pi = map.project(coords[i]);
      path += ` L ${pi.x.toFixed(1)} ${pi.y.toFixed(1)}`;
    }
    return path;
  }

  function featureToSVGPath(feature) {
    const geom = feature.geometry;
    if (!geom) return '';

    if (geom.type === 'LineString') {
      return coordsToSVGPath(geom.coordinates);
    } else if (geom.type === 'MultiLineString' || geom.type === 'Polygon') {
      return geom.coordinates.map(coordsToSVGPath).join(' ');
    } else if (geom.type === 'MultiPolygon') {
      return geom.coordinates.flatMap(poly => poly.map(coordsToSVGPath)).join(' ');
    }
    return '';
  }

  let boundaryPathData = '';
  if (boundaryGeojson) {
    boundaryPathData = featureToSVGPath({ geometry: boundaryGeojson });
  }

  let svgContent = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <!-- Background -->
  <rect width="100%" height="100%" fill="${theme.backgroundColor}" />
`;

  if (boundaryPathData) {
    svgContent += `  <!-- Boundary Clip Path -->\n  <defs>\n    <clipPath id="city-clip">\n      <path d="${boundaryPathData}" />\n    </clipPath>\n  </defs>\n  <g id="map-features" clip-path="url(#city-clip)">\n`;
  } else {
    svgContent += `  <g id="map-features">\n`;
  }

  // 1. Export Water
  if (theme.showWater) {
    const waterLayers = layers.filter(l => l['source-layer'] === 'water').map(l => l.id);
    const waterFeatures = map.queryRenderedFeatures(queryBox, { layers: waterLayers });
    if (waterFeatures.length > 0) {
      svgContent += `  <!-- Water Bodies -->\n  <g id="water" fill="${theme.waterColor}" stroke="none" opacity="0.95">\n`;
      waterFeatures.forEach(f => {
        const pathData = featureToSVGPath(f);
        if (pathData) svgContent += `    <path d="${pathData}" />\n`;
      });
      svgContent += `  </g>\n`;
    }
  }

  // 2. Export Landuse/Parks
  if (theme.showLanduse) {
    const landuseLayers = layers.filter(l => l['source-layer'] === 'landuse' || l['source-layer'] === 'landcover').map(l => l.id);
    const landuseFeatures = map.queryRenderedFeatures(queryBox, { layers: landuseLayers });
    if (landuseFeatures.length > 0) {
      svgContent += `  <!-- Landuse / Parks -->\n  <g id="landuse" fill="${theme.landuseColor}" stroke="none" opacity="0.2">\n`;
      landuseFeatures.forEach(f => {
        const pathData = featureToSVGPath(f);
        if (pathData) svgContent += `    <path d="${pathData}" />\n`;
      });
      svgContent += `  </g>\n`;
    }
  }

  // 3. Export Buildings
  if (theme.showBuildings) {
    const buildingLayers = layers.filter(l => l['source-layer'] === 'building').map(l => l.id);
    if (theme.showBuildings3D && map.getLayer('building-3d')) {
      buildingLayers.push('building-3d');
    }
    const buildingFeatures = map.queryRenderedFeatures(queryBox, { layers: buildingLayers });
    if (buildingFeatures.length > 0) {
      svgContent += `  <!-- Buildings -->\n  <g id="buildings" fill="${theme.buildingColor}" stroke="none" opacity="0.75">\n`;
      buildingFeatures.forEach(f => {
        const pathData = featureToSVGPath(f);
        if (pathData) svgContent += `    <path d="${pathData}" />\n`;
      });
      svgContent += `  </g>\n`;
    }
  }

  // 4. Export Roads (Transportation)
  const roadLayers = layers.filter(l => l['source-layer'] === 'transportation' && l.type === 'line').map(l => l.id);
  const roadFeatures = map.queryRenderedFeatures(queryBox, { layers: roadLayers });
  if (roadFeatures.length > 0) {
    svgContent += `  <!-- Roads & Highways -->\n  <g id="roads" fill="none" stroke="${theme.roadColor}" stroke-linecap="round" stroke-linejoin="round">\n`;
    roadFeatures.forEach(f => {
      const pathData = featureToSVGPath(f);
      if (pathData) {
        let strokeWidth = 1.0;
        const roadClass = f.properties.class || '';
        if (roadClass === 'motorway' || roadClass === 'trunk') strokeWidth = 3.0;
        else if (roadClass === 'primary' || roadClass === 'secondary') strokeWidth = 2.0;
        else if (roadClass === 'tertiary') strokeWidth = 1.2;
        else if (roadClass === 'minor') strokeWidth = 0.8;
        else strokeWidth = 0.5;

        const finalWidth = (strokeWidth * (theme.roadWidthMultiplier || 1.0)).toFixed(1);
        svgContent += `    <path d="${pathData}" stroke-width="${finalWidth}" />\n`;
      }
    });
    svgContent += `  </g>\n`;
  }
  svgContent += `  </g>\n\n`;

  // 5. Export Boundary Outline
  if (theme.showBoundaryOutline && map.getLayer('boundary-outline-layer')) {
    const boundaryFeatures = map.queryRenderedFeatures(queryBox, { layers: ['boundary-outline-layer'] });
    if (boundaryFeatures.length > 0) {
      svgContent += `  <!-- City Boundary -->\n  <g id="boundary" fill="none" stroke="${theme.roadColor}" stroke-width="1.5" stroke-dasharray="4,4">\n`;
      boundaryFeatures.forEach(f => {
        const pathData = featureToSVGPath(f);
        if (pathData) svgContent += `    <path d="${pathData}" />\n`;
      });
      svgContent += `  </g>\n`;
    }
  }

  // 6. Text Overlay Integration
  if (textProps && textProps.showOverlay) {
    let titleWidth = 0;
    let subtitleWidth = 0;
    let coordsWidth = 0;

    // Use a temporary canvas to measure exact text widths for SVG placement offsets
    try {
      const measureCanvas = document.createElement('canvas');
      const mCtx = measureCanvas.getContext('2d');
      if (textProps.title) {
        mCtx.font = `bold 28px "${textProps.fontFamily}", sans-serif`;
        titleWidth = mCtx.measureText(textProps.title).width;
      }
      if (textProps.subtitle) {
        mCtx.font = `normal 14px "${textProps.fontFamily}", sans-serif`;
        subtitleWidth = mCtx.measureText(textProps.subtitle).width;
      }
      if (textProps.showCoords && textProps.coords) {
        mCtx.font = `normal 10px "${textProps.fontFamily}", sans-serif`;
        coordsWidth = mCtx.measureText(textProps.coords).width;
      }
    } catch (e) {
      console.warn('Canvas measurement failed, using estimates', e);
      titleWidth = textProps.title ? textProps.title.length * 15 : 0;
      subtitleWidth = textProps.subtitle ? textProps.subtitle.length * 7 : 0;
      coordsWidth = textProps.coords ? textProps.coords.length * 5 : 0;
    }

    const maxTextWidth = Math.max(titleWidth, subtitleWidth, coordsWidth);
    const x = width * (textProps.posX / 100);
    const posY = (height * (textProps.posY / 100)).toFixed(1);

    let drawX = x;
    let textAnchor = 'start';
    if (textProps.alignment === 'center') {
      drawX = x + maxTextWidth / 2;
      textAnchor = 'middle';
    } else if (textProps.alignment === 'right') {
      drawX = x + maxTextWidth;
      textAnchor = 'end';
    }

    const posX = drawX.toFixed(1);
    const fontAttr = `font-family="${textProps.fontFamily}" fill="${theme.textColor}" text-anchor="${textAnchor}"`;

    svgContent += `  <!-- Typography Overlay -->\n  <g id="labels">\n`;
    if (textProps.title) {
      svgContent += `    <text x="${posX}" y="${posY}" ${fontAttr} font-size="28" font-weight="bold" dominant-baseline="text-before-edge">${escapeXML(textProps.title)}</text>\n`;
    }
    if (textProps.subtitle) {
      const subY = (parseFloat(posY) + 28 * 1.3).toFixed(1);
      svgContent += `    <text x="${posX}" y="${subY}" ${fontAttr} font-size="14" font-weight="normal" dominant-baseline="text-before-edge">${escapeXML(textProps.subtitle)}</text>\n`;
    }
    if (textProps.showCoords && textProps.coords) {
      const coordY = (parseFloat(posY) + 28 * 1.3 + 14 * 1.5).toFixed(1);
      svgContent += `    <text x="${posX}" y="${coordY}" ${fontAttr} font-size="10" font-weight="normal" letter-spacing="1" opacity="0.8" dominant-baseline="text-before-edge">${escapeXML(textProps.coords)}</text>\n`;
    }
    svgContent += `  </g>\n`;
  }

  svgContent += `</svg>\n`;
  return svgContent;
}

function escapeXML(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
}

// Generate high-resolution offscreen map rendering for printing
export function renderHighResMap(map, originalStyle, boundaryGeojson, theme, width, height) {
  return new Promise((resolve, reject) => {
    try {
      // Create hidden container for offscreen rendering
      const container = document.createElement('div');
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      container.style.position = 'absolute';
      container.style.left = '-99999px';
      container.style.top = '-99999px';
      document.body.appendChild(container);

      // Create new map inside hidden container
      const center = map.getCenter();
      const zoom = map.getZoom();
      const bearing = map.getBearing();
      const pitch = map.getPitch();

      const offscreenMap = new maplibregl.Map({
        container,
        style: originalStyle,
        center,
        zoom,
        bearing,
        pitch,
        interactive: false,
        attributionControl: false,
        preserveDrawingBuffer: true // Required to extract canvas image data!
      });

      offscreenMap.once('load', () => {
        // Add sources and layers
        if (boundaryGeojson) {
          // Add mask source
          const maskData = createInvertedMask(boundaryGeojson);
          offscreenMap.addSource('mask-source', {
            type: 'geojson',
            data: maskData
          });

          // Add mask layer
          offscreenMap.addLayer({
            id: 'mask-layer',
            type: 'fill',
            source: 'mask-source',
            paint: {
              'fill-color': theme.backgroundColor,
              'fill-opacity': 1.0
            }
          });

          // Add boundary outline source & layer
          offscreenMap.addSource('boundary-source', {
            type: 'geojson',
            data: boundaryGeojson
          });

          offscreenMap.addLayer({
            id: 'boundary-outline-layer',
            type: 'line',
            source: 'boundary-source',
            paint: {
              'line-color': theme.roadColor,
              'line-width': 2.0, // slightly thicker outline on high-res
              'line-opacity': 0.8
            }
          });
        }

        // Apply styles
        applyMapStyles(offscreenMap, theme);

        // Wait for rendering to complete fully
        offscreenMap.once('idle', () => {
          // Fetch canvas content
          const offscreenCanvas = offscreenMap.getCanvas();
          const imgDataUrl = offscreenCanvas.toDataURL('image/png');

          // Clean up
          offscreenMap.remove();
          document.body.removeChild(container);

          resolve(imgDataUrl);
        });
      });

      // Handle map load errors
      offscreenMap.on('error', (e) => {
        reject(e);
      });

    } catch (error) {
      reject(error);
    }
  });
}
