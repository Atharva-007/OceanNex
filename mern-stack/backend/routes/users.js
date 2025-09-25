const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
    body('firstName').optional().trim().isLength({ min: 1, max: 50 }).withMessage('First name must be 1-50 characters'),
    body('lastName').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Last name must be 1-50 characters'),
    body('organization').optional().trim().isLength({ max: 100 }).withMessage('Organization name must be less than 100 characters'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: errors.array()
            });
        }

        const { firstName, lastName, organization } = req.body;
        const updateFields = {};

        if (firstName !== undefined) updateFields.firstName = firstName;
        if (lastName !== undefined) updateFields.lastName = lastName;
        if (organization !== undefined) updateFields.organization = organization;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateFields },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users/dashboard-stats
// @desc    Get user dashboard statistics
// @access  Private
router.get('/dashboard-stats', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        // Mock statistics for now - in real implementation, 
        // these would come from various data sources
        const stats = {
            dataQueriesThisMonth: Math.floor(Math.random() * 1000) + 500,
            favoriteDataSources: ['NOAA', 'Copernicus Marine', 'IOOS'],
            recentActivity: [
                {
                    action: 'Downloaded temperature data',
                    timestamp: new Date(Date.now() - 2 * 60 * 1000),
                    region: 'Pacific Northwest'
                },
                {
                    action: 'Created custom dashboard',
                    timestamp: new Date(Date.now() - 15 * 60 * 1000),
                    region: 'Atlantic Ocean'
                },
                {
                    action: 'Set up data alert',
                    timestamp: new Date(Date.now() - 60 * 60 * 1000),
                    region: 'Gulf of Mexico'
                }
            ],
            planUsage: {
                dataQueries: {
                    used: Math.floor(Math.random() * 800) + 200,
                    limit: req.user.plan === 'research' ? 1000 : req.user.plan === 'commercial' ? 5000 : 10000
                },
                apiCalls: {
                    used: Math.floor(Math.random() * 2000) + 500,
                    limit: req.user.plan === 'research' ? 10000 : req.user.plan === 'commercial' ? 50000 : 100000
                }
            }
        };

        res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users/plan-info
// @desc    Get user plan information and limits
// @access  Private
router.get('/plan-info', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('plan firstName lastName organization');

        const planFeatures = {
            research: {
                name: 'Research Plan',
                dataQueries: 1000,
                apiCalls: 10000,
                realTimeData: true,
                historicalData: '1 year',
                support: 'Email',
                customDashboards: 3,
                dataExport: true,
                features: [
                    'Access to all oceanographic data',
                    'Real-time monitoring',
                    'Basic analytics',
                    'Email support',
                    'Data export capabilities'
                ]
            },
            commercial: {
                name: 'Commercial Plan',
                dataQueries: 5000,
                apiCalls: 50000,
                realTimeData: true,
                historicalData: '5 years',
                support: 'Priority Email + Phone',
                customDashboards: 10,
                dataExport: true,
                features: [
                    'All Research features',
                    'Extended historical data',
                    'Advanced analytics',
                    'Priority support',
                    'Custom integrations',
                    'White-label options'
                ]
            },
            enterprise: {
                name: 'Enterprise Plan',
                dataQueries: 'Unlimited',
                apiCalls: 'Unlimited',
                realTimeData: true,
                historicalData: 'Full archive',
                support: 'Dedicated account manager',
                customDashboards: 'Unlimited',
                dataExport: true,
                features: [
                    'All Commercial features',
                    'Unlimited usage',
                    'Custom data sources',
                    'Dedicated support',
                    'SLA guarantees',
                    'On-premise deployment options'
                ]
            }
        };

        const currentPlan = planFeatures[user.plan] || planFeatures.research;

        res.json({
            success: true,
            user: {
                name: `${user.firstName} ${user.lastName}`,
                organization: user.organization,
                currentPlan: user.plan
            },
            planDetails: currentPlan,
            availablePlans: planFeatures
        });
    } catch (error) {
        console.error('Get plan info error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;