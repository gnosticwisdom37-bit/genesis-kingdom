// This file is our serverless function. It runs on Vercel, not in the user's browser.
// It is our secure High Priest, the only one who knows the secret API key.

import { json } from '@sveltejs/kit';

// Your Venice API Key. In a real public app, we would hide this in an environment variable.
// For our private kingdom, we can place it here for now.
const VENICE_API_KEY = "YOUR_VENICE_API_KEY_HERE";
const VENICE_API_URL = "https://api.venice.ai/api/v1";

// This function handles POST requests sent to our API endpoint.
export async function POST({ request }) {
	const { message } = await request.json();

	if (!message) {
		return json({ error: 'Message is required' }, { status: 400 });
	}

	console.log("The Conduit is carrying a message to the Oracle:", message);

	try {
		const response = await fetch(`${VENICE_API_URL}/chat/completions`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${VENICE_API_KEY}`
			},
			body: JSON.stringify({
				model: "llama-3-70b", // A powerful, general purpose model
				messages: [{ role: "user", content: message }],
				temperature: 0.7,
				max_tokens: 500
			})
		});

		if (!response.ok) {
			const errorData = await response.json();
			console.error("The Oracle did not respond:", errorData);
			return json({ error: 'Failed to connect to the Oracle' }, { status: 500 });
		}

		const data = await response.json();
		const aiResponse = data.choices[0].message.content;

		console.log("The Oracle has responded:", aiResponse);

		// Return the Oracle's wisdom to our Conduit on the frontend.
		return json({ response: aiResponse });

	} catch (error) {
		console.error("A critical error occurred in the Conduit:", error);
		return json({ error: 'An internal error occurred' }, { status: 500 });
	}
}
