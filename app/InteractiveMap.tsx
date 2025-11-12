import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  Modal,
  Platform,
  TextInput 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InteractiveMapProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelect: (locationData: {
    address: string;
    coordinates?: { lat: number; lng: number };
    mapSnapshot?: string;
  }) => void;
  initialAddress?: string;
}

const InteractiveMap: React.FC<InteractiveMapProps> = ({ 
  visible, 
  onClose, 
  onLocationSelect,
  initialAddress 
}) => {
  const [selectedAddress, setSelectedAddress] = useState(initialAddress || '');
  const [customAddress, setCustomAddress] = useState(initialAddress || '');

  const popularLocations = [
    { name: 'Av. Paulista, São Paulo', coords: { lat: -23.5630, lng: -46.6520 } },
    { name: 'Ibirapuera, São Paulo', coords: { lat: -23.5870, lng: -46.6570 } },
    { name: 'Centro, Rio de Janeiro', coords: { lat: -22.9068, lng: -43.1729 } },
    { name: 'Savassi, Belo Horizonte', coords: { lat: -19.9320, lng: -43.9380 } },
    { name: 'Beira Rio, Porto Alegre', coords: { lat: -30.0360, lng: -51.2280 } },
  ];

  const handleSelectLocation = (location: { name: string; coords: { lat: number; lng: number } }) => {
    setSelectedAddress(location.name);
    setCustomAddress(location.name);
  };

  const handleConfirmLocation = () => {
    if (!selectedAddress && !customAddress) {
      Alert.alert('Erro', 'Selecione ou digite uma localização');
      return;
    }

    const finalAddress = customAddress || selectedAddress;
    
    // Cria um snapshot do mapa baseado no endereço
    const mapSnapshot = `https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(finalAddress)}&zoom=15&size=400x200&markers=color:red%7C${encodeURIComponent(finalAddress)}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`;
    
    onLocationSelect({
      address: finalAddress,
      coordinates: { lat: -23.5505, lng: -46.6333 },
      mapSnapshot: mapSnapshot
    });
    
    onClose();
  };

  const handleUseCurrentLocation = () => {
    Alert.alert(
      'Localização Atual',
      'Usar sua localização atual?',
      [
        {
          text: 'Usar',
          onPress: () => {
            const currentLocation = 'Minha Localização Atual';
            setSelectedAddress(currentLocation);
            setCustomAddress(currentLocation);
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>Selecionar Localização</Text>
          <TouchableOpacity onPress={handleConfirmLocation} style={styles.confirmButton}>
            <Text style={styles.confirmText}>Confirmar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Busca por Endereço */}
          <View style={styles.searchSection}>
            <Text style={styles.sectionTitle}>Digite o endereço</Text>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Digite o endereço completo..."
                value={customAddress}
                onChangeText={setCustomAddress}
                onSubmitEditing={handleConfirmLocation}
              />
            </View>
          </View>

          {/* Localização Atual */}
          <TouchableOpacity style={styles.currentLocation} onPress={handleUseCurrentLocation}>
            <Ionicons name="locate" size={20} color="#007AFF" />
            <Text style={styles.currentLocationText}>Usar minha localização atual</Text>
          </TouchableOpacity>

          {/* Localizações Populares */}
          <View style={styles.popularSection}>
            <Text style={styles.sectionTitle}>Localizações Populares</Text>
            {popularLocations.map((location, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.locationItem,
                  selectedAddress === location.name && styles.selectedLocation
                ]}
                onPress={() => handleSelectLocation(location)}
              >
                <Ionicons 
                  name="location" 
                  size={20} 
                  color={selectedAddress === location.name ? "#007AFF" : "#666"} 
                />
                <Text style={[
                  styles.locationText,
                  selectedAddress === location.name && styles.selectedLocationText
                ]}>
                  {location.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Visualização do Mapa (Web) */}
          {Platform.OS === 'web' && customAddress && (
            <View style={styles.mapPreview}>
              <Text style={styles.sectionTitle}>Visualização</Text>
              <iframe
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(customAddress)}`}
                width="100%"
                height="200"
                style={{ border: 0, borderRadius: 10 }}
                allowFullScreen
                loading="lazy"
              />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  confirmButton: {
    padding: 8,
  },
  confirmText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  currentLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
  },
  currentLocationText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  popularSection: {
    marginBottom: 20,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedLocation: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  locationText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  selectedLocationText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  mapPreview: {
    marginTop: 20,
  },
});

export default InteractiveMap;