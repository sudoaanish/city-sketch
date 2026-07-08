import React, { useState, useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import SearchOverlay from './components/SearchOverlay';
import SidebarControls from './components/SidebarControls';
import AspectFrame from './components/AspectFrame';
import TextOverlay from './components/TextOverlay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { svgToPng } from './utils/svgConverter';
import { 
  PRESETS, 
  createInvertedMask, 
  applyMapStyles, 
  generateSVGString 
} from './utils/mapUtils';

// Coordinate formatting helper
const formatCoords = (lat, lon) => {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [theme, setTheme] = useState({ ...PRESETS[0] }); // Initialize to Midnight Slate
  const [textProps, setTextProps] = useState({
    showOverlay: true,
    title: '',
    subtitle: '',
    coords: '',
    fontFamily: 'Inter',
    alignment: 'center',
    posX: 38,
    posY: 78
  });
  const [aspectRatio, setAspectRatio] = useState('free');
  const [showMapLabels, setShowMapLabels] = useState(false);
  const [isGeneratingExport, setIsGeneratingExport] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [exportScale, setExportScale] = useState(4); // Defaults to 4x (Ultra-DPI 300 print resolution)
  const [exportTransparent, setExportTransparent] = useState(false);
  const [viewportSize, setViewportSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);

  // Keep track of window dimensions for responsive guide frame calculation
  useEffect(() => {
    const handleResize = () => {
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Compute bounding frame style for aspect ratios
  const calculateFrameStyle = () => {
    if (aspectRatio === 'free') {
      return { width: '100%', height: '100%', left: '0px', top: '0px' };
    }

    const isDesktop = viewportSize.width > 768;
    const sidebarWidth = (isDesktop && !isSidebarCollapsed) ? 360 : 0; // offset spacing for sidebar

    const padding = 80;
    const availableWidth = viewportSize.width - sidebarWidth - padding;
    const availableHeight = viewportSize.height - padding;

    let aspect = 1.0;
    if (aspectRatio === '1:1') aspect = 1.0;
    else if (aspectRatio === '3:4') aspect = 0.75;
    else if (aspectRatio === '4:3') aspect = 1.3333;
    else if (aspectRatio === '16:9') aspect = 1.7777;
    else if (aspectRatio === 'A4') aspect = 0.707; // 1 / 1.4142

    let boxWidth = availableWidth;
    let boxHeight = availableWidth / aspect;

    if (boxHeight > availableHeight) {
      boxHeight = availableHeight;
      boxWidth = availableHeight * aspect;
    }

    const leftOffset = sidebarWidth + (availableWidth - boxWidth) / 2 + padding / 2;
    const topOffset = (availableHeight - boxHeight) / 2 + padding / 2;

    return {
      width: `${boxWidth}px`,
      height: `${boxHeight}px`,
      left: `${leftOffset}px`,
      top: `${topOffset}px`
    };
  };

  const frameStyle = calculateFrameStyle();

  // Initialize MapLibre GL
  useEffect(() => {
    if (!selectedCity || mapRef.current) return;

    // Use a clean, fast vector tile style from OpenFreeMap
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/positron', // Base vector tile style
      center: [selectedCity.lon, selectedCity.lat],
      zoom: 12,
      attributionControl: false,
      pitchWithRotate: false,
      dragRotate: false, // keep it flat/orthographic for standard prints
      preserveDrawingBuffer: true
    });

    mapRef.current = map;

    map.on('load', () => {
      // 1. Add city boundary mask source & layer
      if (selectedCity.geojson) {
        const maskData = createInvertedMask(selectedCity.geojson);
        map.addSource('mask-source', {
          type: 'geojson',
          data: maskData
        });

        map.addLayer({
          id: 'mask-layer',
          type: 'fill',
          source: 'mask-source',
          paint: {
            'fill-color': theme.backgroundColor,
            'fill-opacity': 1.0
          }
        });

        // 2. Add city boundary outline source & layer
        map.addSource('boundary-source', {
          type: 'geojson',
          data: selectedCity.geojson
        });

        map.addLayer({
          id: 'boundary-outline-layer',
          type: 'line',
          source: 'boundary-source',
          paint: {
            'line-color': theme.roadColor,
            'line-width': 1.5,
            'line-opacity': 0.8
          }
        });
      }

      // Apply presets
      applyMapStyles(map, theme);

      // Fit map to city bounds
      if (selectedCity.bbox) {
        map.fitBounds(selectedCity.bbox, {
          padding: { top: 60, bottom: 60, left: 380, right: 60 },
          duration: 1500
        });

        // Force map zoom to at least 13.0 on boot so all minor/residential roads are loaded and visible immediately
        map.once('moveend', () => {
          if (map.getZoom() < 13.0) {
            map.zoomTo(13.0, { duration: 1000 });
          }
        });
      }
    });

    // Clean up map lifecycle
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [selectedCity]);

  // Apply visual styling updates whenever style variables change
  useEffect(() => {
    if (!mapRef.current) return;
    applyMapStyles(mapRef.current, theme);
  }, [theme, showMapLabels]);

  // Handle City Select from Autocomplete
  const handleSelectCity = async (city) => {
    let resolvedCity = { ...city };

    // If selected suggestion is a Point node, fetch its administrative boundary polygon details
    if (city.geojson && city.geojson.type === 'Point') {
      try {
        const parentInfo = await resolveParentBoundary(city.osmType, city.id);
        if (parentInfo) {
          resolvedCity.geojson = parentInfo.geojson;
          resolvedCity.bbox = parentInfo.bbox;
        }
      } catch (err) {
        console.error('Failed to resolve parent boundary:', err);
      }
    }

    setSelectedCity(resolvedCity);
    
    // Set initial poster title properties
    const cityName = city.name.split(',')[0].trim();
    const cityStateCountry = city.name.split(',').slice(1, 3).join(', ').trim();
    
    setTextProps({
      showOverlay: true,
      title: cityName,
      subtitle: cityStateCountry,
      coords: formatCoords(city.lat, city.lon),
      fontFamily: theme.id === 'cyberpunk' ? 'Space Grotesk' : theme.id === 'nordic' ? 'Courier Prime' : 'Inter',
      alignment: 'center',
      posX: 38,
      posY: 78
    });
  };

  // Reset state to start over
  const handleStartOver = () => {
    setSelectedCity(null);
    setTheme({ ...PRESETS[0] });
    setAspectRatio('free');
    setShowMapLabels(false);
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
  };

  // High-DPI PNG Poster Export via SVG Rasterization
  const handleExportPNG = async () => {
    if (!mapRef.current || isGeneratingExport) return;
    setIsGeneratingExport(true);

    try {
      // 1. Generate the master SVG string containing all elements, boundaries, and text
      const svgStr = generateSVGString(mapRef.current, theme, textProps, selectedCity.geojson);

      // 2. Convert the SVG string into a high-DPI PNG Data URL using options
      const pngDataUrl = await svgToPng(svgStr, {
        scale: exportScale,
        transparent: exportTransparent
      });

      // 3. Trigger file download
      triggerDownload(pngDataUrl, `${selectedCity.name.split(',')[0].toLowerCase()}-print.png`);
    } catch (err) {
      console.error('PNG Export via SVG rasterization failed:', err);
      alert('PNG export failed: ' + err.message);
    } finally {
      setIsGeneratingExport(false);
    }
  };

  // Vector SVG Poster Export
  const handleExportSVG = () => {
    if (!mapRef.current) return;
    const svgStr = generateSVGString(mapRef.current, theme, textProps, selectedCity.geojson);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${selectedCity.name.split(',')[0].toLowerCase()}-vector.svg`);
  };

  const triggerDownload = (url, name) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      {/* 1. Landing / Search overlays */}
      {!selectedCity && (
        <SearchOverlay onSelectCity={handleSelectCity} />
      )}

      {/* 2. Interactive Map Viewport */}
      {selectedCity && (
        <>
          {/* Mini Search Input at the top */}
          <div className="mini-search-container">
            <input
              type="text"
              readOnly
              className="mini-search-input glass-panel"
              value={selectedCity.name.split(',')[0]}
              onClick={handleStartOver}
              style={{ cursor: 'pointer' }}
            />
            <button className="mini-search-clear" onClick={handleStartOver}>
              ✕
            </button>
          </div>

          {/* Sidebar Controls */}
          <SidebarControls
            theme={theme}
            onChangeTheme={setTheme}
            textProps={textProps}
            onChangeText={setTextProps}
            aspectRatio={aspectRatio}
            onChangeAspectRatio={setAspectRatio}
            onStartOver={handleStartOver}
            onExportPNG={handleExportPNG}
            onExportSVG={handleExportSVG}
            isGeneratingExport={isGeneratingExport}
            showMapLabels={showMapLabels}
            onChangeShowMapLabels={setShowMapLabels}
            isCollapsed={isSidebarCollapsed}
            exportScale={exportScale}
            onChangeExportScale={setExportScale}
            exportTransparent={exportTransparent}
            onChangeExportTransparent={setExportTransparent}
          />

          {/* Sidebar Hide/Show Toggle Tab */}
          <button
            className={`sidebar-toggle-btn ${isSidebarCollapsed ? 'collapsed' : ''} ${theme.textColor === '#000000' ? 'light' : ''}`}
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? 'Show Controls' : 'Hide Controls'}
          >
            {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>

          {/* Aspect Ratio Guideline frame */}
          <AspectFrame
            aspectRatio={aspectRatio}
            frameStyle={frameStyle}
          />

          {/* Interactive Editable Typography Post-Frame */}
          <TextOverlay
            textProps={textProps}
            onChangeText={setTextProps}
            theme={theme}
            frameStyle={frameStyle}
          />

          {/* Map canvas element */}
          <div className="map-viewport">
            <div ref={mapContainerRef} className="map-canvas-container" />
          </div>
        </>
      )}
    </div>
  );
}

// Helper to fetch details and parent administrative boundary relation of an OSM node
async function resolveParentBoundary(osmType, osmId) {
  try {
    const typeChar = (osmType || 'node').toUpperCase()[0];
    const detailsUrl = `https://nominatim.openstreetmap.org/details?osmtype=${typeChar}&osmid=${osmId}&format=json`;
    const res = await fetch(detailsUrl, {
      headers: {
        'User-Agent': 'CitySketchVisualizer/2026.1.0'
      }
    });
    if (!res.ok) return null;
    const details = await res.json();
    
    if (details && details.parent_place_id) {
      const parentUrl = `https://nominatim.openstreetmap.org/details?place_id=${details.parent_place_id}&format=json&polygon_geojson=1`;
      const parentRes = await fetch(parentUrl, {
        headers: {
          'User-Agent': 'CitySketchVisualizer/2026.1.0'
        }
      });
      if (!parentRes.ok) return null;
      const parentDetails = await parentRes.json();
      
      if (parentDetails && parentDetails.geometry && 
          (parentDetails.geometry.type === 'Polygon' || parentDetails.geometry.type === 'MultiPolygon')) {
        
        let bbox = null;
        if (parentDetails.boundingbox) {
          bbox = [
            parseFloat(parentDetails.boundingbox[2]), // minLon
            parseFloat(parentDetails.boundingbox[0]), // minLat
            parseFloat(parentDetails.boundingbox[3]), // maxLon
            parseFloat(parentDetails.boundingbox[1])  // maxLat
          ];
        }
        
        return {
          geojson: parentDetails.geometry,
          bbox,
          name: parentDetails.localname || parentDetails.display_name
        };
      }
    }
  } catch (err) {
    console.error('Error resolving parent boundary:', err);
  }
  return null;
}
