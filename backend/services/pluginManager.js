const Plugin = require('../models/Plugin');
const logger = require('../utils/logger');

class PluginManager {
    
        async getUIHooks(tenantId, location) {
        try {
            
            
            const plugins = await Plugin.find({ 
                status: 'Published',
                'uiHooks.location': location
            });

            return plugins.map(p => {
                const hook = p.uiHooks.find(h => h.location === location);
                return {
                    pluginId: p._id,
                    name: p.name,
                    componentUrl: hook.componentUrl
                };
            });
        } catch (error) {
            logger.error('Error fetching Plugin UI Hooks', error);
            return [];
        }
    }

        async registerPlugin(developerId, pluginData) {
        const existing = await Plugin.findOne({ slug: pluginData.slug });
        if (existing) throw new Error('Plugin slug already exists');

        const plugin = new Plugin({
            ...pluginData,
            status: 'Pending Review',
            developer: {
                ...pluginData.developer,
                id: developerId
            }
        });

        await plugin.save();
        return plugin;
    }

        async updatePluginStatus(pluginId, status) {
        const validStatuses = ['Pending Review', 'Published', 'Deprecated'];
        if (!validStatuses.includes(status)) throw new Error('Invalid status');

        const plugin = await Plugin.findByIdAndUpdate(
            pluginId,
            { status },
            { new: true }
        );
        
        if (!plugin) throw new Error('Plugin not found');
        return plugin;
    }

        async getMarketplacePlugins(filters = {}) {
        const query = { status: 'Published', ...filters };
        return await Plugin.find(query).sort({ isFeatured: -1, createdAt: -1 });
    }

        async addReview(userId, tenantId, pluginId, reviewData) {
        const MarketplaceReview = require('../models/MarketplaceReview');
        const review = new MarketplaceReview({
            pluginId,
            userId,
            tenantId,
            rating: reviewData.rating,
            title: reviewData.title,
            comment: reviewData.comment
        });

        await review.save();
        return review;
    }

        async getPluginReviews(pluginId) {
        const MarketplaceReview = require('../models/MarketplaceReview');
        return await MarketplaceReview.find({ pluginId, status: 'Published' })
            .populate('userId', 'name avatar')
            .sort({ createdAt: -1 });
    }
}

module.exports = new PluginManager();
