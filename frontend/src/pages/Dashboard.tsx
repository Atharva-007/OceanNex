import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { toast } from 'react-hot-toast';
import api from '../utils/api';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();
  const [activeTab, setActiveTab] = useState('overview');
  const [marineData, setMarineData] = useState<any>(null);
  const [realtimeStats, setRealtimeStats] = useState({
    temperature: 23.5,
    salinity: 35.2,
    ph: 8.1,
    oxygen: 7.8
  });

  useEffect(() => {
    // Fetch initial marine data
    const fetchMarineData = async () => {
      try {
        const response = await api.get('/marine-data/analytics');
        setMarineData(response.data);
      } catch (error) {
        console.error('Failed to fetch marine data:', error);
      }
    };

    fetchMarineData();
  }, []);

  useEffect(() => {
    // Listen for real-time updates
    if (socket) {
      socket.on('marine_data_update', (data) => {
        setRealtimeStats(data);
      });

      return () => {
        socket.off('marine_data_update');
      };
    }
  }, [socket]);

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'realtime', label: 'Real-time Data', icon: '🌊' },
    { id: 'maps', label: 'Ocean Maps', icon: '🗺️' },
    { id: 'species', label: 'Marine Life', icon: '🐋' },
    { id: 'weather', label: 'Weather', icon: '⛈️' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'alerts', label: 'Alerts', icon: '🚨' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900">
      {/* Header */}
      <header className="glass-dark border-b border-gray-700 sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">
                Ocean<span className="text-blue-400">NEX</span>
              </h1>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <span className="text-sm text-gray-300">
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-white font-medium">{user?.firstName} {user?.lastName}</div>
                <div className="text-sm text-gray-400 capitalize">{user?.plan} Plan</div>
              </div>
              <button
                onClick={logout}
                className="btn-secondary text-sm px-4 py-2"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen glass-dark border-r border-gray-700">
          <nav className="p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all duration-200 flex items-center space-x-3 ${activeTab === item.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-white mb-6">Dashboard Overview</h2>

              {/* Real-time Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="glass p-6 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Sea Temperature</p>
                      <p className="text-2xl font-bold text-white">{realtimeStats.temperature}°C</p>
                    </div>
                    <div className="text-3xl">🌡️</div>
                  </div>
                  <div className="mt-2 text-green-400 text-sm">+0.3°C from yesterday</div>
                </div>

                <div className="glass p-6 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Salinity</p>
                      <p className="text-2xl font-bold text-white">{realtimeStats.salinity} PSU</p>
                    </div>
                    <div className="text-3xl">🧂</div>
                  </div>
                  <div className="mt-2 text-blue-400 text-sm">Normal range</div>
                </div>

                <div className="glass p-6 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">pH Level</p>
                      <p className="text-2xl font-bold text-white">{realtimeStats.ph}</p>
                    </div>
                    <div className="text-3xl">⚗️</div>
                  </div>
                  <div className="mt-2 text-yellow-400 text-sm">Slightly alkaline</div>
                </div>

                <div className="glass p-6 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Oxygen</p>
                      <p className="text-2xl font-bold text-white">{realtimeStats.oxygen} mg/L</p>
                    </div>
                    <div className="text-3xl">💨</div>
                  </div>
                  <div className="mt-2 text-green-400 text-sm">Healthy levels</div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass p-6 rounded-xl mb-8">
                <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    onClick={() => setActiveTab('realtime')}
                    className="btn-primary text-center p-4 rounded-lg"
                  >
                    <div className="text-2xl mb-2">📡</div>
                    <div>View Live Data</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('maps')}
                    className="btn-secondary text-center p-4 rounded-lg"
                  >
                    <div className="text-2xl mb-2">🗺️</div>
                    <div>Ocean Maps</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('species')}
                    className="btn-secondary text-center p-4 rounded-lg"
                  >
                    <div className="text-2xl mb-2">🐋</div>
                    <div>Species Data</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="btn-secondary text-center p-4 rounded-lg"
                  >
                    <div className="text-2xl mb-2">📊</div>
                    <div>Analytics</div>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="glass p-6 rounded-xl">
                <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-white">New marine data collected from Pacific Northwest</p>
                      <p className="text-gray-400 text-sm">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-white">Whale migration pattern updated</p>
                      <p className="text-gray-400 text-sm">15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-white">Temperature anomaly detected in Atlantic</p>
                      <p className="text-gray-400 text-sm">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'realtime' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-white mb-6">Real-time Marine Data</h2>
              <div className="glass p-6 rounded-xl">
                <p className="text-gray-300 text-lg">
                  Real-time data visualization component will be implemented here.
                  This will include live charts, graphs, and streaming data from marine sensors.
                </p>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <h4 className="text-white font-bold mb-2">Temperature Sensors</h4>
                    <p className="text-gray-300">Live temperature readings from 150+ sensors worldwide</p>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <h4 className="text-white font-bold mb-2">Current Monitoring</h4>
                    <p className="text-gray-300">Real-time ocean current data and flow patterns</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'maps' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-white mb-6">Interactive Ocean Maps</h2>
              <div className="glass p-6 rounded-xl">
                <p className="text-gray-300 text-lg">
                  Interactive map component with ocean data layers will be implemented here.
                  Features will include satellite imagery, bathymetry, current patterns, and more.
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'species' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-white mb-6">Marine Life Tracking</h2>
              <div className="glass p-6 rounded-xl">
                <p className="text-gray-300 text-lg">
                  Marine species tracking and identification system will be implemented here.
                  This will include migration patterns, population data, and conservation status.
                </p>
              </div>
            </motion.div>
          )}

          {/* Add other tab content as needed */}
          {!['overview', 'realtime', 'maps', 'species'].includes(activeTab) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass p-8 rounded-xl text-center"
            >
              <h2 className="text-2xl font-bold text-white mb-4">
                {sidebarItems.find(item => item.id === activeTab)?.label}
              </h2>
              <p className="text-gray-300">
                This section is under development. More features coming soon!
              </p>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;