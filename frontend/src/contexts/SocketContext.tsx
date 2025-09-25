import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = React.useState(false);

  useEffect(() => {
    if (isAuthenticated && token) {
      // Initialize socket connection
      socketRef.current = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token,
        },
        transports: ['websocket'],
      });

      const socket = socketRef.current;

      // Connection event handlers
      socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
        setConnected(true);
        toast.success('Real-time connection established');
      });

      socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        setConnected(false);
        if (reason === 'io server disconnect') {
          // Reconnect manually if server disconnected
          socket.connect();
        }
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnected(false);
        toast.error('Real-time connection failed');
      });

      // Marine data event handlers
      socket.on('marine_data_update', (data) => {
        console.log('Received marine data update:', data);
        // Handle real-time marine data updates
        // This can be used to update charts, maps, etc.
      });

      socket.on('alert', (alert) => {
        console.log('Received alert:', alert);
        // Handle marine alerts (storms, temperature anomalies, etc.)
        toast.error(`Marine Alert: ${alert.message}`, {
          duration: 6000,
        });
      });

      socket.on('system_notification', (notification) => {
        console.log('System notification:', notification);
        toast.info(notification.message);
      });

      // Weather event handlers
      socket.on('weather_update', (data) => {
        console.log('Weather update received:', data);
        // Handle weather updates
      });

      // Species tracking events
      socket.on('species_sighting', (data) => {
        console.log('Species sighting:', data);
        // Handle new species sightings
        if (data.endangered) {
          toast.success(`Endangered species sighted: ${data.species}`, {
            duration: 8000,
          });
        }
      });

      // Cleanup on unmount
      return () => {
        if (socket) {
          socket.disconnect();
          setConnected(false);
        }
      };
    } else {
      // Disconnect socket if not authenticated
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
    }
  }, [isAuthenticated, token]);

  const value: SocketContextType = {
    socket: socketRef.current,
    connected,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};