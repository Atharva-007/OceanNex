const express = require('express');
const router = express.Router();
const MarineData = require('../models/MarineData');
const { authMiddleware } = require('../middleware/auth');

// @route   GET /api/analytics/overview
// @desc    Get analytics overview
// @access  Private
router.get('/overview', authMiddleware, async (req, res) => {
    try {
        const { timeRange = '7d' } = req.query;

        // Calculate date range
        const now = new Date();
        let startDate;

        switch (timeRange) {
            case '1d':
                startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }

        // Mock analytics data for demonstration
        const analytics = {
            totalDataPoints: Math.floor(Math.random() * 10000) + 5000,
            dataSourcesActive: Math.floor(Math.random() * 50) + 25,
            averageTemperature: (Math.random() * 10 + 20).toFixed(1),
            temperatureTrend: Math.random() > 0.5 ? 'increasing' : 'decreasing',

            dataByType: [
                { type: 'Temperature', count: Math.floor(Math.random() * 2000) + 1000, percentage: 25 },
                { type: 'Salinity', count: Math.floor(Math.random() * 1500) + 800, percentage: 20 },
                { type: 'pH Levels', count: Math.floor(Math.random() * 1200) + 600, percentage: 15 },
                { type: 'Currents', count: Math.floor(Math.random() * 1000) + 500, percentage: 12 },
                { type: 'Marine Life', count: Math.floor(Math.random() * 800) + 400, percentage: 10 },
                { type: 'Weather', count: Math.floor(Math.random() * 1500) + 700, percentage: 18 }
            ],

            regionData: [
                { region: 'Pacific Ocean', dataPoints: Math.floor(Math.random() * 3000) + 1500 },
                { region: 'Atlantic Ocean', dataPoints: Math.floor(Math.random() * 2500) + 1200 },
                { region: 'Indian Ocean', dataPoints: Math.floor(Math.random() * 2000) + 1000 },
                { region: 'Arctic Ocean', dataPoints: Math.floor(Math.random() * 1000) + 500 },
                { region: 'Antarctic Ocean', dataPoints: Math.floor(Math.random() * 800) + 400 }
            ],

            timeSeriesData: generateTimeSeriesData(startDate, now),

            qualityMetrics: {
                dataAccuracy: (Math.random() * 5 + 95).toFixed(1),
                sensorUptime: (Math.random() * 2 + 98).toFixed(1),
                dataCompleteness: (Math.random() * 10 + 90).toFixed(1)
            },

            alerts: [
                {
                    id: 1,
                    type: 'temperature',
                    severity: 'high',
                    message: 'Unusual temperature spike detected in North Pacific',
                    timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
                    location: { lat: 45.0, lon: -150.0 }
                },
                {
                    id: 2,
                    type: 'salinity',
                    severity: 'medium',
                    message: 'Salinity levels above normal in Mediterranean Sea',
                    timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000),
                    location: { lat: 40.0, lon: 20.0 }
                }
            ]
        };

        res.json({
            success: true,
            analytics,
            timeRange,
            generatedAt: now
        });

    } catch (error) {
        console.error('Analytics overview error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/analytics/marine-life
// @desc    Get marine life analytics
// @access  Private
router.get('/marine-life', authMiddleware, async (req, res) => {
    try {
        const { region, species, timeRange = '30d' } = req.query;

        // Mock marine life analytics
        const marineLifeData = {
            speciesCount: Math.floor(Math.random() * 500) + 200,
            endangeredSpecies: Math.floor(Math.random() * 50) + 25,
            biodiversityIndex: (Math.random() * 2 + 7).toFixed(2),

            topSpecies: [
                { name: 'Blue Whale', count: Math.floor(Math.random() * 100) + 50, status: 'endangered' },
                { name: 'Dolphin', count: Math.floor(Math.random() * 500) + 200, status: 'stable' },
                { name: 'Tuna', count: Math.floor(Math.random() * 300) + 150, status: 'declining' },
                { name: 'Shark', count: Math.floor(Math.random() * 200) + 100, status: 'vulnerable' },
                { name: 'Sea Turtle', count: Math.floor(Math.random() * 150) + 75, status: 'endangered' }
            ],

            migrationPatterns: [
                {
                    species: 'Humpback Whale',
                    route: 'Alaska to Hawaii',
                    season: 'Winter',
                    distance: '6000 km',
                    status: 'active'
                },
                {
                    species: 'Grey Whale',
                    route: 'Arctic to Mexico',
                    season: 'Fall/Spring',
                    distance: '8000 km',
                    status: 'completed'
                }
            ],

            conservationAlerts: [
                {
                    species: 'North Atlantic Right Whale',
                    population: 340,
                    trend: 'declining',
                    urgency: 'critical'
                },
                {
                    species: 'Bluefin Tuna',
                    population: 'unknown',
                    trend: 'stable',
                    urgency: 'moderate'
                }
            ]
        };

        res.json({
            success: true,
            data: marineLifeData,
            filters: { region, species, timeRange }
        });

    } catch (error) {
        console.error('Marine life analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/analytics/environmental
// @desc    Get environmental analytics
// @access  Private
router.get('/environmental', authMiddleware, async (req, res) => {
    try {
        const environmentalData = {
            oceanHealth: {
                score: (Math.random() * 20 + 70).toFixed(1),
                trend: Math.random() > 0.5 ? 'improving' : 'declining',
                factors: [
                    { name: 'Temperature Stability', score: 85, weight: 25 },
                    { name: 'pH Balance', score: 78, weight: 20 },
                    { name: 'Oxygen Levels', score: 92, weight: 20 },
                    { name: 'Pollution Index', score: 65, weight: 15 },
                    { name: 'Biodiversity', score: 73, weight: 20 }
                ]
            },

            climateImpact: {
                seaLevelRise: '3.2 mm/year',
                temperatureAnomaly: '+0.8°C',
                acidification: '0.1 pH units',
                iceExtent: '-13% per decade'
            },

            pollutionLevels: {
                plasticDebris: 'moderate',
                chemicals: 'low',
                noise: 'high',
                oilSpills: 'low'
            }
        };

        res.json({
            success: true,
            data: environmentalData
        });

    } catch (error) {
        console.error('Environmental analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Helper function to generate time series data
function generateTimeSeriesData(startDate, endDate) {
    const data = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        data.push({
            date: new Date(currentDate),
            temperature: (Math.random() * 5 + 20).toFixed(1),
            salinity: (Math.random() * 2 + 34).toFixed(1),
            ph: (Math.random() * 0.5 + 7.8).toFixed(2),
            oxygen: (Math.random() * 2 + 6).toFixed(1)
        });

        currentDate.setHours(currentDate.getHours() + 6); // 6-hour intervals
    }

    return data;
}

module.exports = router;