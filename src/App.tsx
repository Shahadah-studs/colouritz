import { useState } from 'react';
import './App.css';

interface ColoringPage {
  id: string;
  title: string;
  pdfUrl: string;
}

// Automatically imports every .pdf inside the root pdf/ folder
const pdfModules = import.meta.glob('../pdf/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const initialPages: ColoringPage[] = Object.entries(pdfModules).map(
  ([path, url]) => {
    const fileName = path.split('/').pop() || 'Coloring Page';
    const title = fileName
      .replace(/\.pdf$/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    return {
      id: path,
      title,
      pdfUrl: url,
    };
  }
);

export default function App() {
  const [selectedPage, setSelectedPage] = useState<ColoringPage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  function handlePrint(pdfUrl: string) {
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.focus();
        printWindow.print();
      });
    }
  }

  const filteredPages = initialPages.filter((page) =>
    page.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-wrapper">
      <header className="hero-header">
        <div className="brand-badge">🌿 Printable Coloring Studio</div>
        <h1>ColourItz</h1>
        <p>Pick a woodland sheet, open it up, and print it for free.</p>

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
        {filteredPages.length === 0 && (
          <p className="status-msg">
            No coloring pages found. Upload a <code>.pdf</code> to your{' '}
            <code>pdf/</code> folder!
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
