const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.png': 'image/png',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Handle POST /api/generate
    if (req.url === '/api/generate' && req.method === 'POST') {
        if (!GEMINI_API_KEY) {
            res.writeHead(401, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'GEMINI_API_KEY not configured on server' }));
            return;
        }

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const { name, category, idea, vibeTone } = JSON.parse(body);
                if (!name || !idea) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Missing name or idea' }));
                    return;
                }

                const systemPrompt = `You are "PitchAliya AI", an expert startup critique engine specialized in Kerala's tech startup scene and Kochi regional startup culture, combined with Silicon Valley venture capital expertise.
        
        Analyze this startup:
        Startup Name: "${name}"
        Category: "${category}"
        1-Line Idea: "${idea}"
        Tone: "${vibeTone}"

        CRITICAL DIRECTION: All output fields MUST be directly, logically, and specifically tailored to the actual industry, business mechanics, and value proposition of the submitted idea ("${idea}") and name ("${name}"). 
        - Do NOT copy example placeholders or template styles.
        - Do NOT write general templates.
        - Do NOT assume the business is a food stall (thattukada) or drone picker unless the submitted idea is explicitly about those. Use slang terms like "thattukada", "oola setup", or "scene aanu" only as metaphorical startup slang for "simple setup", "bad quality", or "trouble" respectively.
        - Every single sentence of the Roast, Boost, Slide Problem, and Slide Solution MUST analyze the actual mechanics, operational realities, and target customers of "${idea}". For example, if it is a school bus tracking app, analyze parents' tracking anxieties and driver adoption; do not use generic AI-wrapper or coconut drone tropes.
        - Regional Kochi/Kerala tech-slang (like "Scene aanu aliya", "Polichu", "Kidu", "Pha", "Thattukada", "Vibe", "Scene", "Local setup", "Oola", "Setup", "Chunk", "Mass") should style the critique, not distort the business model.

        You must analyze the idea and return a JSON object with the following fields:
        1. "roast": A hilarious, highly sarcastic, direct roast of this specific startup. If tone is "kochi" or "mix", use rich Kochi regional tech and startup slang (like "Scene aanu aliya", "Polichu", "Kidu", "Pha", "Thattukada", "Vibe", "Scene", "Local setup", "Oola", "Setup", "Chunk", "Mass"). Make it funny, sarcastic, and highly contextual to the exact mechanics of "${idea}" and "${name}". If "corporate", roast it using dry, corporate sarcasm specifically targeting this idea. Make it about 3-4 sentences.
        2. "boost": A hyper-optimistic, buzzword-heavy Silicon Valley VC elevator pitch. Maximize terms like "synergistic", "web3-powered", "generative paradigm shift", "market penetration", "growth flywheel", "disruptive monetization", "TAM". It must pitch the specific domain and mechanics of "${idea}" and name "${name}". Make it about 3-4 sentences.
        3. "slideTitle": A punchy, polished 3-4 word slide title incorporating the name "${name}" (e.g. "${name} - [Industry Name]" matching their actual business).
        4. "slideTagline": A compelling, professional 1-sentence tagline directly describing the value proposition of "${idea}".
        5. "slideProblem": A concise explanation of the specific problem solved by "${idea}" (1-2 sentences). Do not use generic problems.
        6. "slideSolution": A concise explanation of how "${name}"'s solution solves this specific problem (1-2 sentences).
        7. "fundingProbability": An integer between 1 and 99 representing the chance of getting funded.
        8. "verdictTitle": A short 3-4 word title for their funding status (e.g. "Kochi Uncle Approved", "Instant Bankruptcy", "SoftBank FOMO Triggered", "Scene aanu aliya!").
        9. "verdictDesc": A funny, sarcastic 2-sentence explanation of why they got this score, matching the Kochi/Kerala startup context and directly referencing the specific feasibility of "${idea}".
        10. "memeTemplate": A string, must be one of: "confused", "crying", "money", or "mindblown". Choose one that matches their situation (e.g., crying for bad funding/ideas, money for greedy fintech, confused for absurd tech wrappers, mindblown for genuinely epic/funny ideas).
        11. "memeTopText": A hilarious 2-4 word top text caption for the meme, directly related to "${name}" or "${idea}". Keep it very punchy and short.
        12. "memeBottomText": A hilarious 3-6 word bottom text caption for the meme, directly related to "${name}" or "${idea}". Keep it punchy and short.

        Your response must be a single raw JSON object. Do not include markdown code block formatting (such as \`\`\`json ... \`\`\`). Just return raw JSON. Ensure all fields are filled.`;

                const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
                const apiResponse = await fetch(geminiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: systemPrompt }] }],
                        generationConfig: {
                            responseMimeType: "application/json"
                        }
                    })
                });

                if (!apiResponse.ok) {
                    const errorText = await apiResponse.text();
                    res.writeHead(502, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: `Gemini API error: ${errorText}` }));
                    return;
                }

                const resData = await apiResponse.json();
                if (!resData.candidates || resData.candidates.length === 0) {
                    res.writeHead(502, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'No content returned from Gemini' }));
                    return;
                }

                let responseText = resData.candidates[0].content.parts[0].text;
                responseText = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(responseText);
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: `Internal server error: ${err.message}` }));
            }
        });
        return;
    }

    // Serve static files
    let filePath = req.url === '/' ? '/index.html' : req.url;
    // Prevent directory traversal
    filePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
    const absPath = path.join(__dirname, filePath);

    fs.stat(absPath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(absPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        const stream = fs.createReadStream(absPath);
        stream.pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Using server-side Gemini API key: ${GEMINI_API_KEY ? 'Yes' : 'No'}`);
});
