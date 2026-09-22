const TILE_SOURCES = [
  {
    name: "CARTO",
    url: "https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    options: {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
  },
  {
    name: "Esri",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    options: {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    },
  },
];

// Only replace the background layer; GPS markers and routes stay on the map.
export function mountDeliveryTiles(map, createTileLayer, onStateChange) {
  let disposed = false;
  let currentLayer;
  let timeout;

  const loadSource = (index) => {
    if (disposed) return;
    clearTimeout(timeout);
    if (currentLayer) {
      currentLayer.off();
      map.removeLayer(currentLayer);
      currentLayer = null;
    }
    if (index >= TILE_SOURCES.length) {
      onStateChange("error");
      return;
    }

    const source = TILE_SOURCES[index];
    const layer = createTileLayer(source.url, source.options);
    currentLayer = layer;
    let loadedCount = 0;
    let failedCount = 0;
    const isCurrent = () => !disposed && currentLayer === layer;
    const fallback = () => { if (isCurrent()) loadSource(index + 1); };
    onStateChange("loading");

    layer.on("tileload", () => {
      if (!isCurrent()) return;
      loadedCount++;
      clearTimeout(timeout);
      onStateChange("ready");
    });
    layer.on("tileerror", () => {
      if (!isCurrent()) return;
      failedCount++;
      if (loadedCount === 0 && failedCount >= 3) fallback();
    });
    layer.on("load", () => {
      if (loadedCount === 0 && failedCount > 0) fallback();
    });
    timeout = setTimeout(fallback, 10000);
    layer.addTo(map);
  };

  loadSource(0);
  return () => {
    disposed = true;
    clearTimeout(timeout);
    if (currentLayer) {
      currentLayer.off();
      // The owning component may already have removed the map during cleanup.
      if (map.hasLayer(currentLayer)) map.removeLayer(currentLayer);
      currentLayer = null;
    }
  };
}
