const mongoose = require('mongoose');

const marineDataSchema = new mongoose.Schema({
    dataType: {
        type: String,
        required: true,
        enum: [
            'sst', // Sea Surface Temperature
            'chlorophyll',
            'salinity',
            'ph',
            'oxygen',
            'currents',
            'waves',
            'bathymetry',
            'marine_life',
            'vessel_tracking',
            'edna',
            'weather',
            'satellite_imagery'
        ]
    },
    source: {
        name: { type: String, required: true },
        provider: { type: String, required: true },
        api_endpoint: String,
        license: String,
        citation: String,
        quality_score: { type: Number, min: 0, max: 100, default: 85 }
    },
    location: {
        type: {
            type: String,
            enum: ['Point', 'Polygon', 'LineString', 'MultiPoint'],
            required: true
        },
        coordinates: {
            type: [Number], // [longitude, latitude] for Point
            required: true
        },
        depth: { type: Number }, // depth in meters (negative for below sea level)
        region: String,
        marine_zone: {
            type: String,
            enum: ['coastal', 'offshore', 'deep_sea', 'continental_shelf', 'abyssal', 'pelagic', 'benthic']
        }
    },
    temporalInfo: {
        timestamp: { type: Date, required: true, index: true },
        forecast_time: Date, // for forecast data
        temporal_resolution: String, // 'hourly', 'daily', 'weekly', 'monthly'
        is_forecast: { type: Boolean, default: false },
        forecast_horizon: Number // hours into the future
    },
    measurements: {
        value: mongoose.Schema.Types.Mixed, // Can be number, array, or object
        unit: { type: String, required: true },
        accuracy: Number,
        precision: Number,
        calibration_date: Date,
        instrument_id: String,
        measurement_method: String
    },
    processing: {
        raw_data: mongoose.Schema.Types.Mixed,
        processing_level: {
            type: String,
            enum: ['L0', 'L1', 'L2', 'L3', 'L4'], // Standard oceanographic processing levels
            default: 'L2'
        },
        algorithms_used: [String],
        quality_flags: [{
            flag: String,
            description: String,
            severity: { type: String, enum: ['info', 'warning', 'error'] }
        }],
        processed_at: { type: Date, default: Date.now },
        processor_version: String
    },
    metadata: {
        collection_id: String,
        dataset_id: String,
        mission_id: String,
        platform: String, // satellite, buoy, ship, drone, etc.
        sensor: String,
        spatial_resolution: Number, // in meters
        coverage_area: Number, // in square kilometers
        data_size: Number, // in bytes
        format: String,
        compression: String
    },
    validation: {
        is_validated: { type: Boolean, default: false },
        validation_score: { type: Number, min: 0, max: 100 },
        validation_method: String,
        validated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        validation_date: Date,
        validation_notes: String
    },
    access: {
        is_public: { type: Boolean, default: true },
        access_level: {
            type: String,
            enum: ['public', 'registered', 'research', 'commercial', 'restricted'],
            default: 'public'
        },
        embargo_until: Date,
        download_count: { type: Number, default: 0 },
        view_count: { type: Number, default: 0 },
        last_accessed: Date
    },
    relations: {
        parent_dataset: { type: mongoose.Schema.Types.ObjectId, ref: 'MarineData' },
        derived_products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MarineData' }],
        related_observations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MarineData' }],
        cross_references: [{
            type: String,
            identifier: String,
            url: String
        }]
    },
    tags: [String],
    notes: String,
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Compound indexes for efficient querying
marineDataSchema.index({ dataType: 1, 'temporalInfo.timestamp': -1 });
marineDataSchema.index({ 'location.coordinates': '2dsphere' });
marineDataSchema.index({ 'temporalInfo.timestamp': -1, 'location.region': 1 });
marineDataSchema.index({ dataType: 1, 'access.access_level': 1 });
marineDataSchema.index({ 'source.provider': 1, 'temporalInfo.timestamp': -1 });
marineDataSchema.index({ tags: 1 });

// Virtual for age of data
marineDataSchema.virtual('dataAge').get(function () {
    return Date.now() - this.temporalInfo.timestamp.getTime();
});

// Virtual for data freshness score
marineDataSchema.virtual('freshnessScore').get(function () {
    const ageInHours = this.dataAge / (1000 * 60 * 60);
    if (ageInHours < 1) return 100;
    if (ageInHours < 24) return Math.max(90 - (ageInHours * 2), 50);
    if (ageInHours < 168) return Math.max(50 - ((ageInHours - 24) * 0.3), 20);
    return 20;
});

// Virtual for coordinate string
marineDataSchema.virtual('coordinateString').get(function () {
    if (this.location.type === 'Point') {
        return `${this.location.coordinates[1].toFixed(4)}, ${this.location.coordinates[0].toFixed(4)}`;
    }
    return 'Complex geometry';
});

// Static method to find recent data
marineDataSchema.statics.findRecent = function (dataType, hours = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.find({
        dataType,
        'temporalInfo.timestamp': { $gte: since },
        'access.is_public': true
    }).sort({ 'temporalInfo.timestamp': -1 });
};

// Static method to find data by location
marineDataSchema.statics.findByLocation = function (longitude, latitude, radiusKm = 10) {
    return this.find({
        'location.coordinates': {
            $near: {
                $geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude]
                },
                $maxDistance: radiusKm * 1000 // Convert km to meters
            }
        },
        'access.is_public': true
    });
};

// Static method to get data statistics
marineDataSchema.statics.getStatistics = function () {
    return this.aggregate([
        {
            $group: {
                _id: '$dataType',
                count: { $sum: 1 },
                latest: { $max: '$temporalInfo.timestamp' },
                oldest: { $min: '$temporalInfo.timestamp' },
                avgQuality: { $avg: '$source.quality_score' },
                providers: { $addToSet: '$source.provider' }
            }
        },
        {
            $project: {
                dataType: '$_id',
                count: 1,
                latest: 1,
                oldest: 1,
                avgQuality: { $round: ['$avgQuality', 2] },
                providerCount: { $size: '$providers' },
                _id: 0
            }
        },
        { $sort: { count: -1 } }
    ]);
};

// Instance method to increment view count
marineDataSchema.methods.incrementViewCount = function () {
    this.access.view_count += 1;
    this.access.last_accessed = new Date();
    return this.save();
};

// Instance method to check access permission
marineDataSchema.methods.checkAccess = function (user) {
    if (this.access.is_public && this.access.access_level === 'public') {
        return true;
    }

    if (!user) return false;

    switch (this.access.access_level) {
        case 'registered':
            return true;
        case 'research':
            return ['researcher', 'admin'].includes(user.role) || user.plan === 'research';
        case 'commercial':
            return ['commercial', 'admin'].includes(user.role) || ['commercial', 'enterprise'].includes(user.plan);
        case 'restricted':
            return user.role === 'admin' || this.created_by.equals(user._id);
        default:
            return false;
    }
};

// Pre-save middleware
marineDataSchema.pre('save', function (next) {
    // Auto-generate tags based on data type and location
    if (this.isNew) {
        this.tags = this.tags || [];
        if (!this.tags.includes(this.dataType)) {
            this.tags.push(this.dataType);
        }
        if (this.location.region && !this.tags.includes(this.location.region)) {
            this.tags.push(this.location.region);
        }
        if (this.source.provider && !this.tags.includes(this.source.provider)) {
            this.tags.push(this.source.provider);
        }
    }
    next();
});

module.exports = mongoose.model('MarineData', marineDataSchema);