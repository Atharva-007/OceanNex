const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // Extract token (format: "Bearer <token>")
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Invalid token format.'
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'oceannex_secret_key');

            // Handle guest tokens
            if (decoded.guest) {
                req.user = {
                    guest: true,
                    sessionId: decoded.sessionId,
                    permissions: decoded.permissions || ['read_public_data']
                };
                req.isGuest = true;
                return next();
            }

            // Find user for regular tokens
            const user = await User.findById(decoded.userId).select('-password -passwordResetToken -emailVerificationToken -twoFactorSecret');

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Access denied. User not found.'
                });
            }

            if (!user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'Access denied. Account is inactive.'
                });
            }

            // Check if plan is expired
            if (user.planExpiry && user.planExpiry < new Date()) {
                // Allow access but mark as expired
                user.planExpired = true;
            }

            req.user = user;
            req.isGuest = false;
            next();

        } catch (jwtError) {
            if (jwtError.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Access denied. Token has expired.',
                    code: 'TOKEN_EXPIRED'
                });
            }

            if (jwtError.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Access denied. Invalid token.',
                    code: 'INVALID_TOKEN'
                });
            }

            throw jwtError;
        }

    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during authentication.'
        });
    }
};

// Middleware to check for specific roles
const requireRole = (roles) => {
    return (req, res, next) => {
        if (req.isGuest) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Registration required.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.'
            });
        }

        next();
    };
};

// Middleware to check for specific plans
const requirePlan = (plans) => {
    return (req, res, next) => {
        if (req.isGuest) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Subscription required.'
            });
        }

        if (!plans.includes(req.user.plan)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Plan upgrade required.',
                requiredPlan: plans
            });
        }

        if (req.user.planExpired) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Plan has expired.',
                code: 'PLAN_EXPIRED'
            });
        }

        next();
    };
};

// Middleware to check API rate limits
const checkApiLimits = async (req, res, next) => {
    try {
        if (req.isGuest) {
            // Guest users have limited access
            return next();
        }

        const user = req.user;
        const rateLimit = user.checkRateLimit();

        if (!rateLimit.allowed) {
            return res.status(429).json({
                success: false,
                message: `API rate limit exceeded: ${rateLimit.reason}`,
                limits: {
                    daily: user.apiUsage.dailyLimit,
                    monthly: user.apiUsage.monthlyLimit,
                    used_today: user.apiUsage.requestsToday,
                    used_month: user.apiUsage.requestsMonth
                }
            });
        }

        // Increment usage
        await user.incrementApiUsage();
        next();

    } catch (error) {
        console.error('API rate limit check error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during rate limit check.'
        });
    }
};

// Middleware to check permissions for specific actions
const checkPermission = (permission) => {
    return (req, res, next) => {
        if (req.isGuest) {
            const guestPermissions = req.user.permissions || ['read_public_data'];
            if (!guestPermissions.includes(permission)) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. Registration required for this action.'
                });
            }
        } else {
            // Define permissions based on role and plan
            const userPermissions = getUserPermissions(req.user);
            if (!userPermissions.includes(permission)) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. Insufficient permissions for this action.'
                });
            }
        }

        next();
    };
};

// Helper function to get user permissions
const getUserPermissions = (user) => {
    const basePermissions = ['read_public_data', 'basic_analytics'];

    if (user.role === 'admin') {
        return [
            ...basePermissions,
            'read_all_data',
            'write_data',
            'manage_users',
            'advanced_analytics',
            'export_data',
            'api_access',
            'real_time_data'
        ];
    }

    const planPermissions = {
        free: [...basePermissions],
        research: [
            ...basePermissions,
            'read_research_data',
            'export_limited_data',
            'advanced_analytics'
        ],
        commercial: [
            ...basePermissions,
            'read_commercial_data',
            'export_data',
            'advanced_analytics',
            'api_access',
            'real_time_data'
        ],
        enterprise: [
            ...basePermissions,
            'read_all_data',
            'export_data',
            'advanced_analytics',
            'api_access',
            'real_time_data',
            'custom_integrations'
        ]
    };

    return planPermissions[user.plan] || basePermissions;
};

// Optional auth middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            req.user = null;
            req.isGuest = true;
            return next();
        }

        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

        if (!token) {
            req.user = null;
            req.isGuest = true;
            return next();
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'oceannex_secret_key');

            if (decoded.guest) {
                req.user = {
                    guest: true,
                    sessionId: decoded.sessionId,
                    permissions: decoded.permissions || ['read_public_data']
                };
                req.isGuest = true;
                return next();
            }

            const user = await User.findById(decoded.userId).select('-password -passwordResetToken -emailVerificationToken -twoFactorSecret');

            if (user && user.isActive) {
                req.user = user;
                req.isGuest = false;
            } else {
                req.user = null;
                req.isGuest = true;
            }

        } catch (jwtError) {
            req.user = null;
            req.isGuest = true;
        }

        next();

    } catch (error) {
        console.error('Optional auth error:', error);
        req.user = null;
        req.isGuest = true;
        next();
    }
};

module.exports = {
    authMiddleware,
    requireRole,
    requirePlan,
    checkApiLimits,
    checkPermission,
    optionalAuth,
    getUserPermissions
};