import React, { useState } from 'react';
import { Sliders, Layers, FileText, Download, RotateCcw, Map } from 'lucide-react';
import { PRESETS } from '../utils/mapUtils';

export default function SidebarControls({
  theme,
  onChangeTheme,
  textProps,
  onChangeText,
  aspectRatio,
  onChangeAspectRatio,
  onStartOver,
  onExportPNG,
  onExportSVG,
  isGeneratingExport,
  showMapLabels,
  onChangeShowMapLabels,
  isCollapsed,
  exportScale,
  onChangeExportScale,
  exportTransparent,
  onChangeExportTransparent
}) {
  const [activeTab, setActiveTab] = useState('styles');

  // Handle Preset Select
  const handleSelectPreset = (preset) => {
    onChangeTheme({
      ...theme,
      backgroundColor: preset.backgroundColor,
      roadColor: preset.roadColor,
      waterColor: preset.waterColor,
      buildingColor: preset.buildingColor,
      landuseColor: preset.landuseColor,
      textColor: preset.textColor,
      roadWidthMultiplier: preset.roadWidthMultiplier,
      showWater: preset.showWater,
      showBuildings: preset.showBuildings,
      showBuildings3D: preset.showBuildings3D,
      showLanduse: preset.showLanduse,
      showBoundaryOutline: preset.showBoundaryOutline
    });
    onChangeText({
      ...textProps,
      fontFamily: preset.id === 'cyberpunk' ? 'Space Grotesk' : preset.id === 'nordic' ? 'Courier Prime' : 'Inter'
    });
  };

  // Check if current theme matches a preset
  const getActivePresetId = () => {
    const match = PRESETS.find(
      (p) =>
        p.backgroundColor.toLowerCase() === theme.backgroundColor.toLowerCase() &&
        p.roadColor.toLowerCase() === theme.roadColor.toLowerCase() &&
        p.waterColor.toLowerCase() === theme.waterColor.toLowerCase()
    );
    return match ? match.id : 'custom';
  };

  const activePresetId = getActivePresetId();

  return (
    <div className={`sidebar-controls glass-panel ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Tabs */}
      <div className="sidebar-tabs">
        <button
          className={`tab-btn ${activeTab === 'styles' ? 'active' : ''}`}
          onClick={() => setActiveTab('styles')}
          title="Styles"
        >
          <Sliders size={18} style={{ marginBottom: 4 }} />
          <div>Style</div>
        </button>
        <button
          className={`tab-btn ${activeTab === 'layers' ? 'active' : ''}`}
          onClick={() => setActiveTab('layers')}
          title="Layers"
        >
          <Layers size={18} style={{ marginBottom: 4 }} />
          <div>Layers</div>
        </button>
        <button
          className={`tab-btn ${activeTab === 'poster' ? 'active' : ''}`}
          onClick={() => setActiveTab('poster')}
          title="Poster"
        >
          <FileText size={18} style={{ marginBottom: 4 }} />
          <div>Poster</div>
        </button>
        <button
          className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
          title="Export"
        >
          <Download size={18} style={{ marginBottom: 4 }} />
          <div>Export</div>
        </button>
      </div>

      {/* Sidebar Content */}
      <div className="sidebar-content">
        {/* TAB 1: STYLES */}
        {activeTab === 'styles' && (
          <div className="tab-pane animate-fade-in">
            {/* Presets */}
            <div className="control-group">
              <label className="control-label">Design Presets</label>
              <div className="preset-grid">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    className={`preset-card ${activePresetId === p.id ? 'active' : ''}`}
                    onClick={() => handleSelectPreset(p)}
                  >
                    <span className="preset-name">{p.name}</span>
                    <div className="preset-preview-dots">
                      <div className="preview-dot" style={{ backgroundColor: p.backgroundColor }} />
                      <div className="preview-dot" style={{ backgroundColor: p.roadColor }} />
                      <div className="preview-dot" style={{ backgroundColor: p.waterColor }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div className="control-group">
              <label className="control-label">Custom Colors</label>
              <div className="color-picker-row">
                <span className="color-picker-label">Background</span>
                <div className="color-picker-input-wrapper">
                  <input
                    type="color"
                    className="color-picker-input"
                    value={theme.backgroundColor}
                    onChange={(e) => onChangeTheme({ ...theme, backgroundColor: e.target.value })}
                  />
                </div>
              </div>

              <div className="color-picker-row">
                <span className="color-picker-label">Roads</span>
                <div className="color-picker-input-wrapper">
                  <input
                    type="color"
                    className="color-picker-input"
                    value={theme.roadColor}
                    onChange={(e) => onChangeTheme({ ...theme, roadColor: e.target.value })}
                  />
                </div>
              </div>

              {theme.showWater && (
                <div className="color-picker-row">
                  <span className="color-picker-label">Water</span>
                  <div className="color-picker-input-wrapper">
                    <input
                      type="color"
                      className="color-picker-input"
                      value={theme.waterColor}
                      onChange={(e) => onChangeTheme({ ...theme, waterColor: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {theme.showBuildings && (
                <div className="color-picker-row">
                  <span className="color-picker-label">Buildings</span>
                  <div className="color-picker-input-wrapper">
                    <input
                      type="color"
                      className="color-picker-input"
                      value={theme.buildingColor}
                      onChange={(e) => onChangeTheme({ ...theme, buildingColor: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {theme.showLanduse && (
                <div className="color-picker-row">
                  <span className="color-picker-label">Parks/Green</span>
                  <div className="color-picker-input-wrapper">
                    <input
                      type="color"
                      className="color-picker-input"
                      value={theme.landuseColor}
                      onChange={(e) => onChangeTheme({ ...theme, landuseColor: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Line Width */}
            <div className="control-group">
              <div className="slider-container">
                <div className="slider-header">
                  <span className="control-label" style={{ margin: 0 }}>Road Width</span>
                  <span>{theme.roadWidthMultiplier.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.3"
                  max="3.0"
                  step="0.1"
                  className="slider-input"
                  value={theme.roadWidthMultiplier}
                  onChange={(e) =>
                    onChangeTheme({ ...theme, roadWidthMultiplier: parseFloat(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LAYERS */}
        {activeTab === 'layers' && (
          <div className="tab-pane animate-fade-in">
            <div className="control-group">
              <label className="control-label">Geographic Features</label>
              
              <div className="toggle-row">
                <span className="color-picker-label">Water Bodies</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={theme.showWater}
                    onChange={(e) => onChangeTheme({ ...theme, showWater: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-row">
                <span className="color-picker-label">City Border Outline</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={theme.showBoundaryOutline}
                    onChange={(e) =>
                      onChangeTheme({ ...theme, showBoundaryOutline: e.target.checked })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-row">
                <span className="color-picker-label">Parks & Greenery</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={theme.showLanduse}
                    onChange={(e) => onChangeTheme({ ...theme, showLanduse: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="toggle-row">
                <span className="color-picker-label">Buildings</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={theme.showBuildings}
                    onChange={(e) => onChangeTheme({ ...theme, showBuildings: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              {theme.showBuildings && (
                <div className="toggle-row" style={{ paddingLeft: 12, borderLeft: '2px solid var(--primary-accent)' }}>
                  <span className="color-picker-label">3D Building Heights</span>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={theme.showBuildings3D}
                      onChange={(e) =>
                        onChangeTheme({ ...theme, showBuildings3D: e.target.checked })
                      }
                    />
                    <span className="toggle-slider" />
                  </label>
                </div>
              )}
            </div>

            <div className="control-group">
              <label className="control-label">Map System</label>
              <div className="toggle-row">
                <span className="color-picker-label">Show Map Labels</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={showMapLabels}
                    onChange={(e) => onChangeShowMapLabels(e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: POSTER */}
        {activeTab === 'poster' && (
          <div className="tab-pane animate-fade-in">
            <div className="control-group">
              <label className="control-label">Layout Guide</label>
              <div className="toggle-row">
                <span className="color-picker-label">Show Label Overlay</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={textProps.showOverlay}
                    onChange={(e) => onChangeText({ ...textProps, showOverlay: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>

            {textProps.showOverlay && (
              <>
                <div className="control-group">
                  <label className="control-label">Poster Title</label>
                  <input
                    type="text"
                    className="text-input"
                    value={textProps.title}
                    onChange={(e) => onChangeText({ ...textProps, title: e.target.value })}
                  />
                </div>

                <div className="control-group">
                  <label className="control-label">Poster Subtitle</label>
                  <input
                    type="text"
                    className="text-input"
                    value={textProps.subtitle}
                    onChange={(e) => onChangeText({ ...textProps, subtitle: e.target.value })}
                  />
                </div>

                <div className="control-group">
                  <div className="toggle-row">
                    <span className="color-picker-label">Show Coordinates</span>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={textProps.showCoords}
                        onChange={(e) =>
                          onChangeText({ ...textProps, showCoords: e.target.checked })
                        }
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                  {textProps.showCoords && (
                    <input
                      type="text"
                      className="text-input"
                      value={textProps.coords}
                      onChange={(e) => onChangeText({ ...textProps, coords: e.target.value })}
                    />
                  )}
                </div>

                <div className="control-group">
                  <label className="control-label">Label Font Family</label>
                  <select
                    className="select-input"
                    value={textProps.fontFamily}
                    onChange={(e) => onChangeText({ ...textProps, fontFamily: e.target.value })}
                  >
                    <option value="Inter">Inter (Sans-Serif)</option>
                    <option value="Playfair Display">Playfair (Elegant Serif)</option>
                    <option value="Montserrat">Montserrat (Modern Sans)</option>
                    <option value="Courier Prime">Courier (Mono Typewriter)</option>
                    <option value="Space Grotesk">Space Grotesk (Tech/Futuristic)</option>
                  </select>
                </div>

                <div className="control-group">
                  <label className="control-label">Text Alignment</label>
                  <select
                    className="select-input"
                    value={textProps.alignment}
                    onChange={(e) => onChangeText({ ...textProps, alignment: e.target.value })}
                  >
                    <option value="left">Left Align</option>
                    <option value="center">Center Align</option>
                    <option value="right">Right Align</option>
                  </select>
                </div>
              </>
            )}

            <div className="control-group">
              <label className="control-label">Print Aspect Ratio</label>
              <select
                className="select-input"
                value={aspectRatio}
                onChange={(e) => onChangeAspectRatio(e.target.value)}
              >
                <option value="free">Free Aspect (Full Screen)</option>
                <option value="1:1">1:1 (Square Poster)</option>
                <option value="3:4">3:4 (Standard Portrait Poster)</option>
                <option value="4:3">4:3 (Standard Landscape Poster)</option>
                <option value="16:9">16:9 (Widescreen)</option>
                <option value="A4">A4 Print (Portrait 1:1.414)</option>
              </select>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary-dark)', marginTop: 4 }}>
                {aspectRatio !== 'free'
                  ? 'A boundary guide is displayed on screen. Map contents outside this box will be cropped during export.'
                  : 'The full screen contents will be exported.'}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: EXPORT */}
        {activeTab === 'export' && (
          <div className="tab-pane animate-fade-in">
            <div className="control-group">
              <label className="control-label">PNG Resolution Scale</label>
              <select
                className={`select-input ${theme.textColor === '#000000' ? 'light' : ''}`}
                value={exportScale}
                onChange={(e) => onChangeExportScale(Number(e.target.value))}
              >
                <option value="1">1x (Standard Screen Resolution)</option>
                <option value="2">2x (High-Res Digital Share)</option>
                <option value="3">3x (Medium Print Quality)</option>
                <option value="4">4x (Ultra-High 300 DPI Print - Recommended)</option>
              </select>
            </div>

            <div className="control-group">
              <div className="toggle-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="control-label" style={{ margin: 0 }}>Transparent Background</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={exportTransparent}
                    onChange={(e) => onChangeExportTransparent(e.target.checked)}
                  />
                  <span className={`toggle-slider ${theme.textColor === '#000000' ? 'light' : ''}`} />
                </label>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary-dark)', marginTop: 4 }}>
                Omit background color in the exported PNG (great for custom overlays or canvas prints).
              </p>
            </div>

            <hr style={{ border: 'none', borderBottom: '1px solid rgba(255,255,255,0.08)', margin: '16px 0' }} />

            <div className="control-group">
              <label className="control-label">Render & Download</label>
              <p style={{ fontSize: '0.85rem', marginBottom: 14 }}>
                Render your city poster to high-DPI vector SVG or print-quality PNG.
              </p>

              <button
                className="btn-primary"
                onClick={onExportSVG}
                disabled={isGeneratingExport}
                style={{ marginBottom: 10 }}
              >
                Download Vector SVG
              </button>

              <button
                className="btn-primary"
                onClick={onExportPNG}
                disabled={isGeneratingExport}
                style={{
                  background: 'transparent',
                  border: '1.5px solid var(--primary-accent)',
                  color: 'var(--primary-accent)',
                  boxShadow: 'none'
                }}
              >
                {isGeneratingExport ? 'Rasterizing SVG...' : 'Download Print PNG'}
              </button>
            </div>

            <hr style={{ border: 'none', borderBottom: '1px solid rgba(255,255,255,0.08)', margin: '20px 0' }} />

            <div className="control-group" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="btn-secondary" onClick={onStartOver}>
                <RotateCcw size={16} style={{ marginRight: 8 }} />
                Reset & Try Another City
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Footer License info */}
      <div className={`license-note ${theme.textColor === '#000000' ? 'light' : ''}`} style={{ padding: '12px 20px', borderTop: theme.textColor === '#000000' ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(255,255,255,0.05)', fontSize: '0.72rem', lineHeight: '1.45' }}>
        <div>Map data <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>.</div>
        <div>Styled with <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a>.</div>
        <div>Developed by <a href="https://github.com/sudoaanish" target="_blank" rel="noopener noreferrer">Aanish Farrukh</a>.</div>
      </div>
    </div>
  );
}
