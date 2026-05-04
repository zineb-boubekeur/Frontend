import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMapEvents } from 'react-leaflet';
import { useSelector } from 'react-redux';
import api from '../../api/axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './map.css';

// Fix icône Leaflet avec Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

type Location = {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
};

type PendingMarker = {
  lat: number;
  lng: number;
} | null;

// Composant qui écoute les clics sur la carte
function ClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function Map() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [pending, setPending] = useState<PendingMarker>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const token = useSelector((state: any) => state.auth.token);

  // Charge les lieux au démarrage
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get('/locations', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLocations(res.data);
      } catch {
        setError('Erreur lors du chargement des lieux');
      }
    };
    fetchLocations();
  }, [token]);

  const handleMapClick = (lat: number, lng: number) => {
    setPending({ lat, lng });
    setForm({ name: '', description: '' });
    setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending) return;
    try {
      const res = await api.post(
        '/locations',
        {
          name: form.name,
          description: form.description,
          latitude: pending.lat,
          longitude: pending.lng,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLocations((prev) => [...prev, res.data]);
      setPending(null);
      setForm({ name: '', description: '' });
      setSuccess('✅ Lieu ajouté avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Erreur lors de l\'ajout du lieu');
    }
  };

  return (
    <div className="map-page">
      <div className="map-header">
        <h1>Mes lieux favoris</h1>
        <p>Clique sur la carte pour ajouter un lieu</p>
      </div>

      {success && <p className="success">{success}</p>}
      {error && <p className="error">{error}</p>}

      <div className="map-layout">
        {/* Carte */}
        <MapContainer
          center={[45.7640, 4.8357]} // Lyon
          zoom={13}
          className="leaflet-map"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© OpenStreetMap contributors'
          />

          <ClickHandler onMapClick={handleMapClick} />

          {/* Marqueurs des lieux sauvegardés */}
          {locations.map((loc) => (
            <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
              <Tooltip>{loc.name}</Tooltip>
              <Popup>
                <strong>{loc.name}</strong>
                <p>{loc.description}</p>
              </Popup>
            </Marker>
          ))}

          {/* Marqueur temporaire en attente */}
          {pending && (
            <Marker position={[pending.lat, pending.lng]}>
              <Popup>Nouveau lieu...</Popup>
            </Marker>
          )}
        </MapContainer>

        {/* Formulaire d'ajout */}
        {pending && (
          <div className="location-form">
            <h3>Ajouter un lieu</h3>
            <p className="coords">
              📍 {pending.lat.toFixed(4)}, {pending.lng.toFixed(4)}
            </p>
            <form onSubmit={handleSubmit}>
              <input
                placeholder="Nom du lieu"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
              <div className="form-buttons">
                <button type="submit">Ajouter</button>
                <button type="button" onClick={() => setPending(null)}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}