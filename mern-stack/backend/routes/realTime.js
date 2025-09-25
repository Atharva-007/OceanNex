const express = require('express');
const router = express.Router();

// @route   GET /api/real-time/marine-data
// @desc    Get real-time marine data stream
// @access  Private
router.get('/marine-data', async (req, res) => {
    try {
        const { dataType, region, limit = 50 } = req.query;

        // Mock real-time data
        const realTimeData = {
            timestamp: new Date(),
            dataPoints: generateRealTimeData(dataType, region, parseInt(limit)),
            summary: {
                totalSensors: Math.floor(Math.random() * 100) + 50,
                activeSensors: Math.floor(Math.random() * 90) + 45,
                dataQuality: (Math.random() * 10 + 90).toFixed(1) + '%'
            }
        };

        res.json({
            success: true,
            data: realTimeData
        });

    } catch (error) {
        console.error('Real-time data error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/real-time/alerts
// @desc    Get real-time alerts and notifications
// @access  Private
router.get('/alerts', async (req, res) => {
    try {
        const alerts = [
            {
                id: 1,
                type: 'temperature_anomaly',
                severity: 'high',
                title: 'Temperature Spike Detected',
                message: 'Unusual temperature increase of 3°C detected in sector NP-45',
                location: {
                    name: 'North Pacific',
                    coordinates: { lat: 45.0, lon: -150.0 }
                },
                timestamp: new Date(Date.now() - 10 * 60 * 1000),
                status: 'active',
                affectedArea: '500 km²'
            },
            {
                id: 2,
                type: 'marine_life',
                severity: 'medium',
                title: 'Whale Migration Alert',
                message: 'Large whale pod detected entering shipping lane',
                location: {
                    name: 'Atlantic Ocean',
                    coordinates: { lat: 40.0, lon: -70.0 }
                },
                timestamp: new Date(Date.now() - 25 * 60 * 1000),
                status: 'monitoring',
                affectedArea: '200 km²'
            },
            {
                id: 3,
                type: 'weather',
                severity: 'high',
                title: 'Storm System Approaching',
                message: 'Category 2 storm system approaching Gulf of Mexico',
                location: {
                    name: 'Gulf of Mexico',
                    coordinates: { lat: 25.0, lon: -90.0 }
                },
                timestamp: new Date(Date.now() - 45 * 60 * 1000),
                status: 'warning',
                affectedArea: '1500 km²'
            }
        ];

        res.json({
            success: true,
            alerts,
            summary: {
                total: alerts.length,
                high: alerts.filter(a => a.severity === 'high').length,
                medium: alerts.filter(a => a.severity === 'medium').length,
                low: alerts.filter(a => a.severity === 'low').length
            }
        });

    } catch (error) {
        console.error('Real-time alerts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/real-time/sensors
// @desc    Get real-time sensor status
// @access  Private
router.get('/sensors', async (req, res) => {
    try {
        const sensors = [
            {
                id: 'BUOY_001',
                name: 'Pacific Northwest Buoy',
                type: 'weather_buoy',
                location: { lat: 48.0, lon: -125.0 },
                status: 'active',
                lastUpdate: new Date(Date.now() - 5 * 60 * 1000),
                data: {
                    temperature: 12.5,
                    pressure: 1013.2,
                    windSpeed: 15.3,
                    waveHeight: 2.1
                }
            },
            {
                id: 'TEMP_002',
                name: 'Atlantic Deep Sensor',
                type: 'temperature_probe',
                location: { lat: 35.0, lon: -65.0 },
                status: 'active',
                lastUpdate: new Date(Date.now() - 2 * 60 * 1000),
                data: {
                    temperature: 4.2,
                    depth: 1500,
                    salinity: 35.1
                }
            },
            {
                id: 'SAT_003',
                name: 'Ocean Color Satellite',
                type: 'satellite',
                location: { lat: 0, lon: 0 },
                status: 'active',
                lastUpdate: new Date(Date.now() - 30 * 60 * 1000),
                data: {
                    chlorophyll: 0.8,
                    turbidity: 'low',
                    coverage: '98%'
                }
            }
        ];

        res.json({
            success: true,
            sensors,
            summary: {
                total: sensors.length,
                active: sensors.filter(s => s.status === 'active').length,
                offline: sensors.filter(s => s.status === 'offline').length,
                maintenance: sensors.filter(s => s.status === 'maintenance').length
            }
        });

    } catch (error) {
        console.error('Real-time sensors error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/real-time/weather
// @desc    Get real-time weather data
// @access  Private
router.get('/weather', async (req, res) => {
    try {
        const { region } = req.query;

        const weatherData = {
            current: {
                temperature: (Math.random() * 15 + 10).toFixed(1),
                humidity: Math.floor(Math.random() * 20 + 60),
                windSpeed: (Math.random() * 20 + 5).toFixed(1),
                windDirection: Math.floor(Math.random() * 360),
                pressure: (Math.random() * 50 + 1000).toFixed(1),
                visibility: (Math.random() * 5 + 10).toFixed(1),
                waveHeight: (Math.random() * 3 + 1).toFixed(1),
                conditions: ['clear', 'partly_cloudy', 'overcast', 'light_rain'][Math.floor(Math.random() * 4)]
            },
            forecast: generateWeatherForecast(),
            alerts: [
                {
                    type: 'marine_warning',
                    severity: 'moderate',
                    message: 'Small craft advisory in effect',
                    validUntil: new Date(Date.now() + 6 * 60 * 60 * 1000)
                }
            ]
        };

        res.json({
            success: true,
            data: weatherData,
            region: region || 'global'
        });

    } catch (error) {
        console.error('Real-time weather error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Helper function to generate real-time data
function generateRealTimeData(dataType, region, limit) {
    const data = [];

    for (let i = 0; i < limit; i++) {
        const baseData = {
            id: `sensor_${i + 1}`,
            timestamp: new Date(Date.now() - Math.random() * 60 * 60 * 1000),
            location: {
                lat: (Math.random() - 0.5) * 180,
                lon: (Math.random() - 0.5) * 360,
                region: region || ['Pacific', 'Atlantic', 'Indian', 'Arctic'][Math.floor(Math.random() * 4)]
            },
            quality: Math.random() > 0.1 ? 'good' : 'questionable'
        };

        switch (dataType) {
            case 'temperature':
                baseData.value = (Math.random() * 30 + 5).toFixed(1);
                baseData.unit = '°C';
                break;
            case 'salinity':
                baseData.value = (Math.random() * 5 + 30).toFixed(1);
                baseData.unit = 'PSU';
                break;
            case 'ph':
                baseData.value = (Math.random() * 1 + 7.5).toFixed(2);
                baseData.unit = 'pH';
                break;
            case 'oxygen':
                baseData.value = (Math.random() * 4 + 4).toFixed(1);
                baseData.unit = 'mg/L';
                break;
            default:
                baseData.value = Math.random() * 100;
                baseData.unit = 'units';
        }

        data.push(baseData);
    }

    return data;
}

// Helper function to generate weather forecast
function generateWeatherForecast() {
    const forecast = [];

    for (let i = 1; i <= 7; i++) {
        forecast.push({
            day: new Date(Date.now() + i * 24 * 60 * 60 * 1000),
            temperature: {
                min: Math.floor(Math.random() * 10 + 5),
                max: Math.floor(Math.random() * 15 + 15)
            },
            windSpeed: (Math.random() * 25 + 5).toFixed(1),
            waveHeight: (Math.random() * 4 + 1).toFixed(1),
            conditions: ['sunny', 'partly_cloudy', 'cloudy', 'rainy', 'stormy'][Math.floor(Math.random() * 5)]
        });
    }

    return forecast;
}

module.exports = router;