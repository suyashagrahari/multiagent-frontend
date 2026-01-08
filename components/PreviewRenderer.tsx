'use client';

import { useState, useEffect, useRef } from 'react';

interface PreviewRendererProps {
  code: string;
  onCodeChange?: (newCode: string) => void;
}

export function PreviewRenderer({ code: initialCode, onCodeChange }: PreviewRendererProps) {
  const [code, setCode] = useState(initialCode);
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setCode(initialCode);
    setError(null);
  }, [initialCode]);

  useEffect(() => {
    if (view === 'preview' && iframeRef.current) {
      renderPreview();
    }
  }, [code, view]);

  const renderPreview = () => {
    if (!iframeRef.current) return;

    try {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

      if (!iframeDoc) {
        setError('Failed to access iframe document');
        return;
      }

      // Clean the code - remove ALL markdown code blocks
      let cleanCode = code.trim();

      // Remove code block markers (```javascript, ```jsx, ```tsx, etc.)
      cleanCode = cleanCode.replace(/^```[a-z]*\n?/gm, '');
      cleanCode = cleanCode.replace(/\n?```$/gm, '');
      cleanCode = cleanCode.replace(/```/g, '');

      // Remove 'use client' and 'use strict' directives
      cleanCode = cleanCode.replace(/['"]use client['"];?\s*/g, '');
      cleanCode = cleanCode.replace(/['"]use strict['"];?\s*/g, '');

      // Remove import statements
      cleanCode = cleanCode.replace(/import\s+.*?from\s+['"].*?['"];?\s*/g, '');

      // Keep the component definition but remove 'export default'
      cleanCode = cleanCode.replace(/export\s+default\s+/g, '');

      // Fix common typos in the code
      cleanCode = cleanCode.replace(/text-b-(\d+)/g, 'text-lg mb-$1');
      cleanCode = cleanCode.replace(/Trendyigns/g, 'Trendy Designs');
      cleanCode = cleanCode.replace(/text8/g, 'text-3xl font-bold mb-8');

      // Final trim to remove extra whitespace
      cleanCode = cleanCode.trim();

      console.log('✅ Cleaned code ready for rendering');

      // Create full HTML document with React and Babel CDN
      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Landing Page Preview</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
          <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
          <script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
              -webkit-font-smoothing: antialiased;
              -moz-osx-font-smoothing: grayscale;
              overflow-x: hidden;
            }
            html {
              scroll-behavior: smooth;
            }
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(20px); }
              to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in {
              animation: fadeIn 0.6s ease-out;
            }
            @keyframes bounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-10px); }
            }
            .animate-bounce {
              animation: bounce 1s infinite;
            }
          </style>
        </head>
        <body>
          <div id="root"></div>

          <script type="text/babel" data-type="module">
            const { useState, useEffect, useRef } = React;

            ${cleanCode}

            // Find and render the component
            const componentToRender = typeof LandingPage !== 'undefined' ? LandingPage : null;

            if (componentToRender) {
              const container = document.getElementById('root');
              const root = ReactDOM.createRoot(container);
              root.render(React.createElement(componentToRender));
              console.log('Component rendered successfully');
            } else {
              document.getElementById('root').innerHTML = '<div style="padding: 2rem; text-align: center;"><h2>Component not found</h2><p>Make sure the component is named "LandingPage"</p></div>';
            }
          </script>

          <script>
            // Global error handler
            window.addEventListener('error', function(event) {
              console.error('Error:', event.error);
              document.getElementById('root').innerHTML = \`
                <div style="padding: 2rem; text-align: center; color: #ef4444; background: #fee; min-height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column;">
                  <h2 style="font-size: 1.5rem; margin-bottom: 1rem; color: #dc2626;">⚠️ Preview Error</h2>
                  <p style="margin-bottom: 1rem; color: #991b1b;">\${event.error ? event.error.message : 'Unknown error'}</p>
                  <p style="font-size: 0.875rem; color: #7f1d1d;">Check the browser console for more details</p>
                  <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #dc2626; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
                    Retry
                  </button>
                </div>
              \`;
            });

            // Log when everything is loaded
            window.addEventListener('load', function() {
              console.log('Preview loaded successfully');
            });
          </script>
        </body>
        </html>
      `;

      iframeDoc.open();
      iframeDoc.write(htmlContent);
      iframeDoc.close();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to render preview');
      console.error('Preview render error:', err);
    }
  };

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    if (onCodeChange) {
      onCodeChange(newCode);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LandingPage.jsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="bg-[#0a0a0a] border-b border-[#1a1a1a] p-4 flex justify-between items-center flex-shrink-0">
        <div className="flex gap-2">
          <button
            onClick={() => setView('preview')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              view === 'preview'
                ? 'bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black'
                : 'bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a]'
            }`}
          >
            👁️ Preview
          </button>
          <button
            onClick={() => setView('code')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              view === 'code'
                ? 'bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black'
                : 'bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a]'
            }`}
          >
            💻 Code
          </button>
        </div>

        <div className="flex gap-2">
          {view === 'code' && (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-lg font-semibold bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a] transition-all"
            >
              {isEditing ? '👁️ View' : '✏️ Edit'}
            </button>
          )}
          <button
            onClick={copyCode}
            className="px-4 py-2 rounded-lg font-semibold bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a] transition-all"
          >
            📋 Copy
          </button>
          <button
            onClick={downloadCode}
            className="px-4 py-2 rounded-lg font-semibold bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a] transition-all"
          >
            💾 Download
          </button>
          {view === 'preview' && (
            <button
              onClick={renderPreview}
              className="px-4 py-2 rounded-lg font-semibold bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black hover:opacity-90 transition-all"
            >
              🔄 Refresh
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 m-4 rounded-lg">
            <p className="font-semibold">⚠️ Error:</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        )}

        {view === 'preview' ? (
          <iframe
            ref={iframeRef}
            className="w-full h-full border-0 bg-white"
            title="Landing Page Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="h-full overflow-auto p-4 bg-black">
            {isEditing ? (
              <textarea
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="w-full h-full p-4 bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg text-gray-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#00ff88] resize-none"
                spellCheck={false}
              />
            ) : (
              <pre className="text-gray-200 font-mono text-sm whitespace-pre-wrap break-words">
                <code>{code}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
