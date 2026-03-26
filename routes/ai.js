const express = require('express');
const { OpenAI } = require('openai');
const multer = require('multer');
const Analysis = require('../models/Analysis');

const router = express.Router();
// Use memory storage to avoid saving user photos directly to disk
const upload = multer({ storage: multer.memoryStorage() });

const authMiddleware = require('../middleware/auth');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Route 0: Get Analysis History
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ status: 'success', analyses });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history: ' + error.message });
  }
});

// Route 1: Bio Analysis (GPT-4o)
router.post('/bio', authMiddleware, async (req, res) => {
  try {
    const { originalBio } = req.body;
    if (!originalBio) return res.status(400).json({ error: 'Biyografi metni gerekli.' });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert dating profile optimizer and dating coach. Analyze the user's dating app bio. Do not use generic statements. Provide a score out of 100 on how engaging, witty, and converting it is. Then provide a tactical critique in Turkish. Finally, provide exactly 3 rewritten variations of the bio in Turkish that are tailored to increase match rates. Output strictly matching the JSON schema."
        },
        {
          role: "user",
          content: `Here is my current dating app bio:\n"${originalBio}"\n\nPlease analyze and rewrite it.`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "bio_analysis_response",
          strict: true,
          schema: {
            type: "object",
            properties: {
              "score": { "type": "number", "description": "Score 1-100" },
              "critique": { "type": "string", "description": "Tactical feedback in Turkish" },
              "alternatives": {
                "type": "array",
                "items": { "type": "string" },
                "description": "3 improved variations in Turkish"
              }
            },
            "required": ["score", "critique", "alternatives"],
            "additionalProperties": false
          }
        }
      }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    
    // Save to DB
    const analysis = new Analysis({
        userId: req.user.userId,
        type: 'bio',
        originalBio: originalBio,
        score: result.score,
        critique: result.critique,
        improvements: result.alternatives,
        rawAiResponse: result
    });
    await analysis.save();

    res.json({ status: 'success', data: result, analysisId: analysis._id });
  } catch (error) {
    console.error('Bio AI Error:', error);
    res.status(500).json({ error: 'AI analysis failed: ' + error.message });
  }
});

// Route 2: Photo Performance (GPT-4o Vision)
router.post('/photo', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Lütfen bir fotoğraf yükleyin.' });

    // Convert memory buffer to base64
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert dating profile photographer and matchmaker. Analyze the provided photo. Determine its ELO score (0-3000) based on lighting, angle, expression, and overall dating app viability. Provide specific numerical metrics (1-100) for facial expression, lighting quality, and background context. Output strictly in the provided JSON schema. All string feedback must be in Turkish."
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this dating profile photo." },
            { type: "image_url", image_url: { url: dataUrl } }
          ]
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "photo_analysis_response",
          strict: true,
          schema: {
            type: "object",
            properties: {
              "eloScore": { "type": "number", "description": "A score from 500 to 3000 representing competitiveness" },
              "metrics": {
                "type": "object",
                "properties": {
                  "expression": { "type": "number" },
                  "lighting": { "type": "number" },
                  "background": { "type": "number" }
                },
                "required": ["expression", "lighting", "background"],
                "additionalProperties": false
              },
              "critique": { "type": "string", "description": "Detailed constructive feedback in Turkish" },
              "actionableTips": {
                "type": "array",
                "items": { "type": "string" },
                "description": "Short, concrete tips to take a better photo in Turkish"
              }
            },
            "required": ["eloScore", "metrics", "critique", "actionableTips"],
            "additionalProperties": false
          }
        }
      }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    
    // Save to DB
    const analysis = new Analysis({
        userId: req.user.userId,
        type: 'photo',
        score: result.eloScore,
        critique: result.critique,
        improvements: result.actionableTips,
        rawAiResponse: result
    });
    await analysis.save();

    res.json({ status: 'success', data: result, analysisId: analysis._id });
  } catch (error) {
    console.error('Photo AI Error:', error);
    res.status(500).json({ error: 'Photo analysis failed: ' + error.message });
  }
});

module.exports = router;
