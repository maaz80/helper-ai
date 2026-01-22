# Real-Time AI Chat Assistant

A modern, high-performance web application that provides real-time AI responses using Google’s Gemini Flash Latest model. This project focuses on efficient data streaming, persistent WebSocket connections, and a responsive user interface.

## Key Features

The project fulfills all core requirements specified in the assignment while adding several advanced enhancements:

* **Real-Time Streaming**: AI responses are delivered in chunks as they are generated, ensuring the user doesn't have to wait for the full response to finish.
* **Smart State Management**: Maintains a complete message history for the current session while handling loading states with pulse-effect skeleton screens.
* **Auto-Reconnect & Visibility Logic**: Includes a robust connection handler that automatically attempts to reconnect if the server goes down. It also triggers a reconnection when the user refocuses the tab.
* **Advanced UI/UX**: Built with a sleek dark theme, featuring formatted code blocks with a dedicated syntax header and a one-click copy button.
* **Smart Scrolling**: Detects manual user scrolling to pause auto-scroll, preventing jittering while the AI is responding.
* **User Message Copy**: Each user message includes a minimalist copy icon for quick clipboard access.
* **Custom Minimalist Scrollbar**: Replaced standard browser scrollbars with a custom-designed, thin scrollbar for a consistent aesthetic.
* **Input Safety Controls**: The input field and send button are disabled while the AI is processing or typing its response to prevent data conflicts.

## Tech Stack

The following technologies were used to build this application:

* **Frontend**: Next.js 14, TypeScript, Tailwind CSS, and Framer Motion.
* **Backend**: Node.js WebSocket Server (ws).
* **AI Engine**: Google Generative AI (Gemini Flash Latest).
* **Icons**: Lucide React.
* **Formatting**: React Markdown for rendering AI responses and code.

## Project Setup

Follow these steps to set up and run the project locally:

### 1. Prerequisites
Ensure you have Node.js installed on your system.

### 2. Environment Variables
Create a file named `.env.local` in the root directory and add your Google Gemini API key:
`GEMINI_API_KEY=your_api_key_here`

### 3. Installation
Install the necessary dependencies for the project:
`npm install`

### 4. Running the Application
You will need to open two separate terminals to run the backend and the frontend simultaneously.

**Terminal 1 (Backend Server):**
`node server/ws-server.js`

**Terminal 2 (Frontend Development):**
`npm run dev`

Once started, navigate to `http://localhost:3000` in your browser.

## Project Architecture

* **src/hooks/useChat.ts**: The core logic layer. It manages the WebSocket lifecycle, error handling, auto-reconnection, and the word-by-word typewriter printing effect.
* **src/app/page.tsx**: The presentation layer. It handles the UI layout, responsive message mapping, and dynamic styling for User and AI roles.
* **server/ws-server.js**: A lightweight Node.js server that acts as a bridge between the client and the Google Gemini API.

## Requirement Checklist (Compliance)

1.  **Connection Status**: Features a live header indicator showing "ONLINE" or "OFFLINE" based on the socket state.
2.  **Error Handling**: Automatically detects connection losses and initiates a retry loop without requiring a page refresh.
3.  **12-Hour Timestamps**: Every message is tagged with a time in HH:MM AM/PM format.
4.  **Word-by-Word Streaming**: Enhances readability by streaming full words rather than individual characters during the AI response.

## Submission Details

* **Time Spent on Assignment**: Approximately 7-9 hours (including backend WebSocket setup, frontend UI integration, custom scrollbar styling, and robust error handling/auto-reconnect logic).
* **Link to Demo Video**: https://drive.google.com/file/d/1K7wJoNNWlh9kjHBhd8hOVNBrW-178qZ5/view?usp=sharing