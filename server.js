import React, { useState } from 'react';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');

  const handleSubmit = async () => {
    const res = await fetch('http://localhost:5000/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const data = await res.json();
    setResponse(data.result);
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black text-white min-h-screen p-10 font-mono">
      <h1 className="text-4xl mb-6">🧠 PantheonAI</h1>
      <input
        className="w-full p-4 text-black rounded mb-4"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask the gods of AI..."
      />
      <button onClick={handleSubmit} className="bg-purple-600 px-6 py-2 rounded hover:bg-purple-800">
        Summon Response
      </button>
      <div className="mt-6 p-4 bg-gray-800 rounded">
        <h2 className="text-xl mb-2">🗣️ Response:</h2>
        <pre>{response}</pre>
      </div>
    </div>
  );
}

export default App;
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}', './public/index.html'],
  theme: {
    extend: {},
  },
  plugins: [],
}
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { debateAgents } = require('./agents');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post('/query', async (req, res) => {
  const { query } = req.body;
  const result = await debateAgents(query);
  res.json({ result });
});

app.listen(5000, () => console.log('PantheonAI backend running on port 5000'));
const { callChatGPT, callKimi, callPerplexity, callGrok } = require('./wrappers');

async function debateAgents(query) {
  const responses = await Promise.all([
    callChatGPT(query),
    callKimi(query),
    callPerplexity(query),
    callGrok(query)
  ]);

  const merged = responses.map((r, i) => `🧠 Agent ${i + 1}: ${r}`).join('\n\n');
  return `🔮 Synthesized Insight:\n\n${merged}`;
}

module.exports = { debateAgents };const axios = require('axios');

async function callChatGPT(query) {
  const res = await axios.post('https://api.openai.com/v1/chat/completions', {
    model: 'gpt-4',
    messages: [{ role: 'user', content: query }]
  }, {
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
  });
  return res.data.choices[0].message.content;
}

async function callKimi(query) {
  const res = await axios.post('https://kimi.moonshot.cn/api/chat', {
    prompt: query
  }, {
    headers: { Authorization: `Bearer ${process.env.KIMI_API_KEY}` }
  });
  return res.data.reply;
}

async function callPerplexity(query) {
  const res = await axios.post('https://api.perplexity.ai/chat', {
    query
  }, {
    headers: { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}` }
  });
  return res.data.response;
}

async function callGrok(query) {
  const res = await axios.post('https://api.xai.com/grok', {
    prompt: query
  }, {
    headers: { Authorization: `Bearer ${process.env.GROK_API_KEY}` }
  });
  return res.data.answer;
}

module.exports = { callChatGPT, callKimi, callPerplexity, callGrok };
OPENAI_API_KEY=your_openai_key
KIMI_API_KEY=your_kimi_key
PERPLEXITY_API_KEY=your_perplexity_key
GROK_API_KEY=your_grok_key
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  backend:
    build: ./server
    ports:
      - "5000:5000"
    env_file:
      - .env
# Install dependencies
cd server && npm install
cd ../frontend && npm install

# Run locally
node ../server/index.js
npm start

# Or deploy with Docker
docker-compose up --build
