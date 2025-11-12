import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Image,
  ScrollView,
  Modal
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

interface User {
  name: string;
  email: string;
  phone: string;
  photo: string | null;
}

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User>({
    name: 'Ana Silva',
    email: 'ana@email.com',
    phone: '(11) 99999-9999',
    photo: null
  });
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editedUser, setEditedUser] = useState<User>(user);

  // ✅ LOGOUT FUNCIONAL DO CÓDIGO ANTERIOR
  const handleLogout = () => {
    console.log('INICIANDO LOGOUT...');
    
    // Método que funcionava antes
    if (window.confirm('Tem certeza que deseja sair para a tela de login?')) {
      console.log('Usuário confirmou logout');
      // Navegação direta e simples
      window.location.href = '/login'; // Método alternativo
    }
  };

  // ✅ GALERIA ADICIONADA
  const handlePhotoChange = async () => {
    try {
      // Pedir permissão para acessar a galeria
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para escolher uma foto.');
        return;
      }

      // Abrir a galeria
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0].uri) {
        const updatedUser = { 
          ...user, 
          photo: result.assets[0].uri
        };
        setUser(updatedUser);
        setEditedUser(updatedUser);
        AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
        Alert.alert('Sucesso!', 'Foto de perfil atualizada!');
      }
    } catch (error) {
      console.log('Erro ao selecionar imagem:', error);
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  };

  // ✅ EDITAR PERFIL FUNCIONAL
  const handleSaveEdit = () => {
    if (!editedUser.name.trim() || !editedUser.email.trim()) {
      Alert.alert('Atenção', 'Nome e email são obrigatórios!');
      return;
    }
    
    setUser(editedUser);
    AsyncStorage.setItem('userData', JSON.stringify(editedUser));
    setEditModalVisible(false);
    Alert.alert('Sucesso!', 'Perfil atualizado com sucesso!');
  };

  // ✅ MEUS EVENTOS FUNCIONAL
  const handleMyEvents = () => {
    router.push('/(tabs)');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Meu Perfil</Text>
      
      {/* Card do Perfil - COM FOTO */}
      <View style={styles.profileCard}>
        <TouchableOpacity onPress={handlePhotoChange}>
          {user.photo ? (
            <Image source={{ uri: user.photo }} style={styles.userPhoto} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="person" size={40} color="#6c757d" />
            </View>
          )}
          <View style={styles.editPhotoBadge}>
            <Ionicons name="camera" size={16} color="white" />
          </View>
        </TouchableOpacity>
        
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        <Text style={styles.userPhone}>{user.phone}</Text>
      </View>

      {/* Menu de Ações - APENAS O QUE FUNCIONA */}
      <View style={styles.menu}>
        
        {/* EDITAR PERFIL */}
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => {
            setEditedUser(user);
            setEditModalVisible(true);
          }}
        >
          <Ionicons name="create-outline" size={24} color="#007AFF" />
          <Text style={styles.menuText}>Editar Perfil</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        {/* MEUS EVENTOS */}
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={handleMyEvents}
        >
          <Ionicons name="calendar-outline" size={24} color="#28a745" />
          <Text style={styles.menuText}>Meus Eventos</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        {/* SAIR - FUNCIONAL DO CÓDIGO ANTERIOR */}
        <TouchableOpacity 
          style={[styles.menuItem, styles.logoutItem]} 
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
          <Text style={[styles.menuText, styles.logoutText]}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Edição - COM FOTO */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Perfil</Text>

            <TouchableOpacity style={styles.photoEdit} onPress={handlePhotoChange}>
              {editedUser.photo ? (
                <Image source={{ uri: editedUser.photo }} style={styles.editPhoto} />
              ) : (
                <View style={styles.editPhotoPlaceholder}>
                  <Ionicons name="person" size={30} color="#6c757d" />
                </View>
              )}
              <Text style={styles.changePhotoText}>Alterar Foto</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Seu nome"
              value={editedUser.name}
              onChangeText={(text) => setEditedUser({...editedUser, name: text})}
            />

            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              value={editedUser.email}
              onChangeText={(text) => setEditedUser({...editedUser, email: text})}
              keyboardType="email-address"
            />

            <TextInput
              style={styles.input}
              placeholder="(11) 99999-9999"
              value={editedUser.phone}
              onChangeText={(text) => setEditedUser({...editedUser, phone: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveEdit}>
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1a1a1a',
    textAlign: 'center',
  },
  profileCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  userPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#dee2e6',
  },
  editPhotoBadge: {
    position: 'absolute',
    bottom: 20,
    right: 0,
    backgroundColor: '#007AFF',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a1a',
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  userPhone: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  menu: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 16,
    color: '#1a1a1a',
  },
  logoutItem: {
    borderBottomWidth: 0,
    backgroundColor: '#FFF5F5',
  },
  logoutText: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#1a1a1a',
  },
  photoEdit: {
    alignItems: 'center',
    marginBottom: 20,
  },
  editPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  editPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  changePhotoText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6c757d',
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6c757d',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});