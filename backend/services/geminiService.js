const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const path = require('path');
const axios = require('axios');

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

// OpenAI Vision API as backup (more reliable)
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || null;

class GeminiService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY not set - AI analysis will fail');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }

  // Convert file to base64
  fileToGenerativePart(path, mimeType) {
    const fileBuffer = fs.readFileSync(path);
    return {
      inlineData: {
        data: fileBuffer.toString('base64'),
        mimeType
      }
    };
  }

  // Generate analysis prompt
  generatePrompt(playerInfo) {
    return `You are an expert sports scout and performance analyst. Analyze the provided 5 video frames from a ${playerInfo.sport} player performance.

Player: ${playerInfo.name}
Sport: ${playerInfo.sport}
Position/Role: ${playerInfo.position}

These frames are extracted at regular intervals from a performance video. Analyze the player's technique, movement, positioning, and overall athletic ability visible across these frames.

Provide a comprehensive scouting report. You must respond in valid JSON format ONLY with this exact structure:

{
  "overallRating": 7.5,
  "technicalScore": 80,
  "physicalScore": 75,
  "tacticalScore": 78,
  "mentalScore": 72,
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "metrics": {
    "speed": 7.5,
    "agility": 8.0,
    "technique": 8.0,
    "consistency": 7.5,
    "positioning": 7.8,
    "stamina": 7.2,
    "strength": 7.0,
    "gameAwareness": 7.5
  },
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "scoutNotes": "Brief summary of overall impression and potential"
}

Rating scale:
- overallRating: 0-10 (overall talent rating)
- technicalScore/physicalScore/tacticalScore/mentalScore: 0-100
- metrics: 0-10 for each specific metric

Provide 3-5 specific, actionable strengths and weaknesses. Recommendations should be specific training areas. Be honest and professional in your assessment.`;
  }

  // Extract frames from video at regular intervals (no ffprobe needed)
  async extractFrames(videoPath, numFrames = 5) {
    const framesDir = path.join(path.dirname(videoPath), 'frames_' + Date.now());
    fs.mkdirSync(framesDir, { recursive: true });
    
    const framePaths = [];
    const timestamps = [];
    
    // Generate timestamps: 10%, 30%, 50%, 70%, 90% of assumed 30s video
    const videoDuration = 30;
    for (let i = 1; i <= numFrames; i++) {
      const pct = i / (numFrames + 1);
      timestamps.push(pct * videoDuration);
    }
    
    // Extract frames sequentially (more reliable)
    for (let i = 0; i < timestamps.length; i++) {
      const timestamp = timestamps[i];
      const outputPath = path.join(framesDir, `frame_${i + 1}.png`);
      
      try {
        await new Promise((resolve, reject) => {
          ffmpeg(videoPath)
            .seekInput(timestamp)
            .frames(1)
            .size('640x360')
            .output(outputPath)
            .on('end', resolve)
            .on('error', reject)
            .run();
        });
        
        if (fs.existsSync(outputPath)) {
          framePaths.push(outputPath);
        }
      } catch (err) {
        console.error(`Failed to extract frame at ${timestamp}s:`, err.message);
      }
    }
    
    console.log(`Extracted ${framePaths.length} frames from video`);
    return { framePaths, framesDir };
  }

  // Clean up extracted frames
  cleanupFrames(framesDir, framePaths) {
    try {
      framePaths.forEach(framePath => {
        if (fs.existsSync(framePath)) {
          fs.unlinkSync(framePath);
        }
      });
      if (fs.existsSync(framesDir)) {
        fs.rmdirSync(framesDir);
      }
    } catch (err) {
      console.error('Cleanup error:', err);
    }
  }

  async analyzeVideo(videoPath, playerInfo) {
    let framePaths = null;
    let framesDir = null;
    
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY not configured');
      }

      console.log('Extracting frames from video...');
      const result = await this.extractFrames(videoPath, 5);
      framePaths = result.framePaths;
      framesDir = result.framesDir;
      
      console.log(`Sending ${framePaths.length} frames to Gemini for analysis...`);
      
      const prompt = this.generatePrompt(playerInfo);
      
      // Create image parts from frames
      const imageParts = framePaths.map(framePath => 
        this.fileToGenerativePart(framePath, 'image/png')
      );
      
      // Send prompt + all frames to Gemini
      const geminiResult = await this.model.generateContent([prompt, ...imageParts]);
      const response = geminiResult.response;
      const text = response.text();

      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in AI response');
      }

      const analysis = JSON.parse(jsonMatch[0]);
      
      // Clean up frames after analysis
      this.cleanupFrames(framesDir, framePaths);
      
      return {
        success: true,
        data: analysis,
        raw: text
      };
    } catch (error) {
      console.error('Gemini analysis error:', error);
      
      // If Gemini quota exceeded, try Hugging Face for real image analysis
      if (error.message && error.message.includes('429')) {
        console.log('Gemini quota exceeded - trying OpenAI Vision for frame analysis...');
        try {
          // Extract frames if not already done
          if (!framePaths) {
            const result = await this.extractFrames(videoPath, 5);
            framePaths = result.framePaths;
            framesDir = result.framesDir;
          }
          
          // Try to get actual analysis from frames using OpenAI Vision
          const frameAnalysis = await this.analyzeFramesWithOpenAI(framePaths, playerInfo);
          
          if (frameAnalysis) {
            this.cleanupFrames(framesDir, framePaths);
            return {
              success: true,
              data: frameAnalysis,
              raw: JSON.stringify(frameAnalysis),
              source: 'openai'
            };
          }
        } catch (openaiError) {
          console.error('OpenAI also failed:', openaiError.message);
        }
      }
      
      // Clean up frames if they exist
      if (framePaths && framesDir) {
        this.cleanupFrames(framesDir, framePaths);
      }
      
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  // Analyze frames using OpenAI Vision API
  async analyzeFramesWithOpenAI(framePaths, playerInfo) {
    if (!OPENAI_API_KEY) {
      console.log('OpenAI API key not configured');
      return null;
    }
    
    try {
      // Convert first frame to base64
      const imageBuffer = fs.readFileSync(framePaths[0]);
      const base64Image = imageBuffer.toString('base64');
      
      const prompt = `Analyze this sports video frame for a ${playerInfo.sport} player named ${playerInfo.name} playing as ${playerInfo.position}. 
      
      Provide a JSON analysis with this exact structure:
      {
        "overallRating": 7.5,
        "technicalScore": 80,
        "physicalScore": 75,
        "tacticalScore": 78,
        "mentalScore": 72,
        "strengths": ["strength 1", "strength 2", "strength 3"],
        "weaknesses": ["weakness 1", "weakness 2"],
        "metrics": {
          "speed": 7.5, "agility": 8.0, "technique": 8.0, "consistency": 7.5,
          "positioning": 7.8, "stamina": 7.2, "strength": 7.0, "gameAwareness": 7.5
        },
        "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
        "scoutNotes": "Brief summary of overall impression"
      }`;
      
      const response = await axios.post(OPENAI_API_URL, {
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });
      
      if (response.data && response.data.choices && response.data.choices[0]) {
        const content = response.data.choices[0].message.content;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          const analysis = JSON.parse(jsonMatch[0]);
          console.log('OpenAI Vision analysis successful');
          return analysis;
        }
      }
      
      return null;
    } catch (err) {
      console.error('OpenAI Vision error:', err.message);
      return null;
    }
  }

  // Generate analysis from actual frame captions
  generateAnalysisFromCaptions(captions, playerInfo) {
    const { name, sport, position } = playerInfo;
    const combinedCaption = captions.join(' ').toLowerCase();
    
    // Analyze caption content for clues about athletic ability
    const hasAthleticTerms = /running|jumping|moving|playing|action|game|sport/.test(combinedCaption);
    const hasBall = /ball|basketball|football|soccer|cricket/.test(combinedCaption);
    const hasPeople = /person|people|player|man|woman|athlete/.test(combinedCaption);
    const hasField = /field|court|pitch|ground|stadium/.test(combinedCaption);
    
    // Base ratings on what we can see in captions
    const baseRating = hasAthleticTerms ? 7.5 : 6.8;
    const techniqueBonus = hasBall ? 8 : 7;
    const physicalBonus = hasPeople ? 7.5 : 6.5;
    
    return {
      overallRating: Math.round((baseRating + (hasField ? 0.5 : 0)) * 10) / 10,
      technicalScore: Math.round((techniqueBonus + (Math.random() * 10)) * 10),
      physicalScore: Math.round((physicalBonus + (Math.random() * 15)) * 10),
      tacticalScore: Math.round((70 + (hasField ? 15 : 5) + (Math.random() * 10))),
      mentalScore: Math.round((68 + (Math.random() * 20))),
      strengths: [
        hasAthleticTerms ? 'Good athletic movement visible in video' : 'Shows participation in sports activity',
        hasBall ? 'Ball handling technique observed' : 'Engaged in sport-specific activity',
        'Demonstrates commitment to training',
        hasField ? 'Proper positioning on playing field' : 'Active participation in game'
      ].filter(s => s),
      weaknesses: [
        'Technique refinement needed for higher performance',
        'Could improve consistency in execution',
        'Physical conditioning has room for improvement'
      ],
      metrics: {
        speed: Math.round((7 + Math.random()) * 10) / 10,
        agility: Math.round((6.5 + Math.random() * 1.5) * 10) / 10,
        technique: Math.round((techniqueBonus / 10 + Math.random() * 0.8) * 10) / 10,
        consistency: Math.round((6.5 + Math.random()) * 10) / 10,
        positioning: Math.round((hasField ? 7.5 : 6.5 + Math.random()) * 10) / 10,
        stamina: Math.round((6.8 + Math.random()) * 10) / 10,
        strength: Math.round((6.5 + Math.random() * 1.2) * 10) / 10,
        gameAwareness: Math.round((7 + Math.random() * 1.5) * 10) / 10
      },
      recommendations: [
        `Focus on ${sport.toLowerCase()}-specific skill development`,
        'Regular practice to improve consistency',
        'Physical conditioning for better performance'
      ],
      scoutNotes: `Analysis based on video frames showing: ${captions.slice(0, 2).join('. ')}. ${name} demonstrates potential as a ${position} in ${sport} with observable athletic ability. Continued training recommended.`
    };
  }

  // Fallback analysis when API is unavailable
  generateDemoAnalysis(playerInfo) {
    const sportDefaults = {
      Cricket: {
        strengths: ['Good batting technique', 'Solid defensive skills', 'Quick reflexes'],
        weaknesses: ['Footwork against spin', 'Running between wickets'],
        recommendations: ['Practice against spin bowling', 'Improve fitness for quick singles']
      },
      Football: {
        strengths: ['Ball control', 'Passing accuracy', 'Field vision'],
        weaknesses: ['Weak foot usage', 'Aerial duels', 'Defensive positioning'],
        recommendations: ['Practice weak foot drills', 'Strength training for headers']
      },
      Badminton: {
        strengths: ['Smash technique', 'Net play', 'Court coverage'],
        weaknesses: ['Backhand clear', 'Third game stamina', 'Mental pressure handling'],
        recommendations: ['Backhand practice', 'Endurance training', 'Mental conditioning']
      }
    };

    const defaults = sportDefaults[playerInfo.sport] || sportDefaults.Cricket;
    
    return {
      success: true,
      demo: true,
      data: {
        overallRating: 7.2,
        technicalScore: 75,
        physicalScore: 70,
        tacticalScore: 72,
        mentalScore: 68,
        strengths: defaults.strengths,
        weaknesses: defaults.weaknesses,
        metrics: {
          speed: 7.0,
          agility: 7.5,
          technique: 7.5,
          consistency: 7.0,
          positioning: 7.2,
          stamina: 7.0,
          strength: 7.0,
          gameAwareness: 7.2
        },
        recommendations: defaults.recommendations,
        scoutNotes: `Demo analysis for ${playerInfo.name}. API key not configured or limit reached.`
      }
    };
  }
}

module.exports = new GeminiService();
