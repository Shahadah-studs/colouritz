import { useEffect, useState } from 'react';
import { ColoringPage, GitHubFile } from './types';
import './App.css';

// Replace 'your-username' with your actual GitHub username
const GITHUB_USERNAME = 'shahadah-studs';
const GITHUB_REPO = 'colouritz';
const PDF_FOLDER = 'pdf';

export default function App() {
  const [pages, setPages] = useState<ColoringPage[]>([]);
  const [selectedPage, setSelectedPage] = useState<ColoringPage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPdfsFromGitHub() {
      try {
        setLoading(true);
        const apiUrl = `https://github.com{GITHUB_USERNAME}/${GITHUB_REPO}/contents/${PDF_FOLDER}`;
        const response = await fetch(apiUrl);

        if (!response.ok) {
          throw new Error(
            'Could not load the pdf/ folder. Make sure your repo is public and the pdf/ folder exists.'
          );
        }

        const files: GitHubFile[] = await response.json();

        const pdfItems: ColoringPage[] = files
          .filter(
            (file) =>
              file.type === 'file' && file.name.toLowerCase().endsWith('.pdf')
          )
          .map((file) => ({
            id: file.sha,
            fileName: file.name,
            title: formatFileName(file.name),
            pdfUrl: `https://jsdelivr.net{GITHUB_USERNAME}/${GITHUB_REPO}@main/${file.path}`,
          }));

        setPages(pdfItems);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load pages.');
      } finally {
        setLoading(false);
      }
    }

    fetchPdfsFromGitHub();
  }, []);

  function formatFileName(name: string): string {
    return name
      .replace(/\.pdf$/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function handlePrint(pdfUrl: string) {
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.focus();
        printWindow.print();
      });
    }
  }

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-wrapper">
      <header className="hero-header">
        <div className="brand-badge">🌿 Printable Coloring Studio</div>
        <h1>ColourItz</h1>
        <p>Pick a coloring sheet, open it up, and print it for free.</p>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Search coloring pages (e.g., Fox, Owl)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      <main className="gallery-container">
        {loading && <p className="status-msg">Gathering pages from the forest...</p>}

        {error && (
          <div className="error-box">
            <p>{error}</p>
            <small>
              Tip: Update <code>GITHUB_USERNAME</code> in <code>src/App.tsx</code> and add a PDF to <code>pdf/</code>.
            </small>
          </div>
        )}

        {!loading && !error && filteredPages.length === 0 && (
          <p className="status-msg">
            No coloring pages found. Upload a <code>.pdf</code> to your <code>pdf/</code> folder!
          </p>
        )}

        <div className="card-grid">
          {filteredPages.map((page) => (
            <article key={page.id} className="coloring-card">
              <div className="pdf-thumbnail">
                <iframe
                  src={`${page.pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  title={page.title}
                  tabIndex={-1}
                />
                <div
                  className="thumbnail-overlay"
                  onClick={() => setSelectedPage(page)}
                >
                  <span>Click to Preview</span>
                </div>
              </div>

              <div className="card-footer">
                <h2>{page.title}</h2>
                <div className="card-actions">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedPage(page)}
                  >
                    Open
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => handlePrint(page.pdfUrl)}
                  >
                    Print
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {selectedPage && (
        <div className="modal-backdrop" onClick={() => setSelectedPage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedPage.title}</h2>
              <div className="modal-buttons">
                <a
                  href={selectedPage.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  Open Full Tab
                </a>
                <button
                  className="btn btn-primary"
                  onClick={() => handlePrint(selectedPage.pdfUrl)}
                >
                  Print PDF
                </button>
                <button
                  className="btn btn-close"
                  onClick={() => setSelectedPage(null)}
                >
                  ✕
                </button>
              </div>
            </div>

            <iframe
              className="modal-pdf-viewer"
              src={selectedPage.pdfUrl}
              title={selectedPage.title}
            />
          </div>
        </div>
      )}
    </div>
  );
}
