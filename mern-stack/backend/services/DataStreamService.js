const EventEmitter = require('events');

class DataStreamService extends EventEmitter {
    constructor() {
        super();
        this.streams = new Map();
        this.isActive = false;
    }

    // Start the data streaming service
    start() {
        if (this.isActive) {
            console.log('Data stream service is already running');
            return;
        }

        this.isActive = true;
        console.log('🌊 Data Stream Service started');

        // Start real-time data generation
        this.startMarineDataStream();
        this.startWeatherDataStream();
        this.startSensorDataStream();
        this.startAlertStream();
    }

    // Stop the data streaming service
    stop() {
        if (!this.isActive) {
            console.log('Data stream service is not running');
            return;
        }

        this.isActive = false;

        // Clear all intervals
        this.streams.forEach((interval, key) => {
            clearInterval(interval);
        });
        this.streams.clear();

        console.log('🛑 Data Stream Service stopped');
    }

    // Start marine data stream
    startMarineDataStream() {
        const interval = setInterval(() => {
            if (!this.isActive) return;

            const marineData = this.generateMarineData();
            this.emit('marine-data', marineData);
        }, 5000); // Every 5 seconds

        this.streams.set('marine-data', interval);
    }

    // Start weather data stream
    startWeatherDataStream() {
        const interval = setInterval(() => {
            if (!this.isActive) return;

            const weatherData = this.generateWeatherData();
            this.emit('weather-data', weatherData);
        }, 10000); // Every 10 seconds

        this.streams.set('weather-data', interval);
    }

    // Start sensor data stream
    startSensorDataStream() {
        const interval = setInterval(() => {
            if (!this.isActive) return;

            const sensorData = this.generateSensorData();
            this.emit('sensor-data', sensorData);
        }, 3000); // Every 3 seconds

        this.streams.set('sensor-data', interval);
    }

    // Start alert stream
    startAlertStream() {
        const interval = setInterval(() => {
            if (!this.isActive) return;

            // Generate alerts less frequently and randomly
            if (Math.random() < 0.1) { // 10% chance every interval
                const alertData = this.generateAlert();
                this.emit('alert', alertData);
            }
        }, 30000); // Every 30 seconds

        this.streams.set('alerts', interval);
    }

    // Generate mock marine data
    generateMarineData() {
        const locations = [
            { name: 'Pacific North', lat: 45.0, lon: -150.0 },
            { name: 'Atlantic East', lat: 40.0, lon: -70.0 },
            { name: 'Gulf of Mexico', lat: 25.0, lon: -90.0 },
            { name: 'Arctic Ocean', lat: 80.0, lon: -120.0 }
        ];

        const location = locations[Math.floor(Math.random() * locations.length)];

        return {
            timestamp: new Date(),
            location,
            data: {
                temperature: (Math.random() * 25 + 5).toFixed(1),
                salinity: (Math.random() * 5 + 30).toFixed(1),
                ph: (Math.random() * 1.5 + 7.5).toFixed(2),
                oxygen: (Math.random() * 4 + 4).toFixed(1),
                depth: Math.floor(Math.random() * 1000),
                turbidity: (Math.random() * 10).toFixed(1)
            },
            quality: Math.random() > 0.1 ? 'good' : 'questionable'
        };
    }

    // Generate mock weather data
    generateWeatherData() {
        return {
            timestamp: new Date(),
            data: {
                temperature: (Math.random() * 15 + 10).toFixed(1),
                humidity: Math.floor(Math.random() * 20 + 60),
                windSpeed: (Math.random() * 20 + 5).toFixed(1),
                windDirection: Math.floor(Math.random() * 360),
                pressure: (Math.random() * 50 + 1000).toFixed(1),
                visibility: (Math.random() * 5 + 10).toFixed(1),
                waveHeight: (Math.random() * 3 + 1).toFixed(1),
                conditions: ['clear', 'partly_cloudy', 'overcast', 'light_rain'][Math.floor(Math.random() * 4)]
            }
        };
    }

    // Generate mock sensor data
    generateSensorData() {
        const sensors = [
            { id: 'BUOY_001', type: 'weather_buoy', location: { lat: 48.0, lon: -125.0 } },
            { id: 'TEMP_002', type: 'temperature_probe', location: { lat: 35.0, lon: -65.0 } },
            { id: 'SAT_003', type: 'satellite', location: { lat: 0, lon: 0 } }
        ];

        const sensor = sensors[Math.floor(Math.random() * sensors.length)];

        return {
            timestamp: new Date(),
            sensor,
            status: Math.random() > 0.05 ? 'active' : 'warning',
            data: this.generateSensorReadings(sensor.type)
        };
    }

    // Generate sensor readings based on type
    generateSensorReadings(type) {
        switch (type) {
            case 'weather_buoy':
                return {
                    temperature: (Math.random() * 15 + 10).toFixed(1),
                    pressure: (Math.random() * 50 + 1000).toFixed(1),
                    windSpeed: (Math.random() * 25 + 5).toFixed(1),
                    waveHeight: (Math.random() * 4 + 1).toFixed(1)
                };
            case 'temperature_probe':
                return {
                    temperature: (Math.random() * 10 + 2).toFixed(1),
                    depth: Math.floor(Math.random() * 2000 + 500),
                    salinity: (Math.random() * 5 + 30).toFixed(1)
                };
            case 'satellite':
                return {
                    chlorophyll: (Math.random() * 2).toFixed(1),
                    turbidity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
                    coverage: (Math.random() * 10 + 90).toFixed(1) + '%'
                };
            default:
                return {};
        }
    }

    // Generate mock alerts
    generateAlert() {
        const alertTypes = [
            {
                type: 'temperature_anomaly',
                severity: 'high',
                title: 'Temperature Spike Detected',
                message: 'Unusual temperature increase detected'
            },
            {
                type: 'marine_life',
                severity: 'medium',
                title: 'Marine Life Alert',
                message: 'Large marine animal detected in area'
            },
            {
                type: 'weather',
                severity: 'high',
                title: 'Weather Warning',
                message: 'Severe weather system approaching'
            },
            {
                type: 'pollution',
                severity: 'medium',
                title: 'Pollution Detected',
                message: 'Elevated pollution levels detected'
            }
        ];

        const alert = alertTypes[Math.floor(Math.random() * alertTypes.length)];

        return {
            id: Date.now(),
            ...alert,
            timestamp: new Date(),
            location: {
                lat: (Math.random() - 0.5) * 180,
                lon: (Math.random() - 0.5) * 360
            },
            status: 'active'
        };
    }

    // Get service status
    getStatus() {
        return {
            isActive: this.isActive,
            activeStreams: Array.from(this.streams.keys()),
            uptime: this.isActive ? process.uptime() : 0
        };
    }
}

module.exports = new DataStreamService();