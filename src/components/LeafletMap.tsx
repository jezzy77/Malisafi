import React, { useEffect, useRef } from "react";

interface LeafletMapProps {
  userLocation: { lat: number; lng: number };
  searchRadius: number;
  mapGridListings: any[];
  selectedListing: any;
  onSelectListing: (listing: any) => void;
  onMapClick: (lat: number, lng: number) => void;
}

export default function LeafletMap({
  userLocation,
  searchRadius,
  mapGridListings,
  selectedListing,
  onSelectListing,
  onMapClick,
}: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);
  const userCircleRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  useEffect(() => {
    // Return early if container doesn't exist or Leaflet is not loaded on window
    if (!mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) {
      console.warn("Leaflet library not found on window context.");
      return;
    }

    // Initialize map if it doesn't exist
    if (!mapInstanceRef.current) {
      // Create map instance
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.lat, userLocation.lng],
        zoom: 7,
        zoomControl: true,
      });

      // Add CartoDB Dark Matter tile layer for an elegant, tech-forward theme matching Malisafi's dark visual aesthetic
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(map);

      // Create layers groups
      markersGroupRef.current = L.layerGroup().addTo(map);

      // Handle map click to pin location
      map.on("click", (e: any) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
    }

    // Refresh layout sizing
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 150);

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.off();
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center, circle, and markers when props change
  useEffect(() => {
    const L = (window as any).L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    // 1. Move map view to user location when center changes
    map.setView([userLocation.lat, userLocation.lng], map.getZoom());

    // 2. Manage User location marker
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      // Custom colored icon or default Leaflet marker with title
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        title: "Search Center Point",
      }).addTo(map);
      userMarkerRef.current.bindPopup(`<strong style="color:#000;">Your Search Center Point</strong>`);
    }

    // 3. Update Radius Circle
    if (userCircleRef.current) {
      userCircleRef.current.setLatLng([userLocation.lat, userLocation.lng]);
      userCircleRef.current.setRadius(searchRadius * 1000); // meters
    } else {
      userCircleRef.current = L.circle([userLocation.lat, userLocation.lng], {
        color: "#f97316",
        fillColor: "#f97316",
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: "4, 4",
        radius: searchRadius * 1000,
      }).addTo(map);
    }

    // 4. Update listings markers
    if (markersGroupRef.current) {
      markersGroupRef.current.clearLayers();

      mapGridListings.forEach((l) => {
        const marker = L.marker([l.latitude, l.longitude]);
        
        // Custom popup body with CSS styling compatible with the theme
        const popupContent = document.createElement("div");
        popupContent.style.color = "#000";
        popupContent.style.fontFamily = "sans-serif";
        popupContent.style.fontSize = "11px";
        popupContent.style.width = "160px";
        
        popupContent.innerHTML = `
          <div style="font-weight: 900; font-size: 11px; margin-bottom: 2px;">KSh ${l.price.toLocaleString()}</div>
          <div style="font-weight: bold; font-size: 10px; color: #f97316; text-transform: uppercase; margin-bottom: 3px;">${l.category}</div>
          <div style="color: #475569; margin-bottom: 5px; font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${l.title}</div>
          <button id="inspect-btn-${l.id}" style="width: 100%; background: #f97316; color: #fff; font-weight: bold; border: none; padding: 4.5px; border-radius: 6px; cursor: pointer; text-transform: uppercase; font-size: 8px;">Inspect Ad</button>
        `;

        // Listen for button click inside popup
        marker.bindPopup(popupContent);
        
        marker.on("popupopen", () => {
          const btn = document.getElementById(`inspect-btn-${l.id}`);
          if (btn) {
            btn.onclick = () => {
              onSelectListing(l);
            };
          }
        });

        markersGroupRef.current.addLayer(marker);
      });
    }
  }, [userLocation, searchRadius, mapGridListings]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapContainerRef} className="w-full h-full rounded-xl" style={{ minHeight: "300px" }} />
      <div className="absolute bottom-2.5 right-2.5 z-[1000] bg-slate-950/95 border border-slate-800 text-[8px] font-mono font-black text-orange-400 px-2 py-1 rounded shadow-lg uppercase tracking-wider">
        🗺️ Leaflet OS Map Grid
      </div>
    </div>
  );
}
