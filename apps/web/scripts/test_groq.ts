const testGroq = async () => {
  const apiKey = process.env.GROQ_API_KEY; // I will need to provide one or check error
  if (!apiKey) {
    console.log('No key, just testing endpoint response with invalid key');
  }
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama3-8b-8192', max_tokens: 5, messages: [{ role: 'user', content: 'Say hi' }] })
  });
  console.log('Status:', res.status);
  const data = await res.json();
  console.log('Data:', data);
};

testGroq();
