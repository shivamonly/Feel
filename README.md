# Feel Music — Free Music Streaming App

A black & white themed music streaming web app with YouTube search, podcast player, playlist management, and Google Sign-In. Built with React, Vite, Express, and Tailwind CSS.

## Features

- 🎵 Search & play songs via YouTube
- 🎙️ Podcast search with audio streaming
- 📋 Custom playlist creation & management
- ❤️ Like/save songs to your library
- 🔀 Shuffle, repeat, queue support
- 🌐 Multi-language support (50+ languages)
- 🎨 Fully black & white aesthetic theme
- 📱 Responsive mobile-first design
- 🔐 Google Sign-In authentication

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Required Environment Variables

| Variable | Description | Get it at |
|---|---|---|
| `GEMINI_API_KEY` | YouTube search via Gemini | https://aistudio.google.com/apikey |
| `VITE_GOOGLE_CLIENT_ID` | Google Sign-In OAuth | https://console.cloud.google.com/apis/credentials |

## Run Locally

```bash
npm install
# Set GEMINI_API_KEY and VITE_GOOGLE_CLIENT_ID in .env
npm run dev
```

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion
- **Backend:** Express, yt-search, fast-xml-parser
- **Auth:** Google OAuth 2.0
- **Deploy:** Vercel (serverless) / Netlify

---

<div align="center">Developed by Cvam ❤️</div>
