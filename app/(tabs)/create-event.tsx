import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import InteractiveMap from '../InteractiveMap';

interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  price: string;
  category: string;
  location: string;
  image: string | null;
  createdBy: string;
  coordinates?: { lat: number; lng: number };
  mapSnapshot?: string;
}

export default function CreateEventScreen() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    time: '',
    price: '',
    category: '',
    location: ''
  });
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [savedMap, setSavedMap] = useState<string | null>(null);
  const router = useRouter();

  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para selecionar imagens.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhotoWithCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua câmera para tirar fotos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Adicionar Imagem',
      'Escolha como deseja adicionar a imagem do evento:',
      [
        {
          text: 'Tirar Foto',
          onPress: takePhotoWithCamera,
        },
        {
          text: 'Escolher da Galeria',
          onPress: pickImageFromGallery,
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]
    );
  };

  const handleLocationSelect = (locationData: {
    address: string;
    coordinates?: { lat: number; lng: number };
    mapSnapshot?: string;
  }) => {
    console.log('Localização selecionada:', locationData); // Debug
    
    setFormData(prev => ({
      ...prev,
      location: locationData.address
    }));
    
    // CORREÇÃO: Usar o mapSnapshot do locationData ou gerar um padrão
    if (locationData.mapSnapshot) {
      setSavedMap(locationData.mapSnapshot);
    } else {
      // Gerar um mapa padrão se não vier do InteractiveMap
      const defaultMap = `https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(locationData.address)}&zoom=15&size=400x200&markers=color:red%7C${encodeURIComponent(locationData.address)}&key=YOUR_API_KEY`;
      setSavedMap(defaultMap);
    }
    
    setMapModalVisible(false);
  };

  const handleCreateEvent = async () => {
    if (!formData.name || !formData.date || !formData.price) {
      Alert.alert('Erro', 'Preencha pelo menos nome, data e preço do evento');
      return;
    }

    setLoading(true);

    try {
      const storedEvents = await AsyncStorage.getItem('events');
      const existingEvents: Event[] = storedEvents ? JSON.parse(storedEvents) : [];

      const newEvent: Event = {
        id: Date.now().toString(),
        name: formData.name,
        description: formData.description,
        date: formData.date,
        time: formData.time,
        price: formData.price,
        category: formData.category,
        location: formData.location,
        image: image,
        createdBy: 'Usuário Atual',
        coordinates: { lat: -9.9742, lng: -67.8097 }, // Coordenadas do Acre
        mapSnapshot: savedMap || undefined
      };

      const updatedEvents = [newEvent, ...existingEvents];
      
      await AsyncStorage.setItem('events', JSON.stringify(updatedEvents));

      setLoading(false);
      Alert.alert('Sucesso', 'Evento criado com sucesso!');
      router.back();
    } catch (error) {
      setLoading(false);
      Alert.alert('Erro', 'Não foi possível salvar o evento');
    }
  };

  // Função para atualizar o formData
  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Cadastrar Evento</Text>

      <View style={styles.imageSection}>
        <Text style={styles.sectionLabel}>Imagem do Evento</Text>
        
        <TouchableOpacity style={styles.imagePicker} onPress={showImagePickerOptions}>
          {image ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.image} />
              <TouchableOpacity 
                style={styles.changeImageButton}
                onPress={showImagePickerOptions}
              >
                <Text style={styles.changeImageText}>Alterar Imagem</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera" size={40} color="#6c757d" />
              <Text style={styles.imagePlaceholderText}>Toque para adicionar imagem</Text>
              <Text style={styles.imagePlaceholderSubtext}>Câmera ou Galeria</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.imageButtonsRow}>
          <TouchableOpacity 
            style={[styles.imageButton, styles.cameraButton]}
            onPress={takePhotoWithCamera}
          >
            <Ionicons name="camera-outline" size={20} color="white" />
            <Text style={styles.imageButtonText}>Câmera</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.imageButton, styles.galleryButton]}
            onPress={pickImageFromGallery}
          >
            <Ionicons name="images-outline" size={20} color="white" />
            <Text style={styles.imageButtonText}>Galeria</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionLabel}>Informações do Evento</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Nome do Evento"
          value={formData.name}
          onChangeText={(value) => updateFormData('name', value)}
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descrição do evento"
          value={formData.description}
          onChangeText={(value) => updateFormData('description', value)}
          multiline
          numberOfLines={3}
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Data (DD/MM/AAAA)"
            value={formData.date}
            onChangeText={(value) => updateFormData('date', value)}
          />

          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Horário"
            value={formData.time}
            onChangeText={(value) => updateFormData('time', value)}
          />
        </View>

        <TextInput
          style={styles.input}
          placeholder="Preço (ex: R$ 50,00)"
          value={formData.price}
          onChangeText={(value) => updateFormData('price', value)}
          keyboardType="decimal-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Categoria (ex: Festa, Workshop, Show)"
          value={formData.category}
          onChangeText={(value) => updateFormData('category', value)}
        />

        {/* Localização com Botão do Mapa */}
        <View style={styles.locationSection}>
          <Text style={styles.sectionLabel}>Local do evento</Text>
          <View style={styles.locationRow}>
            <TextInput
              style={[styles.input, styles.locationInput]}
              placeholder="Endereço do evento"
              value={formData.location}
              onChangeText={(value) => updateFormData('location', value)}
            />
            <TouchableOpacity 
              style={styles.mapButton}
              onPress={() => setMapModalVisible(true)}
            >
              <Ionicons name="map" size={20} color="white" />
              <Text style={styles.mapButtonText}>Mapa</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mapa Salvo (se existir) */}
        {savedMap && (
          <View style={styles.savedMapSection}>
            <Text style={styles.sectionLabel}>Mapa do Local</Text>
            <View style={styles.savedMapContainer}>
              <Image 
                source={{ uri: savedMap }} 
                style={styles.savedMapImage}
                resizeMode="cover"
              />
              <Text style={styles.mapAddress}>📍 {formData.location}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleCreateEvent}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Criando Evento...' : 'Criar Evento'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal do Mapa Interativo */}
      <InteractiveMap
        visible={mapModalVisible}
        onClose={() => setMapModalVisible(false)}
        onLocationSelect={handleLocationSelect}
        initialAddress={formData.location}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1a1a1a',
    textAlign: 'center',
  },
  imageSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#1a1a1a',
  },
  imagePicker: {
    alignItems: 'center',
    marginBottom: 10,
  },
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },
  changeImageButton: {
    padding: 8,
  },
  changeImageText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  imagePlaceholder: {
    width: 200,
    height: 150,
    backgroundColor: '#e9ecef',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#dee2e6',
    borderStyle: 'dashed',
  },
  imagePlaceholderText: {
    color: '#6c757d',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  imagePlaceholderSubtext: {
    color: '#6c757d',
    fontSize: 12,
    marginTop: 4,
  },
  imageButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  cameraButton: {
    backgroundColor: '#28a745',
  },
  galleryButton: {
    backgroundColor: '#17a2b8',
  },
  imageButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  locationSection: {
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationInput: {
    flex: 1,
    marginRight: 10,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    minWidth: 80,
    justifyContent: 'center',
  },
  mapButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  savedMapSection: {
    marginBottom: 12,
  },
  savedMapContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  savedMapImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  mapAddress: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});