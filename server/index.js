import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import authRoute from './routes/auth.js';
import scoreRoute from './routes/updateScore.js';
import questsRoute from './routes/quests.js';
import shopRoute from './routes/shop.js';
import penguinRoute from './routes/penguin.js';
import marketplace from "./routes/marketplace.js";
import tonpayment from "./routes/tonpayment.js";

const app = express();

// CONSTANTS
const PORT = process.env.PORT || 3002;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

// Middleware
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoute)
app.use('/api/game', scoreRoute)
app.use('/api/quests', questsRoute)
app.use('/api/shop', shopRoute)
app.use('/api/penguin', penguinRoute)

app.use('/api/marketplace', marketplace)

app.use('/api/ton', tonpayment)
app.use((req, res) => {
    res.status(404).json({
        message: "Endpoint not found"
    });
});

async function startServer() {
    try {
        await mongoose.connect(`mongodb://${DB_USER}:${DB_PASSWORD}@ac-o5kvo3j-shard-00-00.eb1pihu.mongodb.net:27017,ac-o5kvo3j-shard-00-01.eb1pihu.mongodb.net:27017,ac-o5kvo3j-shard-00-02.eb1pihu.mongodb.net:27017/${DB_NAME}?ssl=true&replicaSet=atlas-gzyxxu-shard-0&authSource=admin`);

        app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
    } catch (e) {
        console.log(e);
    }
}

startServer();