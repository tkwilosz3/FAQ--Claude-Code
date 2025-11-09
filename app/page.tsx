"use client";

import { useState } from "react";
import { INDUSTRIES } from "@/lib/constants";

export default function SingleJobPage() {
  const [formData, setFormData] = useState({
    industry: "roofing",
    websiteUrl: "",
    googleMapsUrl: "",
    radiusMiles: "25",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          radiusMiles: parseInt(formData.radiusMiles),
          single: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Generation failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const downloadHtml = (cityName: string, html: string) => {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formData.industry}-${cityName
      .toLowerCase()
      .replace(/\s+/g, "-")}-az.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    if (!result?.outputs) return;

    result.outputs.forEach((output: any) => {
      downloadHtml(output.city, output.html);
    });
  };

  return (
    <div>
      <div className="card">
        <h2 style={{ marginBottom: "20px", fontSize: "20px" }}>
          Generate FAQ Pages
        </h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="industry">Industry *</label>
            <select
              id="industry"
              value={formData.industry}
              onChange={(e) =>
                setFormData({ ...formData, industry: e.target.value })
              }
              required
            >
              {Object.entries(INDUSTRIES).map(([slug, label]) => (
                <option key={slug} value={slug}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="websiteUrl">Business Website URL *</label>
            <input
              id="websiteUrl"
              type="url"
              value={formData.websiteUrl}
              onChange={(e) =>
                setFormData({ ...formData, websiteUrl: e.target.value })
              }
              placeholder="https://example.com"
              required
            />
            <small>Website to scrape for contact info and service areas</small>
          </div>

          <div className="form-group">
            <label htmlFor="googleMapsUrl">Google Maps Place URL *</label>
            <input
              id="googleMapsUrl"
              type="url"
              value={formData.googleMapsUrl}
              onChange={(e) =>
                setFormData({ ...formData, googleMapsUrl: e.target.value })
              }
              placeholder="https://maps.google.com/?cid=..."
              required
            />
            <small>
              Google Maps URL with place_id or cid parameter (right-click on
              business in Maps → Share → Copy link)
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="radiusMiles">Radius (miles)</label>
            <input
              id="radiusMiles"
              type="number"
              value={formData.radiusMiles}
              onChange={(e) =>
                setFormData({ ...formData, radiusMiles: e.target.value })
              }
              min="1"
              max="200"
            />
            <small>
              Service area radius if not found on website (default: 25)
            </small>
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Generating..." : "Generate Pages"}
          </button>
        </form>
      </div>

      {loading && (
        <div className="card loading">
          <div className="spinner" style={{ marginBottom: "10px" }}></div>
          <p>Generating FAQ pages...</p>
        </div>
      )}

      {result && (
        <>
          <div className="card">
            <div className="alert alert-success">
              Successfully generated {result.cities?.length || 0} city pages!
            </div>

            <div style={{ marginBottom: "16px" }}>
              <strong>Cities:</strong> {result.cities?.join(", ")}
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => downloadHtml(result.cities[0], result.html)}
                className="btn"
              >
                Download Preview ({result.cities[0]})
              </button>
              <button onClick={downloadAll} className="btn btn-secondary">
                Download All ({result.outputs?.length})
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "16px" }}>
              Preview: {result.cities[0]}, AZ
            </h3>
            <div className="preview-container">
              <iframe
                srcDoc={result.html}
                title="Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
