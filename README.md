# Notion-like AI Document Editor

A polished frontend project that combines a block-based writing canvas with AI document actions.

## Features

- Block-based editor with paragraphs, headings, quotes, code, lists, and image blocks
- Native drag-and-drop block reordering
- Slash commands such as `/image`, `/code`, `/heading`
- AI actions for summarize, rewrite, and idea generation
- Auto-save and offline persistence via Zustand + localStorage

## Stack

- React
- TypeScript
- Zustand
- Vite

## Run locally

```bash
npm install
npm run dev
```

Create a `.env` file from `.env.example` if you want live OpenAI responses.

## Production note

The current AI integration uses a client-side API key for fast local prototyping. For production, proxy OpenAI calls through a backend or edge function.
