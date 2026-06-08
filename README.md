# Smart Grade 5 Learning System

A modern interactive learning management system for Grade 5 Primary School Students. Developed with React, Vite, Tailwind CSS, and Framer Motion. 

## Features

*   **Role-based Access**: Mock login for Teachers and Students.
*   **Student Dashboard**: Visual metrics using Recharts to track progress, XP points, and active assignments.
*   **Teacher Dashboard**: Comprehensive metrics covering the entire class, average scores, and recent assignment states.
*   **Interactive Learning Center**: Pre-loaded mock videos and PDF previews.
*   **Assignment Management**: To-do list tracking for student tasks, with "Mark as Complete" interactions.
*   **Gamified Test Runner**: Split-screen design taking tests (MCQ, Fill in the blanks, True/False, Short answers). Earn a perfect score to see the confetti and trophy!
*   **Ranking & Rewards**: Responsive, animated leaderboard showcasing class top stars and collectible badges.
*   **AI Chatbot Assistant**: A mockup ChatGPT-like assistant to converse and explain simple textbook concepts.

## Tech Stack

*   **React 18** & **Vite** (Build Tooling)
*   **Tailwind CSS v4** (Styling)
*   **React Router v7** (Client-side Routing)
*   **React Context API** (Global state and mock database persistence per session)
*   **Framer Motion** (Spring animations and layout transitions)
*   **Lucide React** (SVG Iconography)
*   **Recharts** (Visual line/bar charts)
*   **React Confetti** (Celebration effects)

## Local Development

Ensure you have Node.js installed, then run the following:

\`\`\`bash
# Install dependencies
npm install

# Start local dev server
npm run dev
\`\`\`

## Deployment to Vercel, Netlify, or GitHub Pages

This project is a 100% client-side application using mock data on start. There is no backend.

1. **Vercel / Netlify**: Simply link your GitHub repository. The build command is \`npm run build\` and the publish directory is \`dist\`.
2. **GitHub Pages**: You will need to install the \`gh-pages\` package, configure your \`package.json\` with a \`homepage\` field corresponding to your repo URL, and add a \`deploy\` script (\`gh-pages -d dist\`). Ensure you set \`base: '/repo-name/'\` inside \`vite.config.ts\`.
