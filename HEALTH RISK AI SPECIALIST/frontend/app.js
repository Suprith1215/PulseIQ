document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('health-form');
    const formContainer = document.getElementById('form-container');
    const loadingContainer = document.getElementById('loading-container');
    const resultContainer = document.getElementById('result-container');
    const loadingText = document.getElementById('loading-text');
    const resetBtn = document.getElementById('reset-btn');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');

    // ── State ──────────────────────────────────────────────────────────────
    let lastWellnessScore = null;
    let lastRiskLevel = null;
    let lastCalories = null;

    // ── localStorage History ───────────────────────────────────────────────
    const HS_KEY = 'healthRiskHistory';
    const getHistory = () => JSON.parse(localStorage.getItem(HS_KEY) || '[]');
    const saveHistory = (h) => localStorage.setItem(HS_KEY, JSON.stringify(h));

    function addToHistory(entry) {
        const h = getHistory();
        h.unshift(entry); // newest first
        if (h.length > 10) h.pop(); // keep last 10
        saveHistory(h);
        renderHistory();
    }

    function renderHistory() {
        const list = document.getElementById('history-list');
        const h = getHistory();
        if (!h.length) { list.innerHTML = '<p class="no-history">No reports yet.</p>'; return; }
        list.innerHTML = h.map((r, i) => `
            <div class="history-item" tabindex="0" role="button" aria-label="Report from ${r.date}">
                <div class="hi-date">${r.date}</div>
                <div class="hi-name">${r.name}</div>
                <div class="hi-metrics">
                    <span class="hi-chip" style="color:${r.riskClass === 'color-excellent' ? '#00E676' : r.riskClass === 'color-low' ? '#00D4FF' : r.riskClass === 'color-warning' ? '#FFB300' : '#FF3D00'}">
                        ${r.riskLevel} Risk
                    </span>
                    <span class="hi-chip">Wellness: ${r.wellnessScore}/100</span>
                    <span class="hi-chip">${r.calories} kcal</span>
                </div>
            </div>`).join('');
    }

    // ── Theme Toggle ───────────────────────────────────────────────────────
    const themeBtn = document.getElementById('theme-toggle-btn');
    let isDark = true;
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            isDark = !isDark;
            document.body.classList.toggle('light-mode', !isDark);
            themeBtn.textContent = isDark ? '🌙 Dark' : '☀️ Light';
        });
    }

    // ── History Panel Toggle ───────────────────────────────────────────────
    const historyPanel = document.getElementById('history-panel');
    const historyToggleBtn = document.getElementById('history-toggle-btn');
    if (historyToggleBtn) {
        historyToggleBtn.addEventListener('click', () => {
            historyPanel.classList.toggle('hidden');
            renderHistory();
        });
    }
    const clearHistBtn = document.getElementById('clear-history-btn');
    if (clearHistBtn) {
        clearHistBtn.addEventListener('click', () => {
            localStorage.removeItem(HS_KEY);
            renderHistory();
        });
    }

    // ── Badges System ──────────────────────────────────────────────────────
    function computeBadges(wellnessScore, genSleep, genActivity, genStress, bmi) {
        const badges = [];
        if (wellnessScore >= 85) badges.push({ icon: '🏆', label: 'Optimal Health', color: '#00E676' });
        if (genSleep >= 7.5)     badges.push({ icon: '😴', label: 'Sleep Champion', color: '#818cf8' });
        if (genActivity === 'Very Active' || genActivity === 'Active') badges.push({ icon: '⚡', label: 'Active Warrior', color: '#38bdf8' });
        if (genStress === 'Low') badges.push({ icon: '🧘', label: 'Stress Master', color: '#22d3ee' });
        if (bmi >= 18.5 && bmi <= 24.9) badges.push({ icon: '⚖️', label: 'Healthy BMI', color: '#f59e0b' });
        if (wellnessScore >= 75) badges.push({ icon: '🌟', label: 'Wellness Star', color: '#c084fc' });
        return badges;
    }

    function renderBadges(badges) {
        const section = document.getElementById('badges-section');
        if (!badges.length) { section.innerHTML = ''; return; }
        section.innerHTML = `
            <div class="badges-title">🎖️ Your Achievements</div>
            <div class="badges-row">${badges.map(b => `
                <div class="badge-chip" style="border-color:${b.color};" title="${b.label}">
                    <span>${b.icon}</span>
                    <span class="badge-label">${b.label}</span>
                </div>`).join('')}
            </div>`;
    }

    // ── Compare-to-Last Banner ─────────────────────────────────────────────
    function renderCompareBanner(wellness, risk, cals) {
        const banner = document.getElementById('compare-banner');
        const h = getHistory();
        if (!h.length) { banner.classList.add('hidden'); return; }
        const prev = h[0]; // most recent saved (before current)
        const delta = wellness - prev.wellnessScore;
        const arrow = delta > 0 ? '▲' : delta < 0 ? '▼' : '=';
        const color = delta > 0 ? '#00E676' : delta < 0 ? '#FF3D00' : '#94a3b8';
        banner.classList.remove('hidden');
        banner.innerHTML = `
            <span>📊 vs Last Report — Wellness: <strong style="color:${color}">${arrow} ${Math.abs(delta)} pts</strong> &nbsp;|&nbsp; 
            Risk: <strong>${risk}</strong> &nbsp;|&nbsp; 
            Calories: <strong>${cals} kcal</strong></span>`;
    }


    // Wavy Canvas Background Init
    const canvas = document.getElementById('wavy-canvas');
    if(canvas && window.SimplexNoise) {
        const ctx = canvas.getContext('2d');
        const simplex = new SimplexNoise();
        let w, h, nt = 0;
        
        const initWave = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w;
            canvas.height = h;
            ctx.filter = 'blur(10px)';
        };
        
        window.addEventListener('resize', initWave);
        initWave();
        
        const waveColors = ["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"];
        
        const drawWave = () => {
            ctx.fillStyle = "#060913"; 
            ctx.globalAlpha = 0.5;
            ctx.fillRect(0, 0, w, h);
            
            nt += 0.002;
            for (let i = 0; i < 5; i++) {
                ctx.beginPath();
                ctx.lineWidth = 50;
                ctx.strokeStyle = waveColors[i % waveColors.length];
                for (let x = 0; x < w; x += 5) {
                    let y = simplex.noise3D(x / 800, 0.3 * i, nt) * 100;
                    ctx.lineTo(x, y + h * 0.5);
                }
                ctx.stroke();
                ctx.closePath();
            }
            requestAnimationFrame(drawWave);
        };
        drawWave();
    }

    // AI Processing steps for realism
    const processingSteps = [
        "Validating biometric inputs...",
        "Consulting Data Validator Agent...",
        "Calculating advanced derived metrics...",
        "Engaging Risk Assessment Specialist...",
        "Analyzing multi-dimensional health parameters...",
        "Generating weighted wellness scores...",
        "Contacting Report Generator Agent...",
        "Finalizing Intelligence Report..."
    ];

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Optional: Get form data for future API integration
        // const formData = new FormData(form);
        // const data = Object.fromEntries(formData.entries());
        // console.table(data);

        // Hide form, show loader
        formContainer.classList.add('hidden');
        loadingContainer.classList.remove('hidden');

        // Cycle through AI steps
        let stepCount = 0;
        loadingText.textContent = processingSteps[stepCount];
        
        // Calculate dynamic values while "loading"
        const genAge = parseInt(document.getElementById('age').value || 30);
        const genWeight = parseFloat(document.getElementById('weight').value || 70);
        const genHeight = parseFloat(document.getElementById('height').value || 170) / 100;
        const genSleep = parseFloat(document.getElementById('sleep_duration').value || 7);
        const genActivity = document.getElementById('activity_level').value || 'Moderate';
        const genStress = document.getElementById('stress_level').value || 'Moderate';
        
        let bmi = genWeight / (genHeight * genHeight);
        let wellnessScore = 100 - (Math.abs(bmi - 22) * 1.5);
        if(genSleep < 6) wellnessScore -= 5;
        if(genStress === 'High' || genStress === 'Severe') wellnessScore -= 10;
        if(genActivity === 'Sedentary') wellnessScore -= 8;
        if(genActivity === 'Very Active') wellnessScore += 5;
        
        wellnessScore = Math.max(0, Math.min(100, Math.round(wellnessScore)));
        
        let riskLevel = "Low";
        let riskClass = "color-excellent";
        if(wellnessScore < 60) { riskLevel = "High"; riskClass = "color-danger"; }
        else if(wellnessScore < 75) { riskLevel = "Moderate"; riskClass = "color-warning"; }
        else if(wellnessScore >= 85) { riskLevel = "Optimal"; riskClass = "color-excellent"; }
        else { riskLevel = "Low"; riskClass = "color-low"; }
        
        const bmr = 10 * genWeight + 6.25 * (genHeight*100) - 5 * genAge + 5; // simplified
        let calModifier = 1.2;
        if(genActivity==='Light') calModifier=1.375;
        if(genActivity==='Moderate') calModifier=1.55;
        if(genActivity==='Active') calModifier=1.725;
        if(genActivity==='Very Active') calModifier=1.9;
        const estCals = Math.round(bmr * calModifier);

        // Populate DOM elements
        document.getElementById('calc-wellness').innerHTML = `${wellnessScore}<span class="small-text">/100</span>`;
        document.getElementById('calc-wellness').className = `metric-value ${riskClass}`;
        
        document.getElementById('calc-risk').textContent = riskLevel;
        document.getElementById('calc-risk').className = `metric-value ${riskClass}`;
        
        document.getElementById('calc-calories').textContent = estCals.toLocaleString();

        // Dynamic text generation
        document.getElementById('desc-summary').textContent = `Based on your profile (BMI: ${bmi.toFixed(1)}), your health indicates a ${riskLevel.toLowerCase()} risk level. ${wellnessScore < 75 ? "Some lifestyle modifications are highly recommended to prevent long-term complications." : "Your metrics show good adaptation, keep maintaining your current healthy habits."}`;
        
        const imgDb = {
            dietLoss: [
                'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&auto=format&fit=crop'
            ],
            dietMed: [
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&auto=format&fit=crop'
            ],
            exCardio: [
                'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&auto=format&fit=crop'
            ],
            exStrength: [
                'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&auto=format&fit=crop'
            ],
            medStress: [
                'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&auto=format&fit=crop'
            ],
            medGen: [
                'https://images.unsplash.com/photo-1584308666744-24d5e4cfc24b?w=400&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400&auto=format&fit=crop'
            ]
        };
        const shufflePick = (arr, num) => [...arr].sort(() => 0.5 - Math.random()).slice(0, num);
        const makeImg = (src) => `<img src="${src}" crossorigin="anonymous" onerror="this.style.display='none'" loading="lazy"/>`;
        const makeImgs = (arr, num) => shufflePick(arr, num).map(makeImg).join('');
        
        if (bmi > 25) {
            document.getElementById('desc-diet').textContent = "Focus on a caloric deficit. Emphasize lean proteins, complex carbs, and a high fiber intake constraint. Limit processed sugars implicitly.";
            document.getElementById('desc-exercise').textContent = "Incorporate 200 minutes of moderate aerobic activity weekly to support weight management. Prioritize consistency over intensity initially.";
            document.getElementById('media-diet').innerHTML = makeImgs(imgDb.dietLoss, 4);
            document.getElementById('media-exercise').innerHTML = makeImgs(imgDb.exCardio, 2);
        } else {
            document.getElementById('desc-diet').textContent = "Focus on a balanced Mediterranean diet rich in leafy greens, lean proteins, and omega-3 fatty acids. Ensure adequate hydration.";
            document.getElementById('desc-exercise').textContent = "Maintain body composition with 150 minutes of moderate aerobic activity weekly and two days of progressive strength training.";
            document.getElementById('media-diet').innerHTML = makeImgs(imgDb.dietMed, 4);
            document.getElementById('media-exercise').innerHTML = makeImgs(imgDb.exStrength, 2);
        }

        if (genStress === 'High' || genStress === 'Severe') {
            document.getElementById('desc-medicine').innerHTML = "Consider an Ashwagandha supplement to regulate cortisol and Magnesium Glycinate before bed for relaxation. <em>Always consult your physician.</em>";
            document.getElementById('media-medicine').innerHTML = makeImgs(imgDb.medStress, 2);
        } else {
            document.getElementById('desc-medicine').innerHTML = "A standard Vitamin D3 supplement and a high-quality Omega-3 fish oil are recommended. <em>Always consult your physician.</em>";
            document.getElementById('media-medicine').innerHTML = makeImgs(imgDb.medGen, 2);
        }

        const domDos = document.getElementById('list-dos');
        const domDonts = document.getElementById('list-donts');
        domDos.innerHTML = `<li>Ensure 7-8 hours of quality sleep nightly</li><li>Drink at least 2.5L of water daily</li><li>Take short walks after main meals</li>`;
        domDonts.innerHTML = `<li>Avoid screen time 1 hour before bed</li><li>Do not consume heavy meals late at night</li>`;
        if (genActivity === 'Sedentary') {
            domDonts.innerHTML += `<li>Avoid sitting for more than 2 hours consecutively</li>`;
            domDos.innerHTML += `<li>Start taking the stairs instead of the elevator</li>`;
        }

        const intervalId = setInterval(() => {
            stepCount++;
            if (stepCount < processingSteps.length) {
                loadingText.textContent = processingSteps[stepCount];
                
                // Add tiny shake animation for text update
                loadingText.animate([
                    { opacity: 0.5, transform: 'scale(0.98)' },
                    { opacity: 1, transform: 'scale(1)' }
                ], { duration: 300 });
                
            } else {
                clearInterval(intervalId);
                
                // Show final result
                loadingContainer.classList.add('hidden');
                resultContainer.classList.remove('hidden');

                // Save to history THEN compare
                renderCompareBanner(wellnessScore, riskLevel, estCals);
                addToHistory({
                    date: new Date().toLocaleString(),
                    name: document.getElementById('name').value || 'Anonymous',
                    wellnessScore, riskLevel, riskClass, calories: estCals
                });

                // Render badges
                renderBadges(computeBadges(wellnessScore, genSleep, genActivity, genStress, bmi));
                
                // Trigger entry animation on result cards
                const cards = document.querySelectorAll('.metric-card');
                cards.forEach((card, ix) => {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.transition = 'all 0.5s ease';
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, ix * 150 + 100);
                });
                
                // Render Plotly charts
                setTimeout(() => {
                    renderPlotlyCharts(wellnessScore, genSleep, genActivity, genStress, bmi);
                }, 400);
            }
        }, 800);
    });

    resetBtn.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        form.reset();
        formContainer.classList.remove('hidden');
        document.getElementById('wellness-gauge').innerHTML = '';
        document.getElementById('metrics-bar').innerHTML = '';
        document.getElementById('badges-section').innerHTML = '';
        document.getElementById('compare-banner').classList.add('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    downloadPdfBtn.addEventListener('click', () => {
        const wrapper = document.getElementById('pdf-wrapper');
        const hospitalView = document.getElementById('print-hospital-view');
        const dashboardView = document.getElementById('print-dashboard-view');
        
        // Populate dedicated formal template identifiers
        document.getElementById('pdf-name').textContent = document.getElementById('name').value || 'Unknown Patient';
        document.getElementById('pdf-age').textContent = document.getElementById('age').value || '--';
        document.getElementById('pdf-sex').textContent = document.getElementById('sex').value || '--';
        document.getElementById('pdf-date').textContent = new Date().toLocaleDateString();
        document.getElementById('pdf-id').textContent = 'PT-' + Math.floor(Math.random() * 1000000);
        
        // Read directly from the DOM values we set during the test
        document.getElementById('pdf-wellness').textContent = document.getElementById('calc-wellness').textContent.split('/')[0] || '--';
        document.getElementById('pdf-risk').textContent = document.getElementById('calc-risk').textContent || '--';
        document.getElementById('pdf-calories').textContent = document.getElementById('calc-calories').textContent || '--';
        
        document.getElementById('pdf-summary').textContent = document.getElementById('desc-summary').textContent;
        document.getElementById('pdf-diet').textContent = document.getElementById('desc-diet').textContent;
        document.getElementById('pdf-exercise').textContent = document.getElementById('desc-exercise').textContent;
        document.getElementById('pdf-medicine').textContent = document.getElementById('desc-medicine').textContent;
        
        // Copy the exact generated images directly into the PDF template slots so they match the individual
        document.getElementById('pdf-media-diet').innerHTML = document.getElementById('media-diet').innerHTML;
        document.getElementById('pdf-media-exercise').innerHTML = document.getElementById('media-exercise').innerHTML;
        document.getElementById('pdf-media-medicine').innerHTML = document.getElementById('media-medicine').innerHTML;
        
        document.getElementById('pdf-dos').innerHTML = document.getElementById('list-dos').innerHTML;
        document.getElementById('pdf-donts').innerHTML = document.getElementById('list-donts').innerHTML;

        // Draw the chart for the PDF independently with dark text
        if (riskChartInstance) {
            const pdfCtx = document.getElementById('pdfRiskChart').getContext('2d');
            new Chart(pdfCtx, {
                type: 'polarArea',
                data: riskChartInstance.data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        r: {
                            ticks: { display: false },
                            grid: { color: 'rgba(0, 0, 0, 0.1)' },
                            angleLines: { color: 'rgba(0, 0, 0, 0.1)' },
                            pointLabels: { color: '#000', font: { size: 10 } }
                        }
                    }
                }
            });
        }

        const documentName = document.getElementById('name').value ? 
            `${document.getElementById('name').value.replace(/\s+/g, '_')}_Clinical_Report.pdf` : 
            'Health_Risk_AI_Clinical_Report.pdf';

        const opt = {
            margin:       [0, 0, 0, 0], 
            filename:     documentName,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        dashboardView.style.display = 'none';
        hospitalView.classList.remove('hidden');
        hospitalView.style.display = 'block';

        setTimeout(() => {
            html2pdf().set(opt).from(hospitalView).save().then(() => {
                hospitalView.style.display = 'none';
                hospitalView.classList.add('hidden');
                dashboardView.style.display = 'block';
            });
        }, 150);
    });

    // ── Native SVG + CSS Charts (no CDN dependency) ────────────────────────────
    function renderPlotlyCharts(wellness, sleep, activity, stress, bmi) {
        const gaugeColor = wellness >= 85 ? '#00E676'
                         : wellness >= 75 ? '#00D4FF'
                         : wellness >= 60 ? '#FFB300' : '#FF3D00';

        // ── Gauge (SVG semi-circle) ───────────────────────────────────────
        const R   = 80;
        const arc = Math.PI * R;          // half-circle circumference = ~251
        const filled = arc * (wellness / 100);
        const gaugeLabel = wellness >= 85 ? 'Optimal'
                         : wellness >= 75 ? 'Good'
                         : wellness >= 60 ? 'Fair' : 'Poor';

        document.getElementById('wellness-gauge').innerHTML = `
            <div class="native-gauge">
                <div class="native-gauge__title">Wellness Score</div>
                <svg viewBox="0 0 240 150" width="100%" height="150">
                    <!-- track -->
                    <path d="M 20 130 A 100 100 0 0 1 220 130"
                          fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="20" stroke-linecap="round"/>
                    <!-- fill -->
                    <path d="M 20 130 A 100 100 0 0 1 220 130"
                          fill="none" stroke="${gaugeColor}" stroke-width="20" stroke-linecap="round"
                          stroke-dasharray="0 ${Math.PI * 100}"
                          id="gauge-fill"
                          style="filter: drop-shadow(0 0 6px ${gaugeColor}88);"/>
                    <!-- glow gradient overlay -->
                    <path d="M 20 130 A 100 100 0 0 1 220 130"
                          fill="none" stroke="${gaugeColor}" stroke-width="4" stroke-linecap="round"
                          stroke-dasharray="0 ${Math.PI * 100}" opacity="0.3"
                          id="gauge-glow"/>
                    <!-- score -->
                    <text x="120" y="110" text-anchor="middle" fill="${gaugeColor}"
                          font-size="40" font-weight="700" font-family="Space Grotesk">${wellness}</text>
                    <text x="120" y="132" text-anchor="middle" fill="#94a3b8"
                          font-size="13" font-family="Space Grotesk">/100</text>
                    <!-- zone ticks -->
                    <text x="14"  y="148" text-anchor="middle" fill="#ef4444" font-size="9" font-family="Space Grotesk">0</text>
                    <text x="75"  y="105" text-anchor="middle" fill="#f59e0b" font-size="9" font-family="Space Grotesk">60</text>
                    <text x="165" y="105" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="Space Grotesk">75</text>
                    <text x="226" y="148" text-anchor="middle" fill="#00E676" font-size="9" font-family="Space Grotesk">100</text>
                </svg>
                <div class="native-gauge__label" style="color:${gaugeColor}">${gaugeLabel}</div>
            </div>`;

        // Animate gauge fill after mount
        requestAnimationFrame(() => {
            const fill = document.getElementById('gauge-fill');
            const glow = document.getElementById('gauge-glow');
            const total   = Math.PI * 100;
            const colored = total * (wellness / 100);
            if (fill) { fill.style.transition = 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)'; fill.setAttribute('stroke-dasharray', `${colored} ${total}`); }
            if (glow) { glow.style.transition = 'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)'; glow.setAttribute('stroke-dasharray', `${colored} ${total}`); }
        });

        // ── Bar Chart (pure CSS) ─────────────────────────────────────────
        const sleepScore = Math.min(100, Math.round((sleep / 8) * 100));
        const actMap     = { Sedentary: 20, Light: 45, Moderate: 65, Active: 85, 'Very Active': 100 };
        const stressMap  = { Low: 90, Moderate: 65, High: 35, Severe: 15 };
        const bmiScore   = Math.max(0, Math.round(100 - Math.abs(bmi - 22) * 4));
        const getC       = v => v >= 80 ? '#00E676' : v >= 60 ? '#38bdf8' : v >= 40 ? '#FFB300' : '#FF3D00';

        const metrics = [
            { label: 'Sleep Quality',  value: sleepScore },
            { label: 'Activity Level', value: actMap[activity] || 65 },
            { label: 'Stress Mgmt',    value: stressMap[stress] || 65 },
            { label: 'BMI Health',     value: bmiScore },
            { label: 'Overall',        value: wellness }
        ];

        document.getElementById('metrics-bar').innerHTML = `
            <div class="native-bars">
                <div class="native-bars__title">Health Metrics Breakdown</div>
                ${metrics.map(m => `
                <div class="native-bar-row">
                    <div class="native-bar-labels">
                        <span>${m.label}</span>
                        <span style="color:${getC(m.value)};font-weight:700">${m.value}<small>/100</small></span>
                    </div>
                    <div class="native-bar-track">
                        <div class="native-bar-fill" data-w="${m.value}"
                             style="background:${getC(m.value)}; box-shadow: 0 0 8px ${getC(m.value)}55; width:0;"></div>
                    </div>
                </div>`).join('')}
            </div>`;

        // Animate bars after mount
        requestAnimationFrame(() => {
            document.querySelectorAll('.native-bar-fill').forEach((el, i) => {
                setTimeout(() => {
                    el.style.transition = 'width 0.8s cubic-bezier(0.4,0,0.2,1)';
                    el.style.width = el.dataset.w + '%';
                }, i * 100);
            });
        });
    }
});
