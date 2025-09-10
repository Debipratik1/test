import { useRef, useState, useEffect } from 'react';
import {
  Marker,
  GoogleMap,
  LoadScript,
  StandaloneSearchBox
} from '@react-google-maps/api';

import { Box, Dialog, Button, Typography, DialogTitle, DialogContent, DialogActions } from '@mui/material';

const libraries: ("places")[] = ['places'];

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (lat: number, lng: number) => void;
  initialPosition?: { lat: number; lng: number };
};

export default function PickLocationDialog({ open, onClose, onSelect, initialPosition }: Props) {
  const [selectedPosition, setSelectedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(initialPosition || { lat: 20, lng: 78 });

  const searchBoxRef = useRef<any>(null);
  const mapRef = useRef<any>(null);

  const handlePlaceChanged = () => {
    const places = searchBoxRef.current?.getPlaces();
    if (places?.length > 0) {
      const { lat, lng } = places[0].geometry.location;
      const position = { lat: lat(), lng: lng() };
      setMapCenter(position);
      setSelectedPosition(position);
    }
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const position = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setSelectedPosition(position);
    }
  };

  const handleConfirm = () => {
    if (selectedPosition) {
      onSelect(selectedPosition.lat, selectedPosition.lng);
      onClose();
    }
  };

  useEffect(() => {
    if (open && initialPosition) {
      setMapCenter(initialPosition);
      setSelectedPosition(initialPosition);
    } else if (open && !initialPosition) {
      setMapCenter({ lat: 20, lng: 78 });
      setSelectedPosition(null);
    }
  }, [open]);


  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Select Location on Map</DialogTitle>
      <DialogContent sx={{ height: '60vh', p: 0 }}>
        <style>{`.pac-container { z-index: 9999 }`}</style>
        <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!} libraries={libraries}>
          <Box sx={{ height: '60vh', width: '100%', position: 'relative' }}>
            <StandaloneSearchBox
              onLoad={(ref) => (searchBoxRef.current = ref)}
              onPlacesChanged={handlePlaceChanged}
            >
              <input
                type="text"
                placeholder="Search location..."
                style={{
                  boxSizing: `border-box`,
                  border: `1px solid transparent`,
                  width: `240px`,
                  height: `40px`,
                  padding: `0 12px`,
                  borderRadius: `4px`,
                  boxShadow: `0 2px 6px rgba(0, 0, 0, 0.3)`,
                  fontSize: `16px`,
                  position: 'absolute',
                  top: '10px',
                  left: '50%',
                  marginLeft: '-120px',
                  zIndex: 5,
                }}
              />
            </StandaloneSearchBox>

            <GoogleMap
              center={mapCenter}
              zoom={5}
              mapContainerStyle={{ width: '100%', height: '100%' }}
              onClick={handleMapClick}
              onLoad={(map) => (mapRef.current = map)}
            >
              {selectedPosition && <Marker position={selectedPosition} />}
            </GoogleMap>

            {selectedPosition && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  zIndex: 10,
                  bgcolor: 'background.paper',
                  p: 2,
                  borderRadius: 1,
                  boxShadow: 3,
                }}
              >
                <Typography variant="body2">Selected Coordinates:</Typography>
                <Typography variant="body2">Lat: {selectedPosition.lat.toFixed(5)}</Typography>
                <Typography variant="body2">Lng: {selectedPosition.lng.toFixed(5)}</Typography>
              </Box>
            )}
          </Box>
        </LoadScript>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleConfirm} variant="contained" disabled={!selectedPosition}>
          Confirm Location
        </Button>
      </DialogActions>
    </Dialog>
  );
}
