const express = require('express');
const router = express.Router();
const MarineData = require('../models/MarineData');
const { authMiddleware } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/marine-data
// @desc    Get marine data with filters
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
    try {
        const {
            region,
            dataType,
            startDate,
            endDate,
            limit = 100,
            page = 1
        } = req.query;

        const query = {};

        if (region) query.location = { $regex: region, $options: 'i' };
        if (dataType) query.dataType = dataType;
        if (startDate || endDate) {
            query.timestamp = {};
            if (startDate) query.timestamp.$gte = new Date(startDate);
            if (endDate) query.timestamp.$lte = new Date(endDate);
        }

        const options = {
            limit: parseInt(limit),
            skip: (parseInt(page) - 1) * parseInt(limit),
            sort: { timestamp: -1 }
        };

        const data = await MarineData.find(query, null, options);
        const total = await MarineData.countDocuments(query);

        res.json({
            success: true,
            data,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Error fetching marine data:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/marine-data/real-time
// @desc    Get real-time marine data
// @access  Private
router.get('/real-time', authMiddleware, async (req, res) => {
    try {
        const { dataType } = req.query;
        const query = {
            timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
        };

        if (dataType) query.dataType = dataType;

        const data = await MarineData.find(query)
            .sort({ timestamp: -1 })
            .limit(100);

        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Error fetching real-time data:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/marine-data/analytics
// @desc    Get marine data analytics
// @access  Private
router.get('/analytics', authMiddleware, async (req, res) => {
    try {
        const { region, timeRange = '7d' } = req.query;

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
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }

        const pipeline = [
            {
                $match: {
                    timestamp: { $gte: startDate },
                    ...(region && { location: { $regex: region, $options: 'i' } })
                }
            },
            {
                $group: {
                    _id: {
                        dataType: '$dataType',
                        date: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$timestamp'
                            }
                        }
                    },
                    avgValue: { $avg: '$value' },
                    minValue: { $min: '$value' },
                    maxValue: { $max: '$value' },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.date': 1 }
            }
        ];

        const analytics = await MarineData.aggregate(pipeline);

        res.json({
            success: true,
            analytics,
            timeRange,
            period: `${startDate.toISOString()} to ${now.toISOString()}`
        });
    } catch (error) {
        console.error('Error generating analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/marine-data
// @desc    Add new marine data
// @access  Private
router.post('/',
    authMiddleware,
    [
        body('dataType').notEmpty().withMessage('Data type is required'),
        body('value').isNumeric().withMessage('Value must be numeric'),
        body('location').notEmpty().withMessage('Location is required'),
        body('coordinates.latitude').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
        body('coordinates.longitude').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors: errors.array()
                });
            }

            const marineData = new MarineData({
                ...req.body,
                userId: req.user.id
            });

            await marineData.save();

            res.status(201).json({
                success: true,
                message: 'Marine data added successfully',
                data: marineData
            });
        } catch (error) {
            console.error('Error adding marine data:', error);
            res.status(500).json({
                success: false,
                message: 'Server error'
            });
        }
    }
);

// @route   GET /api/marine-data/species
// @desc    Get marine species data
// @access  Private
router.get('/species', authMiddleware, async (req, res) => {
    try {
        const { region, endangered } = req.query;

        const query = { dataType: 'species' };
        if (region) query.location = { $regex: region, $options: 'i' };
        if (endangered === 'true') query['metadata.endangered'] = true;

        const species = await MarineData.find(query)
            .sort({ timestamp: -1 })
            .limit(50);

        const speciesSummary = await MarineData.aggregate([
            { $match: { dataType: 'species' } },
            {
                $group: {
                    _id: '$metadata.species',
                    count: { $sum: 1 },
                    lastSeen: { $max: '$timestamp' },
                    avgPopulation: { $avg: '$value' },
                    endangered: { $first: '$metadata.endangered' }
                }
            },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: species,
            summary: speciesSummary
        });
    } catch (error) {
        console.error('Error fetching species data:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;