import { useState } from 'react';

export interface Event {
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

export const useEvents = () => {
  const [events, setEvents] = useState<Event[]>([
    {
      id: '1',
      name: 'Festa de Aniversário',
      description: 'Uma festa de aniversário incrível com música ao vivo, comida e bebidas.',
      date: '15/12/2024',
      time: '20:00',
      price: 'R$ 50,00',
      category: 'Social',
      location: 'Centro de Eventos - São Paulo',
      image: null,
      createdBy: 'Ana Silva'
    },
    {
      id: '2',
      name: 'Workshop React Native',
      description: 'Workshop completo sobre React Native com foco em desenvolvimento mobile.',
      date: '20/12/2024',
      time: '14:00',
      price: 'Grátis',
      category: 'Educação',
      location: 'Universidade - São Paulo',
      image: null,
      createdBy: 'João Santos'
    }
  ]);

  const addEvent = (eventData: Omit<Event, 'id'>) => {
    const newEvent: Event = {
      ...eventData,
      id: Date.now().toString(),
    };
    setEvents(prev => [newEvent, ...prev]);
  };

  const deleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(event => event.id !== eventId));
  };

  return {
    events,
    addEvent,
    deleteEvent
  };
};