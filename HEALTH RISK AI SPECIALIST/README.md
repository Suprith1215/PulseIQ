# 🧠 Health Risk AI Specialist

> **A startup-grade, full-stack AI health platform** built with a premium glassmorphism frontend and a multi-agent CrewAI backend. Generates real-time clinical risk assessments, wellness scores, and professional health reports.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.10+-green.svg)](https://python.org)
[![CrewAI](https://img.shields.io/badge/CrewAI-1.10+-purple.svg)](https://crewai.com)

---

## ✨ Features

### 🎨 Premium Frontend
- **Glassmorphism UI** with animated simplex-noise wave background and VanillaTilt 3D parallax
- **Interactive SVG Gauge** — animated wellness score dial with zone indicators
- **CSS Health Metrics Chart** — 5 staggered animated progress bars (Sleep, Activity, Stress, BMI, Overall)
- **Dynamic Recommendations** — diet, exercise & supplement images auto-selected by profile
- **Achievement Badges** — gamified health milestones (Sleep Champion, Active Warrior, Optimal Health…)
- **Report History** — localStorage-based persistence with compare-to-last-report delta banner
- **Hospital-grade PDF Export** — clinical A4 report via html2pdf.js

### 🤖 Multi-Agent AI Backend (CrewAI + Gemini)
| Agent | Role |
|---|---|
| **Data Validator** | Sanitizes inputs, calculates BMI, BMR, caloric needs |
| **Risk Specialist** | Multi-dimensional risk modeling, temporal trend analysis |
| **Report Generator** | 9-section professional explainable-AI clinical report |

---

## 🚀 Quick Start

### Frontend Only (demo mode — no API key needed)
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/health-risk-ai-specialist.git
cd health-risk-ai-specialist

# Serve frontend
python -m http.server 8000 --directory frontend

# Open in browser
# http://localhost:8000
```

### Full Stack (AI backend)
```bash
# Install dependencies (requires Python 3.10+)
pip install uv
uv sync

# Add your Gemini API key
echo "GEMINI_API_KEY=your_key_here" > .env

# Run CrewAI pipeline
uv run crewai run
```

---

## 🗂️ Project Structure

```
health-risk-ai-specialist/
├── frontend/
│   ├── index.html          # Main UI (glassmorphism + ARIA)
│   ├── style.css           # Design system + animations
│   └── app.js              # Logic: scoring, charts, history, badges
│
├── src/
│   └── advanced_health_intelligence.../
│       ├── config/
│       │   ├── agents.yaml     # 3 CrewAI agent definitions
│       │   └── tasks.yaml      # 3 sequential task definitions
│       ├── crew.py             # CrewAI orchestration
│       └── main.py             # Entry point
│
├── knowledge/              # Reserved for medical knowledge base
├── .env                    # API keys (NOT committed)
├── pyproject.toml          # Python dependencies (uv)
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, Vanilla CSS, JavaScript |
| Animations | SimplexNoise.js, VanillaTilt.js |
| PDF Export | html2pdf.js |
| AI Backend | Python, CrewAI 1.10+, LiteLLM |
| LLM | Google Gemini 2.5 Flash Lite |
| Package Manager | uv |

---

## 📊 Wellness Scoring

The scoring engine calculates a **0–100 Wellness Score** from:
- BMI deviation from optimal (22)
- Sleep duration quality
- Physical activity level
- Stress level penalty/bonus
- Resting heart rate normalcy

---

## 📄 License

MIT © Supreeth — feel free to use, modify and build on this.
