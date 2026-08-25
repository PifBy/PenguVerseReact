import crypto from 'crypto';
import User from '../models/user.js';

const TON_API = 'https://testnet.toncenter.com/api/v2';
const TON_TO_DFO_RATE = 100;

const PACKAGES = [
    { id: 1, dfo: 1,   tonPrice: 0.01  },
    { id: 2, dfo: 5,   tonPrice: 0.05 },
    { id: 3, dfo: 15,  tonPrice: 0.15  },
    { id: 4, dfo: 50,  tonPrice: 0.5  },
    { id: 5, dfo: 100, tonPrice: 1  },
];

const fetchTransactions = async (limit = 30) => {
    const RECEIVER_ADDRESS = process.env.TON_RECEIVER_ADDRESS;
    const TON_API_KEY = process.env.TON_API_KEY;
    const url = `${TON_API}/getTransactions?address=${RECEIVER_ADDRESS}&limit=${limit}${TON_API_KEY ? `&api_key=${TON_API_KEY}` : ''}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data.ok) {
        console.log("TONCENTER RESPONSE:", data);
        throw new Error(data.error || data.message || 'TON API error');
    }
    return data.result;
};

export const createOrder = async (req, res) => {
    const RECEIVER_ADDRESS = process.env.TON_RECEIVER_ADDRESS;
    try {
        const { packageId } = req.body;
        const pkg = PACKAGES.find(p => p.id === packageId);
        if (!pkg) return res.status(400).json({ message: 'Invalid package' });

        const memo = crypto.randomBytes(8).toString('hex').toUpperCase();

        const user = await User.findById(req.userId);
        user.pendingTonPayment = {
            memo,
            packageId: pkg.id,
            dfoAmount: pkg.dfo,
            tonAmount: pkg.tonPrice,
            createdAt: new Date(),
            status: 'pending',
        };
        await user.save();

        res.json({
            memo,
            receiverAddress: RECEIVER_ADDRESS,
            tonAmount: pkg.tonPrice,
            dfoAmount: pkg.dfo,
        });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        const pending = user.pendingTonPayment;

        if (!pending || pending.status !== 'pending')
            return res.status(400).json({ message: 'No pending payment' });

        const age = Date.now() - new Date(pending.createdAt).getTime();
        if (age > 15 * 60 * 1000) {
            user.pendingTonPayment.status = 'expired';
            await user.save();
            return res.status(400).json({ message: 'Payment expired. Create a new order.' });
        }

        const txs = await fetchTransactions(30);
        const orderCreatedAt = new Date(pending.createdAt).getTime();

        txs.forEach((tx, i) => {
            if (tx.in_msg?.value) {
                const value = parseInt(tx.in_msg.value) / 1e9;
                const txTime = (tx.utime || 0) * 1000;
                console.log(`TX ${i}: value=${value} TON, time=${new Date(txTime).toISOString()}`);
            }
        });

        const match = txs.find(tx => {
            if (!tx.in_msg?.value) return false;
            const value = parseInt(tx.in_msg.value) / 1e9;
            const txTime = (tx.utime || 0) * 1000;
            return value >= pending.tonAmount * 0.99 && txTime >= orderCreatedAt - 60000;
        });

        if (!match)
            return res.status(202).json({ status: 'not_found', message: 'Transaction not found yet' });

        user.dfoBalance = (user.dfoBalance || 0) + pending.dfoAmount;
        user.pendingTonPayment.status = 'completed';
        user.pendingTonPayment.txHash = match.transaction_id?.hash;
        await user.save();

        res.json({ status: 'success', dfoAwarded: pending.dfoAmount, newDfoBalance: user.dfoBalance });
    } catch (e) {
        console.log('verifyPayment ERROR:', e.message);
        res.status(500).json({ message: e.message });
    }
};