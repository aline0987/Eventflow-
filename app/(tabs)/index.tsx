import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
}

export default function EventsScreen() {
  const [search, setSearch] = useState('');
  const [events, setEvents] = useState<Event[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const router = useRouter();

  // Carregar eventos do AsyncStorage
  const loadEvents = async () => {
    setRefreshing(true);
    try {
      const storedEvents = await AsyncStorage.getItem('events');
      if (storedEvents) {
        const parsedEvents = JSON.parse(storedEvents);
        setEvents(parsedEvents);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Carregar eventos sempre que a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [])
  );

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(search.toLowerCase())
  );

  // Função para excluir evento
  const deleteEvent = async (eventId: string) => {
    try {
      const updatedEvents = events.filter(event => event.id !== eventId);
      setEvents(updatedEvents);
      await AsyncStorage.setItem('events', JSON.stringify(updatedEvents));
    } catch (error) {
      console.error('Erro ao excluir evento:', error);
    }
  };

  // Quando clica na lixeira
  const handleDeleteEvent = (eventId: string) => {
    setEventToDelete(eventId);
    setShowDeleteConfirm(true);
  };

  // Confirmar exclusão
  const confirmDelete = () => {
    if (eventToDelete) {
      deleteEvent(eventToDelete);
      setShowDeleteConfirm(false);
      setEventToDelete(null);
    }
  };

  // Cancelar exclusão
  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setEventToDelete(null);
  };

  const renderEventItem = ({ item }: any) => (
    <View style={styles.eventCard}>
      <View style={styles.eventContent}>
        <Text style={styles.eventName}>{item.name}</Text>
        <Text style={styles.eventDate}>Data: {item.date}</Text>
        <Text style={styles.eventPrice}>Preço: {item.price}</Text>
        <Text style={styles.eventCategory}>Categoria: {item.category}</Text>
        <Text style={styles.eventLocation}>Local: {item.location}</Text>
      </View>
      <View style={styles.eventActions}>
        <TouchableOpacity 
          style={styles.detailsButton}
          onPress={() => router.push(`/home?eventId=${item.id}`)}
        >
          <Ionicons name="eye-outline" size={18} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleDeleteEvent(item.id)}
        >
          <Ionicons name="trash-outline" size={18} color="#ff4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Componente de confirmação de exclusão
  const DeleteConfirmation = () => {
    if (!showDeleteConfirm) return null;

    return (
      <View style={styles.confirmationOverlay}>
        <View style={styles.confirmationBox}>
          <Text style={styles.confirmationTitle}>Excluir Evento</Text>
          <Text style={styles.confirmationText}>
            Tem certeza que deseja excluir este evento?
          </Text>
          <View style={styles.confirmationButtons}>
            <TouchableOpacity 
              style={styles.confirmCancelButton}
              onPress={cancelDelete}
            >
              <Text style={styles.confirmCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.confirmDeleteButton}
              onPress={confirmDelete}
            >
              <Text style={styles.confirmDeleteText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Eventos</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={loadEvents}
            disabled={refreshing}
          >
            <Ionicons 
              name="refresh" 
              size={20} 
              color={refreshing ? "#ccc" : "#007AFF"} 
            />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => router.push('/create-event')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>
      
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar eventos..."
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredEvents}
        renderItem={renderEventItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={loadEvents}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={50} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum evento encontrado</Text>
            <Text style={styles.emptySubtext}>
              Toque no botão + para criar seu primeiro evento
            </Text>
          </View>
        }
      />

      <DeleteConfirmation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  createButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  searchInput: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  eventCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventContent: {
    flex: 1,
  },
  eventName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  eventDate: {
    color: '#666',
    marginBottom: 4,
    fontSize: 14,
  },
  eventPrice: {
    fontWeight: '600',
    marginBottom: 4,
    color: '#2ecc71',
    fontSize: 14,
  },
  eventCategory: {
    color: '#3498db',
    fontSize: 14,
    marginBottom: 4,
  },
  eventLocation: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  eventActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  detailsButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#999',
    marginTop: 8,
    fontSize: 14,
  },
  confirmationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  confirmationBox: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 12,
    margin: 20,
    minWidth: 300,
  },
  confirmationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1a1a1a',
  },
  confirmationText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
  confirmationButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  confirmCancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
  },
  confirmCancelText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmDeleteButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  confirmDeleteText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});