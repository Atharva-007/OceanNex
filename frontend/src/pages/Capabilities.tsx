import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Capabilities: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <h1 className="text-2xl font-bold text-white">
                Ocean<span className="text-blue-400">NEX</span>
              </h1>
            </Link>

            <div className="flex items-center space-x-4">
              <Link to="/" className="text-white hover:text-blue-400 transition-colors">
                Home
              </Link>
              <Link to="/data-sources" className="text-white hover:text-blue-400 transition-colors">
                Data Sources
              </Link>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl font-bold text-white mb-6">
              Platform Capabilities
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Discover the full range of marine intelligence tools and features
              available through the OceanNEX platform.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {capabilities.map((capability, index) => (
              <motion.div
                key={capability.title}
                className="card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-4xl mb-4">{capability.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{capability.title}</h3>
                <p className="text-gray-300 mb-4">{capability.description}</p>
                <ul className="space-y-2">
                  {capability.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-400">
                      <span className="text-blue-400 mr-2">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

const capabilities = [
  {
    title: 'Real-time Ocean Monitoring',
    icon: '🌊',
    description: 'Continuous monitoring of ocean conditions with live data streams from global sensor networks.',
    features: [
      'Live temperature and salinity data',
      'Ocean current tracking',
      'Wave height monitoring',
      'pH and oxygen level tracking'
    ]
  },
  {
    title: 'Satellite Intelligence',
    icon: '🛰️',
    description: 'High-resolution satellite imagery and analysis for comprehensive ocean surveillance.',
    features: [
      'Multi-spectral satellite imagery',
      'Vessel tracking and identification',
      'Illegal fishing detection',
      'Environmental change monitoring'
    ]
  },
  {
    title: 'Marine Life Analytics',
    icon: '🐋',
    description: 'Advanced AI-powered marine species tracking and population analysis.',
    features: [
      'Species identification and counting',
      'Migration pattern analysis',
      'Biodiversity assessment',
      'Conservation status tracking'
    ]
  },
  {
    title: 'Weather Integration',
    icon: '⛈️',
    description: 'Comprehensive weather forecasting and storm tracking for maritime operations.',
    features: [
      'Marine weather forecasts',
      'Storm tracking and alerts',
      'Wind and wave predictions',
      'Climate pattern analysis'
    ]
  },
  {
    title: 'Data Visualization',
    icon: '📊',
    description: 'Interactive dashboards and customizable visualization tools for data analysis.',
    features: [
      'Real-time interactive charts',
      'Custom dashboard creation',
      'Data export capabilities',
      'Collaborative sharing tools'
    ]
  },
  {
    title: 'API Integration',
    icon: '🔌',
    description: 'Seamless integration with existing systems through comprehensive APIs.',
    features: [
      'RESTful API access',
      'Real-time data streaming',
      'Custom integrations',
      'Webhook notifications'
    ]
  }
];

export default Capabilities;