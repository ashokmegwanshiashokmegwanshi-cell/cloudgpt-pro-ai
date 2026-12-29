export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const endpoint = "https://openrouter.ai" + "/api/v1/chat/completions";
  const fallbackModels = [
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-3.5-lightning:free"
  ];

  try {
    const chatRequest = req.body || {};
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vercel.app",
        "X-Title": "CloudGPT Pro AI"
      },
      body: JSON.stringify({
        ...chatRequest,
        model: chatRequest.model || "openrouter/free",
        models: fallbackModels,
        stream: true
      })
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: "API Error" });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const reader = response.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (error) {
    if (res.headersSent) return res.end();
    res.status(500).json({ error: "Server Error" });
  }
}
