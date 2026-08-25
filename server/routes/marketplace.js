import { Router } from 'express'
import { checkAuth } from "../utils/checkAuth.js";
import {buyPenguin, cancelListing, createListing, getListings, getSalesHistory} from '../controllers/marketplace.js'

const router = new Router()

// СreateListing http://localhost:3002/api/marketplace/
router.post('/', checkAuth, createListing)

// Get all listings http://localhost:3002/api/marketplace/
router.get('/', checkAuth, getListings)

// Buy penguin http://localhost:3002/api/marketplace/buy/:listingId
router.post('/buy/:listingId', checkAuth, buyPenguin)

// Delete penguin http://localhost:3002/api/marketplace/cancel/:listingId
router.delete('/cancel/:listingId', checkAuth, cancelListing)

// Get history sales http://localhost:3002/api/marketplace/history
router.get('/history', checkAuth, getSalesHistory);

export default router