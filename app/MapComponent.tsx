import React from 'react';
import { Platform, View, StyleSheet, TouchableOpacity, Text, Linking } from 'react-native';

interface MapComponentProps {
  address?: string;
}

const MapComponent: React.FC<MapComponentProps> = ({ address = 'São Paulo, SP' }) => {
  
  // Função para abrir mapa no dispositivo móvel
  const openMapsApp = () => {
    const url = Platform.select({
      ios: `http://maps.apple.com/?q=${encodeURIComponent(address)}`,
      android: `geo:0,0?q=${encodeURIComponent(address)}`,
      default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    });
    
    Linking.openURL(url!).catch(() => {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
    });
  };

  // WEB: Mostra mapa embed
  if (Platform.OS === 'web') {
    return (
      <View style={styles.mapContainer}>
        <iframe
          src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(address)}`}
          width="100%"
          height="100%"
          style={{ border: 0, borderRadius: 10 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </View>
    );
  }

  // MOBILE: Mostra botão para abrir app de mapa
  return (
    <TouchableOpacity style={styles.mobileMapButton} onPress={openMapsApp}>
      <Text style={styles.mapButtonText}>📍 Abrir no Mapa</Text>
      <Text style={styles.addressText}>{address}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  mapContainer: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    marginVertical: 10,
  },
  mobileMapButton: {
    width: '100%',
    height: 80,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    marginVertical: 10,
    justifyContent: 'center',
  },
  mapButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});

export default MapComponent;