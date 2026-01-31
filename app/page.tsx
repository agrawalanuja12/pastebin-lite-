"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [result, setResult] = useState<{ url: string; id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    const body: { content: string; ttl_seconds?: number; max_views?: number } = {
      content: content.trim(),
    };
    const ttl = ttlSeconds.trim();
    if (ttl) {
      const n = parseInt(ttl, 10);
      if (!Number.isNaN(n) && n >= 1) body.ttl_seconds = n;
    }
    const max = maxViews.trim();
    if (max) {
      const n = parseInt(max, 10);
      if (!Number.isNaN(n) && n >= 1) body.max_views = n;
    }

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      setResult({ url: data.url, id: data.id });
      setContent("");
      setTtlSeconds("");
      setMaxViews("");
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="home">
      <h1>Pastebin-Lite</h1>
      <p>Create a text paste and share the link. Optional: set expiry (TTL) or view limit.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="content">Content *</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            placeholder="Paste your text here..."
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="ttl">TTL (seconds, optional)</label>
            <input
              id="ttl"
              type="number"
              min="1"
              value={ttlSeconds}
              onChange={(e) => setTtlSeconds(e.target.value)}
              placeholder="e.g. 60"
            />
          </div>
          <div className="form-group">
            <label htmlFor="max_views">Max views (optional)</label>
            <input
              id="max_views"
              type="number"
              min="1"
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
              placeholder="e.g. 5"
            />
          </div>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Creating…" : "Create paste"}
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}
      {result && (
        <div className="result">
          <p>
            <strong>Share this link:</strong>
            <br />
            <a href={result.url} target="_blank" rel="noopener noreferrer">
              {result.url}
            </a>
          </p>
        </div>
      )}
    </main>
  );
}
