import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const DataSources: React.FC = () => {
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
              <Link to="/capabilities" className="text-white hover:text-blue-400 transition-colors">
                Capabilities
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
              Data Sources & Partners
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Access comprehensive marine data from leading research institutions,
              satellite providers, and oceanographic organizations worldwide.
            </p>
          </motion.div>

          {/* Data Categories */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {dataCategories.map((category, index) => (
              <motion.div
                key={category.title}
                className="card text-center"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-4xl mb-4">{category.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{category.title}</h3>
                <p className="text-gray-300 mb-4">{category.description}</p>
                <div className="text-blue-400 font-bold">{category.sources}+ Sources</div>
              </motion.div>
            ))}
          </div>

          {/* Featured Partners */}
          <motion.div
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Trusted Data Partners
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners.map((partner, index) => (
                <div key={partner.name} className="glass p-6 rounded-xl">
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">{partner.icon}</div>
                    <div>
                      <h4 className="text-white font-bold">{partner.name}</h4>
                      <p className="text-gray-400 text-sm">{partner.type}</p>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm mt-3">{partner.description}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* API Examples */}
          <motion.div
            className="glass p-8 rounded-2xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">API Integration Examples</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-white font-bold mb-3">Get Real-time Temperature Data</h4>
                <div className="bg-gray-900 p-4 rounded-lg text-sm font-mono text-gray-300">
                  <div className="text-blue-400">GET</div>
                  <div>/api/marine-data?type=temperature&region=pacific</div>
                  <div className="mt-2 text-gray-500">
                    {"{"}<br />
                    &nbsp;&nbsp;"data": [<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{"{"}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"location": "Pacific Northwest",<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"temperature": 23.5,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"timestamp": "2024-01-15T10:30:00Z"<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{"}"}<br />
                    &nbsp;&nbsp;]<br />
                    {"}"}
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-white font-bold mb-3">Species Tracking Data</h4>
                <div className="bg-gray-900 p-4 rounded-lg text-sm font-mono text-gray-300">
                  <div className="text-green-400">GET</div>
                  <div>/api/marine-data/species?endangered=true</div>
                  <div className="mt-2 text-gray-500">
                    {"{"}<br />
                    &nbsp;&nbsp;"species": [<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{"{"}<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"name": "Blue Whale",<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"population": 2500,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"status": "endangered"<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;{"}"}<br />
                    &nbsp;&nbsp;]<br />
                    {"}"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

const dataCategories = [
  {
    title: 'Oceanographic Data',
    icon: '🌊',
    description: 'Temperature, salinity, pH, currents, and chemical composition data from global ocean monitoring networks.',
    sources: 45
  },
  {
    title: 'Satellite Imagery',
    icon: '🛰️',
    description: 'High-resolution optical and radar satellite data for ocean surface monitoring and vessel detection.',
    sources: 25
  },
  {
    title: 'Marine Biology',
    icon: '🐠',
    description: 'Species tracking, population data, and biodiversity information from marine research institutions.',
    sources: 35
  }
];

const partners = [
  {
    name: 'NOAA',
    type: 'Government Agency',
    icon: '🇺🇸',
    description: 'National Oceanic and Atmospheric Administration providing comprehensive ocean and weather data.'
  },
  {
    name: 'Copernicus Marine',
    type: 'European Space Program',
    icon: '🇪🇺',
    description: 'European Union Earth observation program offering marine monitoring services.'
  },
  {
    name: 'Woods Hole',
    type: 'Research Institution',
    icon: '🔬',
    description: 'Leading oceanographic research institution providing deep-sea exploration data.'
  },
  {
    name: 'Sentinel Hub',
    type: 'Satellite Provider',
    icon: '📡',
    description: 'Cloud-based platform for satellite imagery and Earth observation data access.'
  },
  {
    name: 'IOOS',
    type: 'Observing System',
    icon: '🌐',
    description: 'Integrated Ocean Observing System for real-time coastal and ocean observations.'
  },
  {
    name: 'GEBCO',
    type: 'Bathymetry Data',
    icon: '🗺️',
    description: 'General Bathymetric Chart of the Oceans providing global ocean depth data.'
  }
];

export default DataSources;