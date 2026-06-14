import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client to prevent crashing if the key is missing on startup
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required and was not found.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. API: System Status Check
app.get('/api/status', (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({
    status: 'online',
    hasApiKey: hasKey,
    time: new Date().toISOString(),
  });
});

// 2. API: Dynamic Talk Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemInstruction, temperature } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Messages parameter is required and must be an array.' });
      return;
    }

    const ai = getGenAI();

    // Map client messages to Gemini content format
    const contents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction || 'You are an exceptionally smart, helpful and concise AI assistant.',
        temperature: typeof temperature === 'number' ? temperature : 0.7,
      },
    });

    res.json({
      success: true,
      text: response.text || '',
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: error.message || 'Error communicating with Gemini API' });
  }
});

// 3. API: Task Studio endpoint (Translation, Polish, Summarize, Rewrite)
app.post('/api/task', async (req, res) => {
  try {
    const { task, sourceText, options } = req.body;
    if (!task || !sourceText) {
      res.status(400).json({ error: 'Task and sourceText are required parameters.' });
      return;
    }

    const ai = getGenAI();
    let prompt = '';
    let systemInstruction = 'You are a professional professional editor and linguist.';

    if (task === 'translate') {
      const targetLang = options?.targetLanguage || 'English';
      prompt = `Translate the following text into ${targetLang}. Preserve the original tone and formatting:\n\n${sourceText}`;
      systemInstruction = `You are a high-fidelity language translator specializing in high-quality contextual translations to ${targetLang}. Output ONLY the translated text without extra conversational fillers or metadata.`;
    } else if (task === 'polish') {
      const tone = options?.tone || 'Professional';
      prompt = `Rewrite and polish the following text to sound ${tone.toLowerCase()} and refined. Fix any grammar issues:\n\n${sourceText}`;
      systemInstruction = 'You are an elite copy editor. Output only the refined text, maintaining semantic precision but elevating vocabulary and readability.';
    } else if (task === 'summarize') {
      const format = options?.format || 'Paragraph';
      prompt = `Provide a summary of the following text in ${format.toLowerCase()} format:\n\n${sourceText}`;
      systemInstruction = 'You are an exceptional information summarizer. Capture the absolute core ideas and key takeaways precisely and concisely.';
    } else if (task === 'rewrite') {
      const style = options?.style || 'Bullet Points';
      prompt = `Convert and restructure this content into ${style.toLowerCase()}:\n\n${sourceText}`;
      systemInstruction = 'You are a structures and formatting advisor. Re-arrange and restructure the text into the requested style cleanly.';
    } else {
      prompt = `${task}:\n\n${sourceText}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2, // low temperature for precise task utilities
      },
    });

    res.json({
      success: true,
      text: response.text || '',
    });
  } catch (error: any) {
    console.error('Error in /api/task:', error);
    res.status(500).json({ error: error.message || 'Error processing the editing task' });
  }
});

// 4. API: Image Generation Studio endpoint
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio } = req.body;
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required for image generation.' });
      return;
    }

    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || '1:1',
        },
      },
    });

    let base64Image = '';
    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        base64Image = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!base64Image) {
      throw new Error('No image was returned from the generator model.');
    }

    res.json({
      success: true,
      imageUrl: base64Image,
    });
  } catch (error: any) {
    console.error('Error in /api/generate-image:', error);
    res.status(500).json({ error: error.message || 'Error generating image' });
  }
});

const isProd = process.env.NODE_ENV === 'production';

if (!isProd) {
  // Integrate Vite dev server in middleware mode
  import('vite').then(async (vite) => {
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);

    // Fallback wild card serving index.html
    app.get('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const html = await viteServer.transformIndexHtml(url, `
          <!doctype html>
          <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>AI Client Studio</title>
            </head>
            <body class="bg-[#0a0b10] text-[#e2e8f0]">
              <div id="root"></div>
              <script type="module" src="/src/main.tsx"></script>
            </body>
          </html>
        `);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        viteServer.ssrFixStacktrace(e as Error);
        next(e);
      }
    });

    const PORT = 3000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Development full-stack server running on http://0.0.0.0:${PORT}`);
    });
  });
} else {
  // Serve static assets from dist
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Production full-stack server running on http://0.0.0.0:${PORT}`);
  });
}
