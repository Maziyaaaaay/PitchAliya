// ==========================================================================
// PitchAliya AI - Application Logic
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const pitchForm = document.getElementById('pitchForm');
    const startupNameInput = document.getElementById('startupName');
    const startupCategorySelect = document.getElementById('startupCategory');
    const pitchIdeaInput = document.getElementById('pitchIdea');
    const submitBtn = document.getElementById('submitBtn');
    
    // Welcome / Output states
    const emptyState = document.getElementById('emptyState');
    const dashboardArea = document.getElementById('dashboardArea');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Outputs
    const roastOutput = document.getElementById('roastOutput');
    const boostOutput = document.getElementById('boostOutput');
    const slideCategory = document.getElementById('slideCategory');
    const slideTitle = document.getElementById('slideTitle');
    const slideTagline = document.getElementById('slideTagline');
    const slideProblem = document.getElementById('slideProblem');
    const slideSolution = document.getElementById('slideSolution');
    const slideNameAuthor = document.getElementById('slideNameAuthor');
    const gaugeFill = document.getElementById('gaugeFill');
    const gaugeValue = document.getElementById('gaugeValue');
    const vibeRatingTitle = document.getElementById('vibeRatingTitle');
    const vibeRatingDesc = document.getElementById('vibeRatingDesc');
    const memeImage = document.getElementById('memeImage');
    const memeTextTop = document.getElementById('memeTextTop');
    const memeTextBottom = document.getElementById('memeTextBottom');
    
    // Settings Modal
    const openSettingsBtn = document.getElementById('openSettingsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const saveKeyBtn = document.getElementById('saveKeyBtn');
    const clearKeyBtn = document.getElementById('clearKeyBtn');
    const modeBadge = document.getElementById('modeBadge');
    const modeText = document.getElementById('modeText');
    
    // Example tags
    const exampleTags = document.querySelectorAll('.example-tag');

    // State Variables
    let geminiApiKey = localStorage.getItem('gemini_api_key') || '';
    
    // Add SVG Gradients to DOM for Gauge color dynamically
    injectGaugeGradient();
    
    // Initialise UI State
    updateApiKeyUI();

    // Event Listeners: Modal
    openSettingsBtn.addEventListener('click', () => {
        apiKeyInput.value = geminiApiKey;
        settingsModal.classList.remove('hidden');
    });
    
    closeSettingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });
    
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.add('hidden');
        }
    });

    saveKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            geminiApiKey = key;
            localStorage.setItem('gemini_api_key', key);
        } else {
            geminiApiKey = '';
            localStorage.removeItem('gemini_api_key');
        }
        updateApiKeyUI();
        settingsModal.classList.add('hidden');
    });

    clearKeyBtn.addEventListener('click', () => {
        geminiApiKey = '';
        localStorage.removeItem('gemini_api_key');
        apiKeyInput.value = '';
        updateApiKeyUI();
        settingsModal.classList.add('hidden');
    });

    // Event Listeners: Tabs & Navigation Synchronization
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const mobileNavBtns = document.querySelectorAll('.mobile-nav-btn');
    const newPitchBtn = document.getElementById('newPitchBtn');
    const sidebarSettingsBtn = document.getElementById('sidebarSettingsBtn');
    const mobileSettingsBtn = document.getElementById('mobileSettingsBtn');
    const linkedinExportCard = document.getElementById('linkedinExportCard');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetEl = document.getElementById(targetTab);
            targetEl.classList.add('active');
            
            // Re-trigger gauge animation if switching to the vibe check tab
            if (targetTab === 'tab-vibe') {
                const targetPercent = parseInt(gaugeValue.textContent) || 0;
                animateGauge(targetPercent);
            }

            // Sync with sidebar link active state
            sidebarLinks.forEach(link => {
                const linkTarget = link.getAttribute('data-target-tab');
                if (linkTarget === targetTab) {
                    link.classList.add('active-sidebar-link');
                } else {
                    link.classList.remove('active-sidebar-link');
                }
            });

            // Sync with mobile bottom navigation active state
            mobileNavBtns.forEach(mobileBtn => {
                const btnTarget = mobileBtn.getAttribute('data-target-tab');
                if (btnTarget === targetTab) {
                    mobileBtn.classList.remove('text-on-surface-variant');
                    mobileBtn.classList.add('text-primary-fixed-dim', 'active-mobile-link');
                } else {
                    mobileBtn.classList.remove('text-primary-fixed-dim', 'active-mobile-link');
                    mobileBtn.classList.add('text-on-surface-variant');
                }
            });
        });
    });

    // Sidebar navigation link clicks
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = link.getAttribute('data-target-tab');
            if (targetTab) {
                const matchingTabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
                if (matchingTabBtn) {
                    matchingTabBtn.click();
                }
            }
        });
    });

    // Mobile bottom navigation button clicks
    mobileNavBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = btn.getAttribute('data-target-tab');
            if (targetTab) {
                const matchingTabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
                if (matchingTabBtn) {
                    matchingTabBtn.click();
                }
            }
        });
    });

    // Clear and reset form (New Pitch)
    if (newPitchBtn) {
        newPitchBtn.addEventListener('click', () => {
            startupNameInput.value = '';
            pitchIdeaInput.value = '';
            startupCategorySelect.selectedIndex = 0;
            
            // Clear outputs
            roastOutput.innerHTML = '';
            boostOutput.innerHTML = '';
            gaugeValue.textContent = '0%';
            gaugeFill.style.strokeDashoffset = '314.16';
            vibeRatingTitle.textContent = 'Evaluating...';
            vibeRatingDesc.textContent = 'Analysis complete.';
            
            // Show empty state and hide dashboard
            emptyState.classList.remove('hidden');
            dashboardArea.classList.add('hidden');
            
            // Sync active sidebar item back to first menu item
            sidebarLinks.forEach((link, idx) => {
                if (idx === 0) link.classList.add('active-sidebar-link');
                else link.classList.remove('active-sidebar-link');
            });
        });
    }

    // Modal triggers for additional settings buttons
    const triggerSettingsModal = (e) => {
        e.preventDefault();
        apiKeyInput.value = geminiApiKey;
        settingsModal.classList.remove('hidden');
    };

    if (sidebarSettingsBtn) sidebarSettingsBtn.addEventListener('click', triggerSettingsModal);
    if (mobileSettingsBtn) mobileSettingsBtn.addEventListener('click', triggerSettingsModal);

    // LinkedIn Exporter
    if (linkedinExportCard) {
        linkedinExportCard.addEventListener('click', () => {
            const name = startupNameInput.value.trim() || 'My Startup';
            const category = startupCategorySelect.value;
            const roastText = roastOutput.innerText;
            const boostText = boostOutput.innerText;
            
            if (!roastText || !boostText) {
                alert('Aliya, first generate a pitch before exporting to LinkedIn!');
                return;
            }
            
            const linkedinPost = `🚀 PitchAliya AI Vibe Check: ${name} (${category})\n\n` +
                `🔥 THE KOCHI ROAST:\n"${roastText}"\n\n` +
                `💼 THE VC BOOST:\n"${boostText}"\n\n` +
                `Generated via #PitchAliyaAI #StartupKerala #KochiSlang #PitchRoaster`;
                
            navigator.clipboard.writeText(linkedinPost).then(() => {
                const originalHTML = linkedinExportCard.innerHTML;
                linkedinExportCard.innerHTML = `
                    <div class="flex justify-between items-start mb-sm">
                        <span class="material-symbols-outlined text-primary-fixed-dim">check_circle</span>
                        <span class="text-[10px] text-primary-fixed-dim font-bold">COPIED</span>
                    </div>
                    <p class="text-sm font-bold text-primary-fixed-dim">Post Saved!</p>
                    <p class="text-xs text-on-surface-variant mt-xs">Now paste it on LinkedIn.</p>
                `;
                linkedinExportCard.style.borderColor = 'var(--clr-boost)';
                
                setTimeout(() => {
                    linkedinExportCard.innerHTML = originalHTML;
                    linkedinExportCard.style.borderColor = '';
                }, 3000);
            }).catch(err => {
                console.error('LinkedIn clipboard save failed: ', err);
                alert('Failed to copy to clipboard. Try again!');
            });
        });
    }

    // Mouse follow parallax effect for ambient glow blobs
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        const blobs = document.querySelectorAll('.glow-blob');
        blobs.forEach((blob, idx) => {
            const speed = (idx + 1) * 20; 
            const moveX = (x - 0.5) * speed;
            const moveY = (y - 0.5) * speed;
            blob.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    });

    // Event Listeners: Quick Example Tags
    exampleTags.forEach(tag => {
        tag.addEventListener('click', () => {
            startupNameInput.value = tag.getAttribute('data-name');
            startupCategorySelect.value = tag.getAttribute('data-cat');
            pitchIdeaInput.value = tag.getAttribute('data-idea');
            // Smooth scroll to form if on mobile
            if (window.innerWidth <= 992) {
                pitchForm.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Copy Button functionality
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const textToCopy = document.getElementById(targetId).innerText;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                const originalHTML = btn.innerHTML;
                btn.innerHTML = `<i class="fa-solid fa-check" style="color: var(--clr-boost)"></i> Copied!`;
                btn.style.borderColor = 'var(--clr-boost)';
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.borderColor = '';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy text: ', err);
            });
        });
    });

    // Download Slide Button
    const downloadSlideBtn = document.getElementById('downloadSlideBtn');
    downloadSlideBtn.addEventListener('click', () => {
        const slideElement = document.getElementById('pitchSlideCard');
        
        // Temporarily modify borders / scales to ensure pixel-perfect export
        const originalShadow = slideElement.style.boxShadow;
        slideElement.style.boxShadow = 'none';
        
        html2canvas(slideElement, {
            scale: 2, // High resolution
            useCORS: true,
            backgroundColor: '#0e1122',
            logging: false
        }).then(canvas => {
            slideElement.style.boxShadow = originalShadow;
            
            const link = document.createElement('a');
            const name = startupNameInput.value.trim().toLowerCase().replace(/\s+/g, '_');
            link.download = `pitchaliya_${name || 'deck'}_slide.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            console.error('Error generating slide image:', err);
            alert('Failed to export slide. Try again!');
        });
    });

    // Download Meme Button
    const downloadMemeBtn = document.getElementById('downloadMemeBtn');
    downloadMemeBtn.addEventListener('click', () => {
        const memeCard = document.getElementById('memeCard');
        
        // Temporarily modify shadows
        const originalShadow = memeCard.style.boxShadow;
        memeCard.style.boxShadow = 'none';
        
        html2canvas(memeCard, {
            scale: 2, // High resolution
            useCORS: true,
            logging: false
        }).then(canvas => {
            memeCard.style.boxShadow = originalShadow;
            
            const link = document.createElement('a');
            const name = startupNameInput.value.trim().toLowerCase().replace(/\s+/g, '_');
            link.download = `pitchaliya_${name || 'startup'}_meme.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            console.error('Error generating meme image:', err);
            alert('Failed to export meme. Try again!');
        });
    });

    // Form Submission
    pitchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = startupNameInput.value.trim();
        const category = startupCategorySelect.value;
        const idea = pitchIdeaInput.value.trim();
        const vibeTone = document.querySelector('input[name="vibeTone"]:checked').value;
        const neuralProcessingText = document.getElementById('neuralProcessingText');

        if (!name || !idea) return;

        // Toggle Loading State
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        
        if (neuralProcessingText) {
            neuralProcessingText.textContent = 'Neural Engine: Synthesizing Sarcasm...';
            neuralProcessingText.style.color = 'var(--clr-roast)';
        }

        try {
            let result;
            let backendSuccess = false;

            // 1. Try local server-side backend generation first
            try {
                const backendResponse = await fetch('/api/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, category, idea, vibeTone })
                });

                if (backendResponse.ok) {
                    result = await backendResponse.json();
                    backendSuccess = true;
                    // Update header state to show Server is handling it
                    modeBadge.classList.add('api-active');
                    modeText.textContent = 'Gemini Server';
                } else if (backendResponse.status === 401 || backendResponse.status === 403) {
                    console.log("Server API key not configured. Falling back to client-side modes.");
                } else {
                    const errTxt = await backendResponse.text();
                    console.warn("Server generation failed:", errTxt);
                }
            } catch (err) {
                console.log("Local server API endpoint not available or failed. Falling back to client-side logic.", err);
            }

            // 2. Fallback to client-side modes if server generation was not successful
            if (!backendSuccess) {
                if (geminiApiKey) {
                    result = await generateWithGemini(name, category, idea, vibeTone);
                } else {
                    result = await generateMockData(name, category, idea, vibeTone);
                }
                updateApiKeyUI();
            }

            // Populate DOM with results
            populateResults(result, name, category);

            // Transition from empty state to dashboard
            emptyState.classList.add('hidden');
            dashboardArea.classList.remove('hidden');
            
            // Switch to first tab (Roast)
            tabBtns[0].click();

        } catch (error) {
            console.error(error);
            alert('Error generating pitch roast: ' + error.message);
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            if (neuralProcessingText) {
                neuralProcessingText.textContent = 'Neural Engine Idle';
                neuralProcessingText.style.color = '';
            }
        }
    });

    // --- Helper Functions ---

    function updateApiKeyUI() {
        if (geminiApiKey) {
            modeBadge.classList.add('api-active');
            modeText.textContent = 'Gemini Active';
        } else {
            modeBadge.classList.remove('api-active');
            modeText.textContent = 'Mock Mode';
        }
    }

    // Injects dynamic SVG definitions for glowing gradient lines
    function injectGaugeGradient() {
        const svg = document.querySelector('.vibe-gauge');
        if (!svg) return;
        
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#2ea17b" />
                <stop offset="50%" stop-color="#d1a87e" />
                <stop offset="100%" stop-color="#e2b47f" />
            </linearGradient>
        `;
        svg.insertBefore(defs, svg.firstChild);
    }

    function animateGauge(percent) {
        const radius = 50;
        const circumference = 2 * Math.PI * radius; // ~314.16
        const offset = circumference - (percent / 100) * circumference;
        
        gaugeFill.style.strokeDasharray = `${circumference}`;
        
        // Trigger reflow to animate
        gaugeFill.getBoundingClientRect();
        gaugeFill.style.strokeDashoffset = offset;
        
        // Counter increase animation
        let currentVal = 0;
        const duration = 1200; // ms
        const stepTime = Math.abs(Math.floor(duration / percent));
        
        clearInterval(window.gaugeInterval);
        
        if (percent === 0) {
            gaugeValue.textContent = '0%';
            return;
        }
        
        window.gaugeInterval = setInterval(() => {
            currentVal++;
            gaugeValue.textContent = `${currentVal}%`;
            if (currentVal >= percent) {
                clearInterval(window.gaugeInterval);
            }
        }, Math.max(stepTime, 10));
    }

    function populateResults(data, name, category) {
        // Roast & Boost Text
        roastOutput.innerHTML = formatAIResponse(data.roast);
        boostOutput.innerHTML = formatAIResponse(data.boost);
        
        // Slide Info
        slideCategory.textContent = category;
        slideTitle.textContent = data.slideTitle || name;
        slideTagline.textContent = data.slideTagline || 'A revolutionary venture.';
        slideProblem.textContent = data.slideProblem || 'Solving critical ecosystem friction.';
        slideSolution.textContent = data.slideSolution || 'Building high-performance infrastructure.';
        slideNameAuthor.textContent = `${name} Inc.`;
        
        // Vibe Gauge & Description
        const prob = data.fundingProbability || 50;
        vibeRatingTitle.textContent = data.verdictTitle || 'Evaluating...';
        vibeRatingDesc.textContent = data.verdictDesc || 'Analysis complete.';
        
        // Meme Info
        const templatesMap = {
            'confused': 'images/meme_confused.png',
            'crying': 'images/meme_crying.png',
            'money': 'images/meme_money.png',
            'mindblown': 'images/meme_mindblown.png'
        };
        const selectedTemplate = data.memeTemplate ? data.memeTemplate.toLowerCase().trim() : 'confused';
        memeImage.src = templatesMap[selectedTemplate] || 'images/meme_confused.png';
        memeTextTop.textContent = data.memeTopText || 'ALIYA';
        memeTextBottom.textContent = data.memeBottomText || 'SCENE AANU';
        
        // Animate the gauge
        animateGauge(prob);
    }

    // Bold strings or keywords in AI response to look more premium
    function formatAIResponse(text) {
        if (!text) return '';
        // Wrap common Kochi slang & buzzwords in bold tags with classes
        const keywords = [
            'Aliya', 'aliya', 'Scene', 'scene', 'Polichu', 'polichu', 'Kidu', 'kidu',
            'Oola', 'oola', 'Mass', 'mass', 'Vibe', 'vibe', 'Chunk', 'chunk',
            'synergistic', 'disruptive', 'paradigm shift', 'flywheel', 'monetize',
            'AI-driven', 'leverage', 'scale', 'ROI', 'valuation', 'FOMO'
        ];
        
        let formatted = text;
        keywords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'g');
            const className = word.toLowerCase() === 'aliya' || word.toLowerCase() === 'scene' ? 'roast-highlight' : 'boost-highlight';
            formatted = formatted.replace(regex, `<span class="${className}">${word}</span>`);
        });
        
        return formatted;
    }

    // --- LIVE GEMINI API GENERATION ---
    async function generateWithGemini(name, category, idea, vibeTone) {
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

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: systemPrompt }
                        ]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`API Error: ${response.status} - ${errBody}`);
        }

        const resData = await response.json();
        if (!resData.candidates || resData.candidates.length === 0) {
            throw new Error('No content returned from Gemini.');
        }

        let responseText = resData.candidates[0].content.parts[0].text;
        
        // Robust cleanup of markdown wrapper tags if the model ignored request
        responseText = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        
        return JSON.parse(responseText);
    }

    function toGerund(word) {
        const verbs = {
            'build': 'building',
            'create': 'creating',
            'host': 'hosting',
            'deliver': 'delivering',
            'sell': 'selling',
            'buy': 'buying',
            'connect': 'connecting',
            'track': 'tracking',
            'manage': 'managing',
            'provide': 'providing',
            'make': 'making',
            'run': 'running',
            'do': 'doing',
            'get': 'getting',
            'find': 'finding',
            'split': 'splitting',
            'save': 'saving',
            'help': 'helping',
            'optimize': 'optimizing',
            'automate': 'automating',
            'analyze': 'analyzing',
            'predict': 'predicting',
            'send': 'sending',
            'receive': 'receiving',
            'share': 'sharing',
            'order': 'ordering',
            'book': 'booking',
            'reserve': 'reserving',
            'pay': 'paying',
            'invest': 'investing',
            'shop': 'shopping',
            'trade': 'trading',
            'ship': 'shipping',
            'transport': 'transporting',
            'monitor': 'monitoring',
            'stream': 'streaming',
            'detect': 'detecting',
            'generate': 'generating',
            'teach': 'teaching',
            'learn': 'learning',
            'solve': 'solving',
            'clean': 'cleaning',
            'grow': 'growing'
        };
        return verbs[word.toLowerCase()] || word;
    }

    // Helper to clean up the user idea so it fits grammatically into template sentences
    function getCleanIdea(idea) {
        if (!idea) return 'doing things';
        let clean = idea.trim();
        if (clean.endsWith('.')) {
            clean = clean.slice(0, -1);
        }
        // Remove common prefixes
        clean = clean.replace(/^(we want to|i want to|an app to|a platform to|to|builds? a|creates? a|is a)\s+/i, '');
        
        // Split into words, check if the first word is a verb to convert to gerund
        const words = clean.split(/\s+/);
        if (words.length > 0) {
            words[0] = toGerund(words[0]);
            clean = words.join(' ');
        }

        if (clean.length > 0) {
            clean = clean.charAt(0).toLowerCase() + clean.slice(1);
        }
        return clean;
    }

    // Helper to classify startup idea into themes for more relevant mock generation
    function getIdeaTheme(cleanIdea) {
        const text = cleanIdea.toLowerCase();
        if (/drone|robot|picker|sensor|iot|machine|hardware|device|irrigate|tractor|wearable|watch|hardware|chip|controller|soldering|gadget|telemetry/i.test(text)) {
            return 'hardware';
        }
        if (/sell|buy|marketplace|app|platform|website|deliver|connect|shop|store|trade|e-commerce|logistics|shipping|courier|cargo|route/i.test(text)) {
            return 'marketplace';
        }
        if (/ai|analytics|data|predict|forecast|software|model|code|dev|api|developer|automation|workflow|integrate/i.test(text)) {
            return 'software';
        }
        return 'general';
    }

    // --- MOCK DATA FALLBACK TEMPLATES ---
    function generateMockData(name, category, idea, vibeTone) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const cleanIdea = getCleanIdea(idea);
                const randomScore = Math.floor(Math.random() * 60) + 15; // 15% - 75%
                
                // Explicit category flags + robust word-boundary regexes
                const isHardware = (category === "Hardware & IoT") || /\b(device|hardware|sensor|wearable|machine|robot|drone|switch|iot|controller|soldering|gadget|telemetry|physical)s?\b/i.test(idea);
                const isAI = (category === "AI & SaaS") || /\b(ai|saas|software|intelligence|analytics|predict|neural|agent|gpt|llm|model|code|dev|api|developer|automation|workflow|integrate)s?\b/i.test(idea);
                const isMarketplace = (category === "E-commerce & Logistics") || /\b(marketplace|platform|website|portal|connect|network|hub|directory|discovery|booking|reservation)s?\b/i.test(idea);
                const isFintech = (category === "Fintech") || /\b(money|finance|budget|invest|save|payment|wallet|crypto|ledger|accounting|billing|bank|transaction|fintech)s?\b/i.test(idea);
                const isAgri = (category === "Agriculture & Agritech") || /\b(farm|agri|soil|crop|plant|farmer|coconut|agriculture|agritech)s?\b/i.test(idea);
                const isFood = (category === "Food & Beverages") || /\b(food|restaurant|eat|drink|cook|meal|kitchen|thattukada|tea|chai|coffee|culinary)s?\b/i.test(idea);
                const isHealth = (category === "Healthcare & Biotech") || /\b(health|doctor|medical|patient|wellness|diet|fit|hospital|medicine|clinical|screening|telehealth|biotech)s?\b/i.test(idea);
                const isLogistics = (category === "E-commerce & Logistics") || /\b(delivery|logistics|shipping|courier|cargo|route|transport)s?\b/i.test(idea);

                // --- ROAST BUILDER ---
                let roastIntro = "";
                if (vibeTone === "corporate") {
                    roastIntro = `Let's analyze ${name}. You are attempting to build a ${category} business focused on ${cleanIdea}. `;
                } else {
                    roastIntro = `Aliya, ${name}? You want to build a setup for ${cleanIdea}? `;
                }

                let critiques = [];
                if (isHardware) {
                    if (vibeTone === "corporate") {
                        critiques.push(`Hardware manufacturing carries significant capital expenditure risks and supply chain friction. Developing proprietary physical devices for ${cleanIdea} is highly capital-inefficient for an early-stage startup.`);
                    } else {
                        critiques.push(`Your custom hardware device for ${name} built for ${cleanIdea} is going to short-circuit during the first high-voltage spike in a Kerala monsoon voltage fluctuation. Sourcing microcontrollers and waiting for custom clearance while your runway burns is a pure scene.`);
                    }
                }
                if (isAI) {
                    if (vibeTone === "corporate") {
                        critiques.push(`The value proposition of ${name} appears to be a thin layer on top of commodity LLM APIs for ${cleanIdea}, presenting negligible defensive barriers and high customer acquisition costs.`);
                    } else {
                        critiques.push(`Let's be real: you just wrapped a 3-line Python script around Gemini or ChatGPT API for ${cleanIdea}, added a glassmorphic CSS dashboard under the name ${name}, and called it a 'generative paradigm shift'. Kochi Startup Village is already full of such wrappers, aliya!`);
                    }
                }
                if (isMarketplace || isLogistics) {
                    if (vibeTone === "corporate") {
                        critiques.push(`Marketplace liquidity is notoriously difficult to bootstrap. High transaction friction and off-platform disintermediation will severely limit commission-based monetization for ${name}'s attempt at ${cleanIdea}.`);
                    } else {
                        critiques.push(`Building a marketplace/platform for ${cleanIdea} is a huge grind, aliya. Users will just use ${name} to find contact info, and then transact offline via direct cash or Google Pay to avoid your platform fees. Scene aanu!`);
                    }
                }
                if (isFintech) {
                    if (vibeTone === "corporate") {
                        critiques.push(`The regulatory landscape under the RBI is highly challenging for early-stage fintechs. Additionally, competing against established payment networks in ${cleanIdea} requires massive marketing capital.`);
                    } else {
                        critiques.push(`Entering the fintech space for ${cleanIdea} is a trap, aliya. One minor transaction failure or KYC issue and your users will flood the App Store with 1-star reviews. People are extremely paranoid about money apps, scene aanu!`);
                    }
                }
                if (isAgri) {
                    if (vibeTone === "corporate") {
                        critiques.push(`Agritech adoption among traditional users remains extremely low. Without face-to-face field sales and heavily subsidized pricing, software-only solutions like ${name} fail to retain users for ${cleanIdea}.`);
                    } else {
                        critiques.push(`Developing tech for ${cleanIdea} sounds noble, but getting actual ground-level adoption is a different scene. The target users don't want a complex app or dashboard; they want direct cash in hand and zero tech hurdles. Setup okke kollam, pakshe click aavan paada.`);
                    }
                }
                if (isHealth) {
                    if (vibeTone === "corporate") {
                        critiques.push(`Healthcare products face strict compliance barriers, liability risks, and high resistance from traditional practitioners. A platform like ${name} aimed at ${cleanIdea} faces extremely slow B2B sales cycles.`);
                    } else {
                        critiques.push(`Building a health setup for ${cleanIdea} is playing with fire, aliya. People will not trust their personal health metrics or medical needs to an app under the name ${name}. One wrong recommendation and it's a direct legal case, scene aanu.`);
                    }
                }
                if (isFood) {
                    if (vibeTone === "corporate") {
                        critiques.push(`The food and hospitality sector has high operational churn and low margins. Delivery logistics overhead makes unit economics for ${name} extremely difficult to sustain for ${cleanIdea}.`);
                    } else {
                        critiques.push(`Trying to manage ${cleanIdea} in the food space is highly competitive, aliya. With giants like Swiggy and Zomato dominating the market and local spots having loyal customers, getting people to pay for ${name} is going to be a struggle. Scene aanu.`);
                    }
                }

                if (critiques.length === 0) {
                    if (vibeTone === "corporate") {
                        critiques.push(`The business model of ${name} relies heavily on unproven viral growth loops and lacks a clear path to early monetization, suggesting high risk for seed-stage capital in ${cleanIdea}.`);
                    } else {
                        critiques.push(`Your business model for ${name} aiming at ${cleanIdea} depends entirely on 'viral growth' which basically means you hoping some tech influencer retweets your launch post on Twitter. You haven't even talked to three actual users in Ernakulam, aliya.`);
                    }
                }

                const roastBody = critiques.slice(0, 2).join(" ");
                let roastOutro = "";
                if (vibeTone === "corporate") {
                    roastOutro = ` Consequently, we recommend focusing on bootstrapping rather than institutional funding at this stage.`;
                } else {
                    const outros = [
                        ` Scene aanu aliya. Pure oola setup.`,
                        ` Podi aliya, strictly local setup.`,
                        ` Ammavan will reject this in two seconds.`,
                        ` Vibe okke kollam, pakshe business zero.`
                    ];
                    roastOutro = outros[Math.floor(Math.random() * outros.length)];
                }
                const roast = roastIntro + roastBody + roastOutro;

                // --- BOOST BUILDER ---
                let boostIntro = "";
                if (vibeTone === "corporate") {
                    boostIntro = `Addressing critical inefficiencies in ${category}, ${name} presents a proprietary solution for ${cleanIdea}. `;
                } else {
                    const boostIntros = [
                        `By launching ${name}, the team is building the next-generation paradigm for ${cleanIdea}. `,
                        `${name} is establishing a category-defining ecosystem designed to optimize how we manage ${cleanIdea}. `,
                        `Addressing critical inefficiencies in ${category}, ${name} presents a proprietary solution for ${cleanIdea}. `
                    ];
                    boostIntro = boostIntros[Math.floor(Math.random() * boostIntros.length)];
                }

                let boostCritiques = [];
                if (isAI) {
                    boostCritiques.push(`Leveraging a multi-agent orchestration framework, this SaaS platform introduces a paradigm shift in cognitive workflow automation for ${cleanIdea}.`);
                }
                if (isHardware) {
                    boostCritiques.push(`Deploying cloud-connected low-latency edge nodes and smart telemetry sensors unlocks high-barrier hardware-software loops for ${cleanIdea}.`);
                }
                if (isMarketplace || isLogistics) {
                    boostCritiques.push(`This high-liquidity transactional hub under ${name} creates a compounding growth flywheel that scales organic customer acquisition for those looking to manage ${cleanIdea}.`);
                }
                if (isFintech) {
                    boostCritiques.push(`Streamlining the payment settlement layer unlocks frictionless cashflows and introduces highly scalable, compliant transaction routing for ${cleanIdea}.`);
                }
                if (isAgri) {
                    boostCritiques.push(`Securing predictive micro-climate analytics and soil telemetry data layers creates a defensible agritech monopoly for ${cleanIdea}.`);
                }
                if (isHealth) {
                    boostCritiques.push(`Integrating personalized health feedback loops and secure telemetry diagnostics allows patient management and telehealth solutions for ${cleanIdea} to scale exponentially.`);
                }
                if (isFood) {
                    boostCritiques.push(`Capitalizing on under-indexed hyper-local demand curves secures high-margin order density and premium automated distribution for ${cleanIdea}.`);
                }

                if (boostCritiques.length === 0) {
                    boostCritiques.push(`Unlocking cross-vertical market access enables high-velocity customer activation and recurring monetization loops for ${cleanIdea}.`);
                }

                const boostBody = boostCritiques.slice(0, 2).join(" ");
                const boostOutros = [
                    ` This is a multi-billion dollar TAM opportunity ready for venture-backed hyper-scale.`,
                    ` A clear SoftBank FOMO trigger that will disrupt the entire regional and national market.`,
                    ` With compounding margins and a clear growth flywheel, this is an instant winner.`
                ];
                const boostOutro = boostOutros[Math.floor(Math.random() * boostOutros.length)];
                const boost = boostIntro + boostBody + boostOutro;

                // --- SLIDE BUILDER ---
                let problemText = "";
                if (isHardware) {
                    problemText = `Existing hardware solutions for ${cleanIdea} are expensive, power-heavy, and suffer from high failure rates in local environments.`;
                } else if (isAI) {
                    problemText = `Users face severe workflow fragmentation and high manual labor costs when trying to manage ${cleanIdea} without intelligent automation.`;
                } else if (isMarketplace || isLogistics) {
                    problemText = `Middlemen fees, high transport overhead, and lack of transparency inflate costs for consumers and businesses trying to handle ${cleanIdea}.`;
                } else if (isFintech) {
                    problemText = `Complicated compliance processes, gateway failures, and slow transactional verification create massive friction for users looking to manage ${cleanIdea}.`;
                } else if (isAgri) {
                    problemText = `Farmers and operators suffer from manual guessing games, lack of price transparency, and inefficient methods for ${cleanIdea}.`;
                } else if (isHealth) {
                    problemText = `Access to verified clinical support, tracking metrics, and diagnostics for ${cleanIdea} is highly fragmented and expensive.`;
                } else if (isFood) {
                    problemText = `Fragmented kitchen supply chains, high delivery commissions, and slow logistics make it difficult to manage ${cleanIdea} profitably.`;
                } else {
                    problemText = `Traditional methods for ${cleanIdea} are slow, manual, and suffer from extreme process fragmentation and high transaction cost.`;
                }

                let solutionText = "";
                if (isHardware) {
                    solutionText = `A plug-and-play smart device ecosystem and sensor telemetry network under ${name} that runs completely offline and automates how we manage ${cleanIdea}.`;
                } else if (isAI) {
                    solutionText = `A unified digital interface and automated LLM-native agents under ${name} built to let users manage ${cleanIdea} with zero friction.`;
                } else if (isMarketplace || isLogistics) {
                    solutionText = `A streamlined, direct marketplace under ${name} connecting users directly, optimizing transactions, and simplifying ${cleanIdea}.`;
                } else if (isFintech) {
                    solutionText = `An optimized, secure transaction routing platform under ${name} that simplifies how users manage ${cleanIdea} while reducing operational overhead.`;
                } else if (isAgri) {
                    solutionText = `A simplified, direct agritech system under ${name} that connects operators and automates ${cleanIdea}.`;
                } else if (isHealth) {
                    solutionText = `A secure digital health gateway and clinical telemetry network under ${name} that helps users with ${cleanIdea}.`;
                } else if (isFood) {
                    solutionText = `An automated local kitchen and delivery management dashboard under ${name} designed to let kitchens manage ${cleanIdea}.`;
                } else {
                    solutionText = `An optimized, secure platform under ${name} that simplifies how users manage ${cleanIdea} while reducing operational overhead.`;
                }

                // --- VERDICT BUILDER ---
                let verdictTitle = "";
                if (randomScore < 30) {
                    verdictTitle = vibeTone === "corporate" ? "High Risk/Restructure" : "Scene aanu aliya!";
                } else if (randomScore < 70) {
                    verdictTitle = vibeTone === "corporate" ? "Bootstrapped Potential" : "Kochi Vibe Check";
                } else {
                    verdictTitle = vibeTone === "corporate" ? "Strong Buy / VC Darling" : "SoftBank FOMO Triggered";
                }

                let verdictDesc = "";
                if (randomScore < 30) {
                    if (vibeTone === "corporate") {
                        verdictDesc = `The pitch lacks a clear monetization model. Investors will likely reject the current strategy for ${cleanIdea} due to high customer churn risk.`;
                    } else {
                        verdictDesc = `Your presentation slides look pretty, but the judges will ask how ${name} makes any money from trying to manage ${cleanIdea} and your entire team will freeze.`;
                    }
                } else if (randomScore < 70) {
                    if (vibeTone === "corporate") {
                        verdictDesc = `A decent local business idea, but VCs will struggle to see how the platform scales to a billion dollars without a significant pivot from ${cleanIdea}.`;
                    } else {
                        verdictDesc = `You might raise some local angel funding for ${cleanIdea}, but you will spend all of it on office rent and fancy tea instead of building product.`;
                    }
                } else {
                    if (vibeTone === "corporate") {
                        verdictDesc = `Highly scalable and defense-oriented model. The value proposition addressing how we manage ${cleanIdea} is strong, warranting immediate VC term sheets.`;
                    } else {
                        verdictDesc = `Investors are throwing money at you because you said 'AI-agent' and '${cleanIdea}' in the same sentence. Don't blow it on a luxury trip to Goa.`;
                    }
                }

                // --- MEME BUILDER ---
                let memeTemplate = "confused";
                if (randomScore < 35) {
                    memeTemplate = isHealth ? "crying" : "confused";
                } else if (randomScore < 70) {
                    memeTemplate = isFintech ? "money" : "confused";
                } else {
                    memeTemplate = isFintech ? "money" : "mindblown";
                }

                let memeTopText = "";
                let memeBottomText = "";
                if (isAI) {
                    memeTopText = `PITCHING ${name.toUpperCase()} AI`;
                    memeBottomText = `IT'S LITERALLY A WRAPPER FOR ${cleanIdea.toUpperCase()}`;
                } else if (isHardware) {
                    memeTopText = `LAUNCHING ${name.toUpperCase()} FOR ${cleanIdea.toUpperCase()}`;
                    memeBottomText = `IMMEDIATELY SHORTS IN MONSOON MUD`;
                } else if (isFintech) {
                    memeTopText = `PITCHING ${name.toUpperCase()} TO MALAYALI UNCLE`;
                    memeBottomText = `HE BUYS GOLD INSTEAD OF TRUSTING ${cleanIdea.toUpperCase()}`;
                } else if (isAgri) {
                    memeTopText = `SHOWS ${name.toUpperCase()} TO CHETTAN`;
                    memeBottomText = `HE JUST WANTS TO MANAGE ${cleanIdea.toUpperCase()} IN PEACE`;
                } else if (isHealth) {
                    memeTopText = `TRACKING METRICS ON ${name.toUpperCase()}`;
                    memeBottomText = `AMMAVAN TRUSTS LOCAL DOCTOR INSTEAD OF ${cleanIdea.toUpperCase()}`;
                } else if (isFood) {
                    memeTopText = `ORDERING VIA ${name.toUpperCase()}`;
                    memeBottomText = `CHETTAN AT THATTUKADA IS 10x FASTER`;
                } else if (isMarketplace || isLogistics) {
                    memeTopText = `BUILDS ONLINE PORTAL FOR ${cleanIdea.toUpperCase()}`;
                    memeBottomText = `USERS JUST TRANSACT OFFLINE VIA WHATSAPP`;
                } else {
                    memeTopText = `LAUNCHING ${name.toUpperCase()} FOR ${cleanIdea.toUpperCase()}`;
                    memeBottomText = `PITCH DECK BEAUTIFUL BUT NO USERS`;
                }

                resolve({
                    roast,
                    boost,
                    slideTitle: `${name} - ${category}`,
                    slideTagline: `Disrupting the industry by making it seamless for ${cleanIdea}.`,
                    slideProblem: problemText,
                    slideSolution: solutionText,
                    fundingProbability: randomScore,
                    verdictTitle,
                    verdictDesc,
                    memeTemplate,
                    memeTopText,
                    memeBottomText
                });
            }, 1200);
        });
    }

});
