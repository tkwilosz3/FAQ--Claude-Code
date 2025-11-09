"use client";

import { useState } from "react";
import { parseCsv, generateExampleCsv } from "@/lib/csv";

export default function BulkPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<any>(null);

  const downloadExample = () => {
    const csv = generateExampleCsv();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "faq-builder-example.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError("");
    setSummary(null);

    try {
      const content = await selectedFile.text();
      const jobs = parseCsv(content);

      setSummary({
        count: jobs.length,
        industries: [...new Set(jobs.map((j) => j.industry))].join(", "),
      });
    } catch (err: any) {
      setError(err.message || "Failed to parse CSV");
      setFile(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a CSV file");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const content = await file.text();
      const jobs = parseCsv(content);

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobs }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Generation failed");
      }

      // Download ZIP
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "faq-pages.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Reset form
      setFile(null);
      setSummary(null);
      const fileInput = document.getElementById(
        "csvFile"
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card">
        <h2 style={{ marginBottom: "20px", fontSize: "20px" }}>
          Bulk CSV Upload
        </h2>

        <div className="alert alert-info" style={{ marginBottom: "20px" }}>
          <strong>CSV Format:</strong> industry, website_url, google_maps_url,
          radius_miles (optional)
          <br />
          <button
            onClick={downloadExample}
            className="btn"
            style={{ marginTop: "10px" }}
            type="button"
          >
            Download Example CSV
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="csvFile">Upload CSV File *</label>
            <input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              required
            />
            <small>CSV file with business data (max 10MB)</small>
          </div>

          {summary && (
            <div
              className="alert alert-success"
              style={{ marginBottom: "16px" }}
            >
              <strong>Parsed successfully!</strong>
              <br />
              Jobs: {summary.count}
              <br />
              Industries: {summary.industries}
            </div>
          )}

          <button type="submit" className="btn" disabled={loading || !file}>
            {loading ? "Generating..." : "Generate All Pages"}
          </button>
        </form>
      </div>

      {loading && (
        <div className="card loading">
          <div className="spinner" style={{ marginBottom: "10px" }}></div>
          <p>
            Generating pages for {summary?.count} businesses...
            <br />
            This may take a few minutes.
          </p>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: "12px" }}>Instructions</h3>
        <ol style={{ paddingLeft: "20px", lineHeight: "1.8" }}>
          <li>Download the example CSV to see the required format</li>
          <li>Fill in your business data (one row per business)</li>
          <li>Upload the CSV file using the form above</li>
          <li>Click "Generate All Pages" to create a ZIP file</li>
          <li>
            Extract the ZIP and upload individual HTML files to WordPress as
            Custom HTML blocks
          </li>
        </ol>

        <h4 style={{ marginTop: "20px", marginBottom: "8px" }}>
          Supported Industries
        </h4>
        <p style={{ fontSize: "14px", color: "#6b7280" }}>
          roofing, electricians, hvac, plumbers, pest-control, solar,
          garage-doors, custom-home-builders, general-contractors,
          automotive-dealers, pool-service, water-damage
        </p>
      </div>
    </div>
  );
}
