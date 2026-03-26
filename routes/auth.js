const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Register Route
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Strict Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi formatı kullanın.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Şifreniz güvenlik sebebiyle en az 8 karakterden oluşmalıdır.' });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ error: 'Bu e-posta adresi zaten kullanılıyor. Giriş yapmayı deneyin.' });
    }
    
    user = new User({ name, email, password });
    await user.save();
    
    // Create JWT Token
    const token = jwt.sign(
      { userId: user._id, isPremium: user.isPremium }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.status(201).json({ 
      token, 
      user: { name: user.name, email: user.email, isPremium: user.isPremium } 
    });
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası: ' + err.message });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Geçersiz email veya şifre.' });
    }
    
    // Verify Password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Geçersiz email veya şifre.' });
    }
    
    // Issue token
    const token = jwt.sign(
      { userId: user._id, isPremium: user.isPremium }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.json({ 
      token, 
      user: { name: user.name, email: user.email, isPremium: user.isPremium } 
    });
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası: ' + err.message });
  }
});

// Update Password Route
router.put('/password', require('../middleware/auth'), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'Yeni şifre en az 8 karakter olmalıdır.' });
    }
    
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

    const isMatch = await user.comparePassword(currentPassword);
    if(!isMatch) return res.status(400).json({ error: 'Mevcut şifre yanlış.' });

    user.password = newPassword;
    user.passwordUpdatedAt = Date.now();
    await user.save(); // Model's pre('save') hash kicks in

    res.json({ status: 'success', passwordUpdatedAt: user.passwordUpdatedAt });
  } catch(err) {
    res.status(500).json({ error: 'Sunucu hatası: ' + err.message });
  }
});

module.exports = router;
