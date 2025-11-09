import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mainstay FAQ Builder",
  description: "Generate CRO-optimized FAQ landing pages for Arizona service businesses",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <style>{`
          :root {
            --maxw: 1200px;
            --pad: 20px;
            --primary: #2563eb;
            --border: #e5e7eb;
          }
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          body {
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
            background: #f9fafb;
            color: #111827;
            line-height: 1.6;
          }
          .container {
            max-width: var(--maxw);
            margin: 0 auto;
            padding: var(--pad);
          }
          header {
            background: white;
            border-bottom: 1px solid var(--border);
            padding: 20px 0;
          }
          header h1 {
            font-size: 24px;
            font-weight: 700;
          }
          header nav {
            margin-top: 10px;
          }
          header nav a {
            margin-right: 16px;
            color: var(--primary);
            text-decoration: none;
          }
          header nav a:hover {
            text-decoration: underline;
          }
          main {
            padding: 40px 0;
          }
          .card {
            background: white;
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 24px;
            margin-bottom: 20px;
          }
          .form-group {
            margin-bottom: 16px;
          }
          .form-group label {
            display: block;
            font-weight: 600;
            margin-bottom: 6px;
          }
          .form-group input,
          .form-group select,
          .form-group textarea {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid var(--border);
            border-radius: 6px;
            font-size: 14px;
          }
          .form-group small {
            display: block;
            margin-top: 4px;
            color: #6b7280;
            font-size: 13px;
          }
          .btn {
            display: inline-block;
            padding: 10px 20px;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
          }
          .btn:hover {
            background: #1d4ed8;
          }
          .btn:disabled {
            background: #9ca3af;
            cursor: not-allowed;
          }
          .btn-secondary {
            background: #6b7280;
          }
          .btn-secondary:hover {
            background: #4b5563;
          }
          .alert {
            padding: 12px 16px;
            border-radius: 6px;
            margin-bottom: 16px;
          }
          .alert-error {
            background: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
          }
          .alert-success {
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            color: #166534;
          }
          .alert-info {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            color: #1e40af;
          }
          .preview-container {
            margin-top: 20px;
          }
          .preview-container iframe {
            width: 100%;
            height: 600px;
            border: 1px solid var(--border);
            border-radius: 6px;
          }
          .loading {
            text-align: center;
            padding: 40px;
            color: #6b7280;
          }
          .spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid var(--border);
            border-top-color: var(--primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </head>
      <body>
        <header>
          <div className="container">
            <h1>Mainstay FAQ Builder</h1>
            <nav>
              <a href="/">Single Job</a>
              <a href="/bulk">Bulk Upload</a>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
