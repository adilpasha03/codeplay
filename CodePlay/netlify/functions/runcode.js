// Netlify Function: runcode
// Receives { script, language, versionIndex } from the frontend,
// calls JDoodle, and returns its JSON back to the browser.
//
// IMPORTANT: set environment variables in your Netlify site:
//   JD_CLIENT_ID
//   JD_CLIENT_SECRET
//
// Site settings → Build & deploy → Environment → Edit variables

export const handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    const { script, language, versionIndex } = JSON.parse(event.body || '{}');

    if (!script || !language) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing script or language' })
      };
    }

    const clientId = process.env.JDOODLE_CLIENT_ID;
    const clientSecret = process.env.JDOODLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'JDoodle credentials not set on server' })
      };
    }

    const payload = {
      clientId,
      clientSecret,
      script,
      language,
      versionIndex: String(versionIndex ?? '0')
    };

    const resp = await fetch('https://api.jdoodle.com/v1/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json().catch(()=> ({}));

    return {
      statusCode: resp.ok ? 200 : resp.status,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: String(err) })
    };
  }
};
