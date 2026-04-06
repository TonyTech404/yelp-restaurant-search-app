# Restaurant Finder

A simple web app that uses the Yelp Fusion API to search for restaurants in any city. Built with Cloudflare Workers and vanilla JavaScript.

![Screenshot](https://img.shields.io/badge/status-live-brightgreen)

## Live Demo

> **[View Live App](https://yelp-restaurant-search.buildwithanthony.com)**

## Features

- Search restaurants by city name
- Displays name, rating, address, and coordinates for each restaurant
- Results scoped to a 5-mile radius from the city center
- Clean, responsive UI that works on mobile and desktop
- Edge-deployed API proxy to keep the Yelp API key secure

## Approach

I built a Cloudflare Worker that acts as a secure proxy to the Yelp Fusion API, keeping the API key on the server side and never exposing it to the client. The frontend is vanilla HTML, CSS, and JavaScript — no frameworks — because the task is simple enough that a framework would be unnecessary overhead. I used the Yelp API's `radius` parameter set to 8,047 meters (~5 miles) to ensure results stay within or near city limits, and the `best_match` sort to surface the most relevant restaurants first. Edge cases like empty input, invalid cities, and API errors are handled gracefully with clear user-facing messages.

## Setup

### Prerequisites

- Node.js 18+
- A [Yelp Fusion API key](https://fusion.yelp.com/)

### Local Development

```bash
git clone https://github.com/TonyTech404/yelp-restaurant-search-app.git
cd yelp-restaurant-search-app
npm install
```

Create a `.env` file in the root directory:

```
YELP_API_KEY=your_yelp_api_key_here
```

Run the local Express dev server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Deploy to Cloudflare

```bash
wrangler secret put YELP_API_KEY
wrangler deploy
```

## Tech Stack

- **Backend:** Cloudflare Workers
- **Frontend:** Vanilla HTML, CSS, JavaScript
- **API:** Yelp Fusion v3
- **Deployment:** Cloudflare

## Project Structure

```
├── src/
│   └── worker.js       # Cloudflare Worker — Yelp API proxy
├── server.js           # Local Express dev server
├── public/
│   ├── index.html      # Main HTML page
│   ├── style.css       # Styles
│   └── app.js          # Client-side logic
├── wrangler.toml       # Cloudflare Worker config
├── .env.example        # Environment variable template
├── package.json
└── README.md
```
