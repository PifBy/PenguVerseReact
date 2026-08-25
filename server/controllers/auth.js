import User from '../models/user.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {applyPassiveIncome} from "../utils/economy.js";

// Register user
export const register = async (req, res)=> {
    try {
        const { username, email, password } = req.body;

        const isUsedName = await User.findOne({ username })
        const isUsedEmail = await User.findOne({ email })

        if (isUsedEmail && isUsedName) {
            return res.json({
                message: 'This User is already exists!'
            })
        } else if (isUsedName) {
            return res.json({
                message: 'This username is already used!'
            })
        } else if (isUsedEmail) {
            return res.json({
                message: 'This email is already exists!'
            })
        }

        const salt = await bcrypt.genSalt(10)
        const hash = await bcrypt.hash(password, salt)

        const newUser = new User({
            username,
            email,
            password: hash
        })

        const token = jwt.sign(
            {
                id: newUser._id,
            },
            process.env.JWT_SECRET,
            {expiresIn: '30d'}
        )

        await newUser.save()

        res.json({
            newUser,
            token,
            message: 'Successfully registered!'
        })
    } catch (error) {
        return res.json({
            message: "Error creating user! Try again later!"
        })
    }
}

// Login user
export const login = async function (req, res) {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username })
        if (!user) {
            return res.json({
                message: 'User not found!'
            })
        }

        const isPassCorrect = await bcrypt.compare(password, user.password)

        if (!isPassCorrect) {
            return res.json({
                message: 'Wrong password!'
            })
        }

        const token = jwt.sign(
            {
            id: user._id,
            },
            process.env.JWT_SECRET,
            {expiresIn: '30d'}
        )

        res.json({
            token,
            user,
            message: 'Successfully logged in!'
        })


    } catch (error) {
        return res.json({
            message: "Error auth user! Try again later!"
        })
    }
}

// Get Me
export const getMe = async function (req, res) {
    try {
        let user = await User.findById(req.userId).populate('activePenguin');

        if (!user) {
            return res.json({
                message: 'User not found!'
            })
        }

        if (user.activePenguin && user.activePenguin.status !== 'Idle') {
            user.activePenguin = null;
            await User.findByIdAndUpdate(req.userId, { $set: { activePenguin: null } });
        }

        const result = await applyPassiveIncome(user);
        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            { $set: {
                    fuinBalance: result.user.fuinBalance,
                    lastActionAt: result.user.lastActionAt,
                    activePenguin: result.user.activePenguin,
            } },
            { returnDocument: 'after' }
        ).populate('activePenguin').populate('inventory');

        const token = jwt.sign(
            {
                id: user._id,
            },
            process.env.JWT_SECRET,
            {expiresIn: '30d'}
        )

        res.json({
            user: {
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                avatar: updatedUser.avatar,
                avatarType: updatedUser.avatarType,
                fuinBalance: updatedUser.fuinBalance,
                completedQuests: updatedUser.completedQuests,
                lastDailyClaim: updatedUser.lastDailyClaim,
                inventory: updatedUser.inventory,
                activePenguin: updatedUser.activePenguin,
                lastActionAt: updatedUser.lastActionAt,
                dfoBalance: updatedUser.dfoBalance,
                totalSpent: updatedUser.totalSpent,
                totalEarned: updatedUser.totalEarned,
                createdAt: updatedUser.createdAt
            },
            token,
            offlineReport: result?.report || null
        });
    } catch (error) {
        return res.json({
            message: "Error getting user! Try again later!"
        })
    }
}

export const updateUser = async function (req, res) {
    try {
        const { username, email, password, currentPassword } = req.body;
        const user = await User.findById(req.userId)

        if (!user) {
            return res.json({message: 'User not found!'})
        }

        if (username) {
            const isUsedName = await User.findOne({username})
            if (isUsedName) {
                return res.status(400).json({message: 'This username is already taken!'})
            }
            user.username = username;
        }

        if (email) {
            const isUsedEmail = await User.findOne({email})
            if (isUsedEmail) {
                return res.status(400).json({message: 'This email is already taken!'})
            }
            user.email = email;
        }

        if (password && currentPassword) {
            const isCurrentPass = await bcrypt.compare(currentPassword, user.password)

            if (!isCurrentPass) {
                return res.status(400).json({message: 'Incorrect password!'})
            }

            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save()

        res.json({
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                createdAt: user.createdAt
            },
            message: 'Successfully updated user!'
        })
    } catch (error) {
        return res.json({message: 'Error updating profile!'})
    }
}

export const updateAvatar = async function (req, res) {
    try {
        const { avatar, type } = req.body;

        if (type === 'penguin') {
            const user = await User.findById(req.userId)
            const owns = user.inventory.some(id => id.toString() === avatar)
            if (!owns)
                return res.status(403).json({ message: 'Not your penguin' })
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            {
                $set: {
                    avatar: avatar,
                    avatarType: type
                }
            },
            { new: true}
        ).populate('inventory')

        res.json({ user: updatedUser })
    } catch (error) {
        res.json({ message: e.message })
    }
}

export const checkAvailability = async function (req, res) {
    try {
        const { username, email } = req.query;

        if (username) {
            const user = await User.findOne({ username });
            return res.status(200).json({ available: !user });
        }
        if (email) {
            const user = await User.findOne({ email });
            return res.status(200).json({ available: !user });
        }

        res.json({ message: "No field provided" });
    } catch (error) {
        return res.json({ message: "Server error!" })
    }
}