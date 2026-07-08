<div align="center">

# City Sketch

### A modern, GPU-accelerated city roadmap art generator built with MapLibre GL and OpenFreeMap.

City Sketch turns global geographical road networks, water bodies, and buildings into custom minimal roadmap poster prints. 

<p>
  <a href="https://sudoaanish.github.io/city-sketch/">
    <img src="https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-24C8DB?style=for-the-badge&logo=github" alt="GitHub Pages Live Demo" />
  </a>
  <a href="https://github.com/sudoaanish/city-sketch/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/sudoaanish/city-sketch?style=for-the-badge" alt="License" />
  </a>
</p>

<p>
  <a href="#preview">Preview</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#tech-stack">Tech Stack</a> ·
  <a href="#development-guide">Development Guide</a>
</p>

</div>

---

## Preview

<p align="center">
  <img src="assets/hero.jpg" alt="City Sketch Poster Preview" width="900" style="border-radius: 8px;" />
</p>

City Sketch allows you to search for any city, town, or neighborhood in the world and instantly generate a beautifully styled roadmap poster. It crops road networks and geography exactly to their official administrative limits, masking out everything else.

---

## Why City Sketch?

Geographical roadmap generators often rely on slow, rate-limited overpass queries or raw GeoJSON downloads which crash on large city road structures.

City Sketch solves this by running completely client-side in the browser, loading vector tiles on-demand using GPU rendering. Large metropolitan areas render in milliseconds.

---

## Key Features

* **Instant Vector Tiles Rendering:** Powered by OpenFreeMap vector tiles and MapLibre GL JS, rendering thousands of features instantly using WebGL/WebGPU.
* **Precise Boundary Cropping:** Automatically queries Nominatim boundary relations to mask and crop road maps exactly to their official administrative limits.
* **Editable Draggable Labels:** Customize the poster title, subtitle, and coordinate strings and position them anywhere on the print layout by dragging.
* **5 Curated Color Presets:** Switch between styles like Midnight Slate, Vintage Sand, Nordic Forest, Cyber Neon, and Mono Light.
* **Granular Layer Controls:** Toggle 3D buildings, landuse/parks, and water bodies, and customize road line width multipliers.
* **High-Quality Print Exports:**
  * **Vector SVG:** Export clean, layered SVG vector layouts projected to canvas pixels—ideal for Pen Plotters (AxiDraw), Laser Cutters, or Illustrator.
  * **Print-Quality PNG:** Render poster outputs directly from vector data, with custom resolution multipliers (up to 4x for 300 DPI poster prints) and transparent background options.
    * *Note: PNG exports are rasterized client-side directly from the generated SVG. Because text placement, vector paths, scaling, and administrative-boundary crop behavior are naturally more deterministic in SVG, this architecture guarantees 100% pixel-perfect layout parity between both formats.*
* **Collapsible UI Controls:** Slide the style sidebar away to preview your composition in full screen.

---

## Tech Stack

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/MapLibre-4897D8?style=flat-square&logo=maplibre&logoColor=white" alt="MapLibre" />
  <img src="https://img.shields.io/badge/OpenFreeMap-3F79AD?style=flat-square&logo=openstreetmap&logoColor=white" alt="OpenFreeMap" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
</p>

* **React** for user interface state management.
* **Vite** for zero-config fast builds.
* **MapLibre GL JS** for client-side GPU vector tile rendering.
* **OpenFreeMap** for high-performance open map tile delivery.
* **Vanilla CSS** for premium styling, transitions, and slide-in panels.

---

## Development Guide

### Prerequisites

* [Node.js](https://nodejs.org/) v18 or higher recommended

### Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/sudoaanish/city-sketch.git
   cd city-sketch
   ```

2. Install package dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build the static production bundle:
   ```bash
   npm run build
   ```

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Author

Created and developed by **Aanish Farrukh**.

<p>
  <a href="https://github.com/sudoaanish">
    <img src="https://img.shields.io/badge/GitHub-sudoaanish-181717?style=for-the-badge&logo=github" alt="GitHub" />
  </a>
</p>
