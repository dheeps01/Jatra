# JATRA – Discover Jharkhand 🌿

**An AI-powered tourism platform connecting travellers with local vendors and showcasing the destinations, culture, and experiences of Jharkhand.**

JATRA aims to promote smarter, more accessible, and sustainable tourism through intelligent travel planning, interactive destination discovery, and digital tools for local tourism businesses.

## ✨ Features

- **Destination Discovery:** Explore Jharkhand's waterfalls, hills, wildlife, and cultural heritage.
- **AI-Based Itinerary Planner:** Generate personalized travel itineraries based on interests, budget, travel pace, and duration.
- **TARA – Multilingual AI Chatbot:** An interactive travel assistant that helps users discover destinations and get travel-related information.
- **Interactive Maps:** Explore destinations and their geographical locations.
- **User Authentication:** Secure registration and login with Firebase, including Google sign-in.
- **Vendor Dashboard:** A dedicated space for local vendors to manage their tourism-related presence.
- **Sustainability Rewards:** QR-based reward system encouraging responsible tourism.
- **Local Workspace:** A dedicated space supporting local tourism-related activities.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Python, FastAPI |
| AI Integration | Groq API |
| Authentication | Firebase Authentication |
| Database | SQLite |
| Maps | Google Maps |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
Jatra/
├── JATRA/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── data/
│       │   └── pages/
│       └── package.json
│
├── backend/
│   ├── models/
│   ├── routers/
│   ├── services/
│   └── main.py
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Python 3.10+
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/dheeps01/Jatra.git
cd Jatra
```

### 2. Set Up the Frontend

```bash
cd JATRA/frontend
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

### 3. Set Up the Backend

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

## 🔐 Environment Variables

Configure the required environment variables in local `.env` files.

These may include:
- Groq API key
- Firebase configuration
- Other service credentials used by the application

**Never commit API keys, passwords, or private credentials to GitHub.**

## 🌱 Project Objective

JATRA aims to strengthen Jharkhand's tourism ecosystem by connecting travellers with local tourism providers, improving destination accessibility, and encouraging sustainable travel practices through technology.

## 👩‍💻 Author

**Dheepika**

GitHub: [@dheeps01](https://github.com/dheeps01)

---

*Discover Jharkhand. Experience more. Travel responsibly.* 🌿
