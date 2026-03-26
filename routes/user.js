const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if(!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
        res.json({ status: 'success', user });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/upgrade', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if(!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

        user.isPremium = true;
        await user.save();

        const token = jwt.sign(
            { userId: user._id, isPremium: user.isPremium }, 
            process.env.JWT_SECRET, 
            { expiresIn: '7d' }
        );

        res.json({ status: 'success', token, isPremium: true });
    } catch(err) {
        res.status(500).json({ error: 'Yükseltme başarısız: ' + err.message });
    }
});

router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if(!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

        const { name, age, gender } = req.body;
        if(name) user.name = name;
        if(age) user.age = age;
        if(gender) user.gender = gender;
        
        await user.save();
        res.json({ status: 'success', user: { name: user.name, age: user.age, gender: user.gender } });
    } catch(err) {
        res.status(500).json({ error: 'Profil güncellenemedi: ' + err.message });
    }
});

module.exports = router;
