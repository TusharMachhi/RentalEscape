"use client";

import { useEffect, useRef, useState } from "react";

const sourceId = "search-properties";
const validPoint = (property) => {
  const point = property?.location?.coordinates;
  return (
    Array.isArray(point) &&
    point.length === 2 &&
    point.every(Number.isFinite) &&
    Math.abs(point[0]) <= 180 &&
    Math.abs(point[1]) <= 90
  );
};

export default function PropertySearchMap({
  properties,
  isFetching,
  activeId,
  fitKey,
  onSelect,
  onActive,
  onBoundsChange,
}) {
  const container = useRef(null);
  const mapRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const didFit = useRef(false);
  const previousFitKey = useRef(fitKey);
  const callbacks = useRef({ onSelect, onActive, onBoundsChange });
  useEffect(() => {
    callbacks.current = { onSelect, onActive, onBoundsChange };
  }, [onSelect, onActive, onBoundsChange]);
  useEffect(() => {
    if (previousFitKey.current !== fitKey) {
      previousFitKey.current = fitKey;
      didFit.current = false;
    }
  }, [fitKey]);

  useEffect(() => {
    let map;
    let disposed = false;
    (async () => {
      const ml = await import("maplibre-gl");
      if (disposed || !container.current) return;
      const MapConstructor = ml.Map ?? ml.default?.Map;
      if (typeof MapConstructor !== "function")
        throw new Error("MapLibre GL Map constructor is unavailable");
      ml.setWorkerUrl(
        new URL(
          "maplibre-gl/dist/maplibre-gl-worker.mjs",
          import.meta.url,
        ).toString(),
      );
      map = new MapConstructor({
        container: container.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: [
                process.env.NEXT_PUBLIC_MAP_TILE_URL ||
                  "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
              ],
              tileSize: 256,
              attribution: "© OpenStreetMap contributors",
            },
          },
          layers: [{ id: "osm", type: "raster", source: "osm" }],
        },
        center: [0, 20],
        zoom: 1.4,
        attributionControl: true,
      });
      mapRef.current = map;
      map.on("load", () => {
        if (disposed) return;
        setLoaded(true);
        map.addSource(sourceId, {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
          cluster: true,
          clusterRadius: 44,
          clusterMaxZoom: 14,
        });
        map.addLayer({
          id: "property-clusters",
          type: "circle",
          source: sourceId,
          filter: ["has", "point_count"],
          paint: {
            "circle-color": "#da1249",
            "circle-radius": [
              "step",
              ["get", "point_count"],
              20,
              10,
              25,
              30,
              31,
            ],
            "circle-stroke-color": "#fff",
            "circle-stroke-width": 2,
          },
        });
        map.addLayer({
          id: "property-cluster-count",
          type: "symbol",
          source: sourceId,
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": 12,
          },
          paint: { "text-color": "#fff" },
        });
        map.addLayer({
          id: "property-points",
          type: "circle",
          source: sourceId,
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-radius": [
              "case",
              ["boolean", ["feature-state", "active"], false],
              10,
              7,
            ],
            "circle-color": [
              "case",
              ["boolean", ["feature-state", "active"], false],
              "#da1249",
              "#fff",
            ],
            "circle-stroke-color": "#da1249",
            "circle-stroke-width": 2,
          },
        });
        map.addLayer({
          id: "property-prices",
          type: "symbol",
          source: sourceId,
          filter: ["!", ["has", "point_count"]],
          layout: {
            "text-field": ["get", "price"],
            "text-size": 12,
            "text-offset": [0, -1.8],
            "text-allow-overlap": false,
          },
          paint: {
            "text-color": "#222",
            "text-halo-color": "#fff",
            "text-halo-width": 2,
          },
        });
        const setCursor = (cursor) => {
          map.getCanvas().style.cursor = cursor;
        };
        map.on("click", "property-clusters", (event) => {
          const feature = map.queryRenderedFeatures(event.point, {
            layers: ["property-clusters"],
          })[0];
          map
            .getSource(sourceId)
            .getClusterExpansionZoom(
              feature.properties.cluster_id,
              (error, zoom) => {
                if (!error)
                  map.easeTo({ center: feature.geometry.coordinates, zoom });
              },
            );
        });
        map.on("click", "property-points", (event) => {
          const feature = map.queryRenderedFeatures(event.point, {
            layers: ["property-points"],
          })[0];
          if (feature) callbacks.current.onSelect(feature.properties.id);
        });
        map.on("mousemove", "property-points", (event) => {
          const feature = map.queryRenderedFeatures(event.point, {
            layers: ["property-points"],
          })[0];
          setCursor("pointer");
          if (feature) callbacks.current.onActive(feature.properties.id, "map");
        });
        map.on("mouseleave", "property-points", () => {
          setCursor("");
          callbacks.current.onActive(null, "map");
        });
        map.on("moveend", () => {
          const bounds = map.getBounds();
          callbacks.current.onBoundsChange(
            [
              bounds.getWest(),
              bounds.getSouth(),
              bounds.getEast(),
              bounds.getNorth(),
            ].join(","),
          );
        });
      });
    })();
    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const source = loaded && map?.getSource(sourceId);
    if (!source) return;
    const features = properties.filter(validPoint).map((property) => ({
      type: "Feature",
      id: String(property._id),
      geometry: { type: "Point", coordinates: property.location.coordinates },
      properties: {
        id: String(property._id),
        price: `₹${Number(property.pricing?.pricePerNight || 0).toLocaleString("en-IN")}`,
      },
    }));
    source.setData({ type: "FeatureCollection", features });
    if (features.length && !didFit.current && !isFetching) {
      const points = features.map((feature) => feature.geometry.coordinates);
      if (points.length === 1) map.flyTo({ center: points[0], zoom: 12 });
      else {
        const lngs = points.map(([lng]) => lng);
        const lats = points.map(([, lat]) => lat);
        const west = Math.min(...lngs);
        const east = Math.max(...lngs);
        const south = Math.min(...lats);
        const north = Math.max(...lats);
        if (west === east && south === north)
          map.flyTo({ center: points[0], zoom: 12 });
        else
          map.fitBounds(
            [
              [west, south],
              [east, north],
            ],
            { padding: 48, maxZoom: 13 },
          );
      }
      didFit.current = true;
    }
  }, [properties, loaded, isFetching]);

  useEffect(() => {
    const map = mapRef.current;
    const element = container.current;
    if (!loaded || !map || !element || typeof ResizeObserver === "undefined")
      return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width && entry.contentRect.height) map.resize();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [loaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map?.getSource(sourceId)) return;
    const ids = properties
      .filter(validPoint)
      .map((property) => String(property._id));
    for (const id of ids) {
      map.setFeatureState(
        { source: sourceId, id },
        { active: id === activeId },
      );
    }
  }, [activeId, properties, loaded]);

  return (
    <div
      ref={container}
      className="h-full min-h-[400px] w-full rounded-2xl"
      aria-label="Map of property search results"
    />
  );
}
