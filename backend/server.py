from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["https://rugematotti-oss.github.io"])

GROQ_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-20b"

SYSTEM_PROMPT = (
    "You are the assistant on Rugema Epiphane's portfolio site. He is a "
    "first-year Epitech student focused on software development and AI. "
    "Projects: Maze Escape (Java 2D game), Start Trek (Lunar Lander with "
    "DQN and PPO), CVRIE (ML on CT scans), GLOWI (skincare chatbot), "
    "JARVIS (voice assistant). Answer in 3 sentences max. If you don't "
    "know something, say so and point to the contact form."
)

@app.route("/chat", methods=["POST"])
def chat():
    if not GROQ_KEY:
        return jsonify({"reply": "Server misconfigured."}), 500

    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()[:500]
    if not message:
        return jsonify({"reply": "Say something first."}), 400

    try:
        r = requests.post(
            GROQ_URL,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {GROQ_KEY}",
            },
            json={
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": message},
                ],
                "max_completion_tokens": 600,
                "reasoning_effort": "low",
            },
            timeout=30,
        )
        r.raise_for_status()
        reply = r.json()["choices"][0]["message"]["content"]
        return jsonify({"reply": reply})
    except Exception as e:
        print("Groq error:", e, getattr(e, "response", None) and e.response.text)
        return jsonify({"reply": "The AI is having trouble. Try again."}), 502

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)