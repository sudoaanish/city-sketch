import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, AlertCircle } from 'lucide-react';

export default function SearchOverlay({ onSelectCity }) {
  const [enteredInput, setEnteredInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Debounced API search using Nominatim
  useEffect(() => {
    if (enteredInput.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      searchNominatim(enteredInput);
    }, 600); // 600ms debounce to comply with OSM policies

    return () => clearTimeout(delayDebounceFn);
  }, [enteredInput]);

  const searchNominatim = async (query) => {
    setLoading(true);
    setError(null);

    try {
      // Nominatim search with polygon_geojson=1 to get the exact city boundary shape
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&polygon_geojson=1&limit=15&q=${encodeURIComponent(
          query
        )}`,
        {
          headers: {
            'User-Agent': 'CitySketchVisualizer/2026.1.0 (client-side map visualizer)'
          }
        }
      );

      if (!response.ok) {
        throw new Error('OSM boundary services are temporarily overloaded. Please wait a second.');
      }

      const data = await response.json();
      
      // Filter out suggestions that don't have shapes (keep Polygon, MultiPolygon, and Point)
      const formatted = data
        .filter((item) => item.geojson && (item.geojson.type === 'Polygon' || item.geojson.type === 'MultiPolygon' || item.geojson.type === 'Point'))
        .map((item) => {
          let bbox = null;
          if (item.boundingbox) {
            // Nominatim returns bbox as [minlat, maxlat, minlon, maxlon]
            bbox = [
              parseFloat(item.boundingbox[2]), // minLon
              parseFloat(item.boundingbox[0]), // minLat
              parseFloat(item.boundingbox[3]), // maxLon
              parseFloat(item.boundingbox[1])  // maxLat
            ];
          }

          return {
            id: item.osm_id,
            osmType: item.osm_type,
            name: item.display_name,
            type: item.type || item.class || 'locality',
            geojson: item.geojson,
            bbox,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon)
          };
        });

      setSuggestions(formatted);
      if (formatted.length === 0) {
        setError("No matching cities found. Try adding a country (e.g. 'Seattle, USA').");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading place data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (suggestion) => {
    onSelectCity(suggestion);
  };

  return (
    <div className="search-overlay-container">
      <div className="search-box-card glass-panel">
        <h1 className="site-title">city sketch</h1>
        <p className="site-subtitle">Instantly generate and style a minimalist art poster of any city's roads</p>

        <div className="search-form">
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Enter a city name (e.g., Amsterdam, Kyoto)"
            value={enteredInput}
            onChange={(e) => setEnteredInput(e.target.value)}
          />
          <div className="search-icon-btn">
            {loading ? <Loader2 className="spinner" /> : <Search size={20} />}
          </div>
        </div>

        {error && (
          <div className="search-status-message" style={{ color: '#ef4444' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading && !error && (
          <div className="search-status-message">
            <Loader2 className="spinner" />
            <span>Searching geographic records...</span>
          </div>
        )}

        {suggestions.length > 0 && (
          <ul className="search-suggestions-list">
            {suggestions.map((s) => (
              <li
                key={s.id}
                className="search-suggestion-item"
                onClick={() => handleSelect(s)}
              >
                <span className="suggestion-name">{s.name.split(',')[0]}</span>
                <span className="suggestion-type">
                  {s.name.split(',').slice(1).join(', ').trim()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
