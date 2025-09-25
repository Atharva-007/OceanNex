import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div
              className="flex items-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-2xl font-bold text-white">
                Ocean<span className="text-blue-400">NEX</span>
              </h1>
            </motion.div>

            <motion.div
              className="flex items-center space-x-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Link to="/capabilities" className="text-white hover:text-blue-400 transition-colors">
                Capabilities
              </Link>
              <Link to="/data-sources" className="text-white hover:text-blue-400 transition-colors">
                Data Sources
              </Link>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
                Advanced Marine
                <span className="block text-blue-400">Intelligence Platform</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Harness the power of real-time oceanographic data, satellite intelligence,
                and AI-driven insights for marine research and commercial applications.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary text-lg px-8 py-4">
                  Start Free Trial
                </Link>
                <Link to="/capabilities" className="btn-secondary text-lg px-8 py-4">
                  Explore Features
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="glass p-8 rounded-2xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Global Ocean Coverage</span>
                    <span className="text-blue-400 font-bold">98.7%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '98.7%' }}
                      transition={{ duration: 2, delay: 1 }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Data Sources</span>
                    <span className="text-blue-400 font-bold">150+</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2, delay: 1.2 }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Real-time Updates</span>
                    <span className="text-blue-400 font-bold">24/7</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2, delay: 1.4 }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Comprehensive Marine Intelligence
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              From satellite imagery to deep-sea sensors, access the most comprehensive
              marine data ecosystem for your research and commercial needs.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="card hover:scale-105"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-blue-400 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl font-bold text-blue-400 mb-2">{stat.value}</div>
                <div className="text-gray-300">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Explore the Ocean's Depths?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join thousands of researchers and organizations using OceanNEX
              to unlock marine insights and drive ocean conservation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Start Your Journey
              </Link>
              <Link to="/dashboard" className="btn-secondary text-lg px-8 py-4">
                View Demo
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400">
            © 2024 OceanNEX. All rights reserved. |
            <span className="text-blue-400"> Advancing Ocean Science Through Technology</span>
          </p>
        </div>
      </footer>
    </div>
  );
};

const features = [
  {
    title: 'Real-time Oceanographic Data',
    description: 'Access live sea surface temperature, salinity, pH levels, and current patterns from global sensor networks.',
    icon: '🌊'
  },
  {
    title: 'Satellite Intelligence',
    description: 'High-resolution satellite imagery and analytics for marine ecosystem monitoring and vessel tracking.',
    icon: '🛰️'
  },
  {
    title: 'Marine Life Tracking',
    description: 'Advanced species identification and migration pattern analysis using AI-powered recognition systems.',
    icon: '🐋'
  },
  {
    title: 'Environmental Analytics',
    description: 'Comprehensive environmental impact assessments and predictive modeling for marine ecosystems.',
    icon: '📊'
  },
  {
    title: 'Weather Integration',
    description: 'Integrated weather forecasting and storm tracking for maritime safety and operational planning.',
    icon: '⛈️'
  },
  {
    title: 'Custom Dashboards',
    description: 'Tailored visualization dashboards for research institutions and commercial marine operations.',
    icon: '📈'
  }
];

const stats = [
  { value: '150+', label: 'Data Sources' },
  { value: '98.7%', label: 'Ocean Coverage' },
  { value: '24/7', label: 'Real-time Updates' },
  { value: '50+', label: 'Countries Served' }
];

export default LandingPage;