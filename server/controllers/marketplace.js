import Marketplace from "../models/marketplace.js";
import User from "../models/user.js";
import Penguin from "../models/penguin.js";

// createListing

export const createListing = async (req, res) => {
    try {
        const { penguinId, priceFuin, priceDFO } = req.body
        const userId = req.userId

        const penguin = await Penguin.findById(penguinId)
        if (!penguin)
            return res.status(404).json({ message: 'Penguin not found' })
        if (penguin.ownerId.toString() !== userId)
            return res.status(403).json({ message: 'Not your penguin' })
        if (penguin.status !== 'Idle')
            return res.status(400).json({ message: `Penguin is busy: ${penguin.status}` })

        const user = await User.findById(userId)

        if (user?.activePenguin?.toString() === penguinId) {
            user.activePenguin = null;
            await user.save();
        }

        const listing = await Marketplace.create({
            penguinId,
            sellerId: userId,
            sellerName: user.username,
            penguinName: penguin.name,
            priceFuin: priceFuin || 0,
            priceDFO: priceDFO || 0,
            rarity: penguin.rarity,
            critChance: penguin.critChance,
            critMultiplier: penguin.critMultiplier,
            dfoRate: penguin.dfoRate,
            yieldPerTap: penguin.yieldPerTap,
            passiveYieldPerHour: penguin.passiveYieldPerHour,
        })

        penguin.status = 'OnSale'

        await Promise.all([user.save(), penguin.save()]);

        res.json({ message: 'Listed successfully', listing })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// getListings

export const getListings = async (req, res) => {
    try {
        const { rarity, minPrice, maxPrice, sort = 'newest' } = req.query

        const filter = { status: 'active' }
        if (rarity) filter.rarity = rarity
        if (minPrice || maxPrice) {
            filter.priceFuin = {}
            if (minPrice) filter.priceFuin.$gte = Number(minPrice)
            if (maxPrice) filter.priceFuin.$lte = Number(maxPrice)
        }

        const sortOption = sort === 'cheapest'  ? { priceFuin: 1 }
            : sort === 'expensive' ? { priceFuin: -1 }
            : { createdAt: -1 }

        const listing = await Marketplace.find(filter).sort(sortOption).populate('penguinId');
        res.json(listing)

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// buyPenguin

export const buyPenguin = async (req, res) => {
    try {
        const buyerId = req.userId
        const listing = await Marketplace.findById(req.params.listingId)

        if (!listing || listing.status !== 'active')
            return res.status(404).json({ message: 'Listing not found or already sold' })
        if (listing.sellerId.toString() === buyerId)
            return res.status(400).json({ message: "Can't buy your own penguin" })

        const [buyer, seller, penguin] = await Promise.all([
            User.findById(buyerId),
            User.findById(listing.sellerId),
            Penguin.findById(listing.penguinId)
        ])

        if (!buyer) return res.status(404).json({ message: 'Buyer not found' })
        if (!seller) return res.status(404).json({ message: 'Seller not found' })
        if (!penguin) return res.status(404).json({ message: 'Penguin not found' })

        if (listing.priceFuin > 0) {
            if (buyer.fuinBalance < listing.priceFuin)
                return res.status(400).json({ message: 'Not enough FUIN' })
            buyer.fuinBalance -= listing.priceFuin
            seller.fuinBalance += listing.priceFuin

            buyer.totalSpent = (buyer.totalSpent || 0) + listing.priceFuin
            seller.totalEarned  = (seller.totalEarned  || 0) + listing.priceFuin
        }

        if (listing.priceDFO > 0) {
            if (buyer.dfoBalance < listing.priceDFO)
                return res.status(400).json({ message: 'Not enough DFO' })
            buyer.dfoBalance -= listing.priceDFO
            seller.dfoBalance += listing.priceDFO

            buyer.totalSpentDFO   = (buyer.totalSpentDFO   || 0) + listing.priceDFO
            seller.totalEarnedDFO = (seller.totalEarnedDFO || 0) + listing.priceDFO
        }

        penguin.ownerId = buyerId
        penguin.status = 'Idle'

        if (!penguin.previousOwners.includes(listing.sellerId)) {
            penguin.previousOwners.push(listing.sellerId);
        }

        seller.inventory = seller.inventory.filter(
            id => id.toString() !== listing.penguinId.toString()
        )

        if (seller?.activePenguin?.toString() === listing?.penguinId?.toString()) {
            seller.activePenguin = null
            seller.avatarType = 'emoji'
        }

        buyer.inventory.push(listing.penguinId)

        listing.status = 'sold'
        listing.buyerId = buyerId
        listing.buyerName = buyer.username
        listing.soldAt = new Date()

        await Promise.all([penguin.save(), buyer.save(), seller.save(), listing.save()])

        res.json({ message: 'Purchase successful', penguin })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// cancelListing

export const cancelListing = async (req, res) => {
    try {
        const userId = req.userId
        const listing = await Marketplace.findById(req.params.listingId)

        if (!listing)
            return res.status(404).json({ message: 'Listing not found' })
        if (listing.sellerId.toString() !== userId)
            return res.status(403).json({ message: 'Not your listing' })
        if (listing.status !== 'active')
            return res.status(400).json({ message: 'Listing is not active' })

        listing.status = 'canceled'
        await listing.save()

        const penguin = await Penguin.findById(listing.penguinId)
        if (penguin) {
            penguin.status = 'Idle'
            await penguin.save()
        }

        res.json({ message: 'Listing canceled' })
    } catch (e) {
        res.status(500).json({ message: e.message })
    }
}

export const getSalesHistory = async (req, res) => {
    try {
        const { mySales } = req.query
        const filter = { status: 'sold' }

        if (mySales === 'true') {
            filter.$or = [
                { sellerId: req.userId },
                { buyerId: req.userId }
            ];
        }

        const history = await Marketplace.find(filter)
            .sort({ soldAt: -1})
            .limit(50)

        res.json(history);
    } catch (e) {
        res.status(500).json({ message: e.message })
    }
}