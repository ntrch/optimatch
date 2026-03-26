const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['bio', 'photo'], required: true },
  photoUrl: { type: String }, // For photo analysis
  originalBio: { type: String }, // For bio analysis
  score: { type: Number, required: true }, // The AI generated score or ELO rating
  critique: { type: String }, // Detailed AI critique
  improvements: [{ type: String }], // AI suggested revisions
  rawAiResponse: { type: Object }, // To store full JSON if needed
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analysis', analysisSchema);
