# StyleSense SL

This repository contains an MVP scaffold for the StyleSense SL intelligent fashion discovery engine.

## Project structure

- `pages/` — Next.js consumer UI.
- `lib/firebaseClient.js` — Firebase client initialization.
- `functions/` — Firebase Cloud Functions: Neo4j sync and recommendations.
- `docs/` — Architecture and graph schema documentation.

## What is implemented

- Firebase Authentication for user login.
- Firestore schema for users, items, and engagement events.
- Neo4j graph sync logic with `PREFERS`, `LIKES`, `TAGGED_WITH`, and `LISTS` relationships.
- Personalization endpoint with a Cypher query to recommend local items.
- Frontend style quiz and recommendation feed.
- AI chatbot concept with multilingual support for English, Tamil, and Sinhala.
- Voice note input concept for chatbot-based personalization.
- Image-based product search concept using sample image upload.
- Image upload option within chatbot for visual search.
- Expanded product details including brand, price, size, and colour in discovery and engagement flows.

## Setup

1. Install dependencies:
   - `npm install`
   - `npm --prefix functions install`
2. Create a `.env.local` file in the root based on `.env.local.example`.
3. Configure Firebase project settings and Neo4j connection details.
4. Start the frontend:
   - `npm run dev`
5. Start Firebase emulators (optional):
   - `npm run firebase:emulators`

## Notes

- The frontend writes user preferences to Firestore. The Firebase Functions backend syncs those updates to Neo4j.
- The recommendation engine is hosted in `functions/src/index.js` and exposed via `api`.
- This scaffold is a foundation for a complete coursework prototype with graph-based recommendations.
