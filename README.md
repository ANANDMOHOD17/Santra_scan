# SantraScan (संत्रा स्कॅन) 🍊
### Orange Sapling Quality Assessment & Digital Knowledge Center — Build Bridge

> **Nagpur RISE Agri Innovation Cohort**  
> Trilingual (Marathi, Hindi, English) citrus nursery inspection showcase, digital Plant Passport preview, live Nagpur agricultural weather integration, and the ICAR-CCRI & Dr. PDKV Akola aligned Orange Book knowledge center.

- **Live Website (GitHub Pages)**: https://anandmohod17.github.io/Santra_scan/
- **GitHub Repository**: https://github.com/ANANDMOHOD17/Santra_scan

---

## Key Features
- **The Orange Book (संत्रा मार्गदर्शिका)**: 25 trilingual (English, Hindi, Marathi) citrus guides across 6 domains, an 8-item controlled disease & pest catalog, a 12-month Ambia & Mrig Bahar care calendar, and a 2D interactive citrus botanical anatomy explorer.
- **Live Vidarbha Weather & Disease Risk**: Connects directly to the public Open-Meteo API for Nagpur temperature, humidity, rainfall, and wind speed with automatic Phytophthora/heat-stress advisories and regional baseline fallback.
- **Guided 4-Angle Sapling Capture**: WebRTC device camera interface (with storage file upload fallback) for Whole Plant, Leaf Close-up, Graft Union, and Shoot views.
- **Trilingual Voice Readout**: Browser Web Speech API readout (`mr-IN`, `hi-IN`, `en-IN`) for assessment summaries.
- **Digital Plant Passport & Orchard Survival Log**: Viewable traceability certificate with WhatsApp sharing, print-ready layout, and browser-stored farmer survival feedback.
- **Expert Review Queue & Live Nursery Telemetry**: Interactive review resolution and client-side telemetry feed demonstration.

---

## Technology Stack
- **Frontend**: React 18, React Router (`HashRouter`), Vite 5, Tailwind CSS 3, Lucide Icons
- **Weather Data**: Open-Meteo Public Forecast API (with regional cached fallback)
- **Browser APIs**: WebRTC `MediaDevices.getUserMedia`, Web Speech Synthesis (`speechSynthesis`), `localStorage`
- **Hosting & CI/CD**: GitHub Pages deployed via GitHub Actions (`.github/workflows/deploy.yml`)

---

## Project Structure
```text
Santra_scan/
├── .github/workflows/
│   └── deploy.yml                # Official GitHub Pages deployment workflow
├── frontend/
│   ├── index.html                # Entry HTML with SEO & Open Graph metadata
│   ├── package.json              # Frontend dependencies and Vite scripts
│   ├── tailwind.config.js        # SantraScan theme palette and typography
│   ├── vite.config.js            # Vite configuration (base: '/Santra_scan/')
│   └── src/
│       ├── assets/               # Bundled citrus botanical illustration
│       ├── components/           # CameraCapture, VerdictCard, TreeAnatomy2D, WeatherCard, etc.
│       ├── context/              # AuthContext, LanguageContext, RealtimeContext
│       ├── data/                 # Trilingual Orange Book guides, diseases, anatomy & calendar
│       ├── i18n/                 # en.json, hi.json, mr.json translations
│       ├── lib/demoStore.js      # Browser localStorage demo state & seed records
│       └── pages/                # Dashboard, ScanPage, ResultPage, OrangeBookPage, etc.
├── package.json                  # Root workspace scripts (dev, build, preview)
└── README.md
```

---

## Installation & Local Development

### Prerequisites
- Node.js 18+ (Node 20 recommended)
- npm

### Setup & Run
```bash
git clone https://github.com/ANANDMOHOD17/Santra_scan.git
cd Santra_scan

npm install
npm --prefix frontend install

npm run dev
```

### Production Build & Preview
```bash
npm --prefix frontend run build
npm run preview
```

---

## GitHub Pages Deployment
This repository deploys exclusively to **GitHub Pages** using **GitHub Actions**:
1. In GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Every push to `main` (or manual run via **Actions → Deploy SantraScan to GitHub Pages → Run workflow**) builds `frontend/dist`, adds `.nojekyll`, and deploys to `https://anandmohod17.github.io/Santra_scan/`.

---

## Frontend-Only Demo Mode Limitations
GitHub Pages hosts static client-side assets only and cannot run a Python/FastAPI backend or server database:
- **No Server Database**: Demo accounts, scan previews, expert review updates, and farmer survival logs are stored locally in the user's browser (`localStorage`), not synced across devices.
- **No Server-Side AI / OpenCV / Grad-CAM**: Camera photos are framed locally in the browser; server-side blur/color analysis, neural inference, and Grad-CAM image generation are not available in static hosting. Scan submissions generate a clearly labeled browser demo preview.
- **Authentication**: Login and quick role switching operate against local browser demo profiles for demonstration purposes.
