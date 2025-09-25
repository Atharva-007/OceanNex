const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long'],
        maxlength: [30, 'Username cannot exceed 30 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long']
    },
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    organization: {
        type: String,
        trim: true,
        maxlength: [100, 'Organization name cannot exceed 100 characters']
    },
    role: {
        type: String,
        enum: ['user', 'researcher', 'admin', 'commercial'],
        default: 'user'
    },
    plan: {
        type: String,
        enum: ['free', 'research', 'commercial', 'enterprise'],
        default: 'free'
    },
    planExpiry: {
        type: Date,
        default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    },
    preferences: {
        dataLayers: {
            sst: { type: Boolean, default: true },
            chlorophyll: { type: Boolean, default: true },
            vessels: { type: Boolean, default: false },
            eDNA: { type: Boolean, default: false },
            currents: { type: Boolean, default: true },
            salinity: { type: Boolean, default: false }
        },
        notifications: {
            email: { type: Boolean, default: true },
            browser: { type: Boolean, default: true },
            marine_alerts: { type: Boolean, default: true },
            data_updates: { type: Boolean, default: false }
        },
        dashboard: {
            defaultView: { type: String, default: 'map' },
            autoRefresh: { type: Boolean, default: true },
            refreshInterval: { type: Number, default: 300000 }, // 5 minutes
            theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'auto' }
        }
    },
    apiKey: {
        type: String,
        unique: true,
        sparse: true
    },
    apiUsage: {
        requestsToday: { type: Number, default: 0 },
        requestsMonth: { type: Number, default: 0 },
        lastRequest: { type: Date },
        dailyLimit: { type: Number, default: 1000 },
        monthlyLimit: { type: Number, default: 10000 }
    },
    profile: {
        avatar: String,
        bio: String,
        website: String,
        location: String,
        researchInterests: [String],
        publications: [{
            title: String,
            url: String,
            date: Date
        }]
    },
    activity: {
        lastLogin: { type: Date, default: Date.now },
        loginCount: { type: Number, default: 0 },
        dataDownloads: { type: Number, default: 0 },
        analysesRun: { type: Number, default: 0 }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: String,
    passwordResetToken: String,
    passwordResetExpires: Date,
    twoFactorSecret: String,
    twoFactorEnabled: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

// Virtual for plan status
userSchema.virtual('planStatus').get(function () {
    if (this.planExpiry < new Date()) {
        return 'expired';
    }
    const daysLeft = Math.ceil((this.planExpiry - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 7) {
        return 'expiring_soon';
    }
    return 'active';
});

// Index for performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ plan: 1, planExpiry: 1 });
userSchema.index({ createdAt: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function (next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) return next();

    try {
        // Hash password with cost of 12
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Pre-save middleware to generate API key for commercial users
userSchema.pre('save', function (next) {
    if (this.isModified('plan') && ['commercial', 'enterprise'].includes(this.plan) && !this.apiKey) {
        this.apiKey = require('crypto').randomBytes(32).toString('hex');
    }
    next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Password comparison failed');
    }
};

// Instance method to generate API key
userSchema.methods.generateApiKey = function () {
    this.apiKey = require('crypto').randomBytes(32).toString('hex');
    return this.apiKey;
};

// Instance method to check API rate limits
userSchema.methods.checkRateLimit = function () {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Reset daily count if it's a new day
    if (!this.apiUsage.lastRequest || this.apiUsage.lastRequest < today) {
        this.apiUsage.requestsToday = 0;
    }

    // Reset monthly count if it's a new month
    if (!this.apiUsage.lastRequest || this.apiUsage.lastRequest < thisMonth) {
        this.apiUsage.requestsMonth = 0;
    }

    // Check limits
    if (this.apiUsage.requestsToday >= this.apiUsage.dailyLimit) {
        return { allowed: false, reason: 'Daily limit exceeded' };
    }

    if (this.apiUsage.requestsMonth >= this.apiUsage.monthlyLimit) {
        return { allowed: false, reason: 'Monthly limit exceeded' };
    }

    return { allowed: true };
};

// Instance method to increment API usage
userSchema.methods.incrementApiUsage = function () {
    this.apiUsage.requestsToday += 1;
    this.apiUsage.requestsMonth += 1;
    this.apiUsage.lastRequest = new Date();
    return this.save();
};

// Static method to find by email
userSchema.statics.findByEmail = function (email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to find active users
userSchema.statics.findActiveUsers = function () {
    return this.find({ isActive: true });
};

module.exports = mongoose.model('User', userSchema);