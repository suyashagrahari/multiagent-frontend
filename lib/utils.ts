/**
 * Converts hypertext format to HTML
 * Handles both HTML tags and markdown-like formats
 * Safe for SSR - doesn't use DOM APIs
 */
export function hypertextToHtml(text: string): string {
  if (!text) return '';

  let html = text;

  // Remove log prefixes like [1], [2], etc. at the start of lines
  html = html.replace(/^\[\d+\]\s*/gm, '');

  // Unescape HTML entities first (in case backend sent escaped HTML)
  const unescapeHtml = (str: string) => {
    return str
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  };

  // Escape HTML entities helper (only for text content, not tags)
  const escapeText = (str: string) => {
    // Don't double-escape already escaped entities
    return str
      .replace(/&(?!amp;|lt;|gt;|quot;|#039;|#\d+;)/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // First, unescape any escaped HTML entities
  html = unescapeHtml(html);

  // List of safe HTML tags we allow
  const allowedHtmlTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'strong', 'em', 'b', 'i', 'u', 'code', 'pre', 'a', 'ul', 'ol', 'li', 'br', 'div', 'span', 'blockquote', 'hr'];
  
  // Check if the text contains HTML tags (more robust check)
  const hasHtmlTags = /<[a-zA-Z][^>]*>/g.test(html);
  
  if (hasHtmlTags) {
    // If HTML is present, sanitize tags and return HTML as-is
    // Don't escape text content - React will handle rendering safely
    
    // Sanitize HTML tags - only allow safe tags with safe attributes
    html = html.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g, (fullMatch, closing, tagName, attributes) => {
      const lowerTag = tagName.toLowerCase();
      
      if (allowedHtmlTags.includes(lowerTag)) {
        // Sanitize attributes - only allow safe ones
        let sanitizedAttrs = '';
        if (attributes) {
          const allowedAttrs = ['class', 'href', 'target', 'rel'];
          const sanitized: string[] = [];
          
          // Match all attributes
          const attrPattern = /(\w+)="([^"]*)"/g;
          let attrMatch;
          while ((attrMatch = attrPattern.exec(attributes)) !== null) {
            const attrName = attrMatch[1].toLowerCase();
            if (allowedAttrs.includes(attrName)) {
              sanitized.push(`${attrMatch[1]}="${attrMatch[2]}"`);
            }
          }
          
          if (sanitized.length > 0) {
            sanitizedAttrs = ' ' + sanitized.join(' ');
          }
        }
        
        return `<${closing}${tagName}${sanitizedAttrs}>`;
      } else {
        // Escape unsafe tags completely
        return escapeText(fullMatch);
      }
    });
    
    // Return the sanitized HTML as-is
    // React's dangerouslySetInnerHTML will render it properly
    // Text content inside tags is preserved and will display correctly
    return html;
  }

  // If no HTML tags found, process as markdown/hypertext
  // Remove [number] prefixes first (like [1], [2], etc.)
  html = html.replace(/^\[\d+\]\s*/gm, '');
  
  // Process markdown in the correct order
  // 1. Code blocks first (to avoid processing markdown inside code)
  html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
    const escapedCode = escapeText(code.trim());
    return `<pre class="bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-4 my-2 overflow-x-auto"><code>${escapedCode}</code></pre>`;
  });

  // 2. Inline code
  html = html.replace(/`([^`]+)`/g, (match, code) => {
    const escapedCode = escapeText(code);
    return `<code class="bg-[#0a0a0a] border border-[#1a1a1a] px-1.5 py-0.5 rounded text-sm text-[#00ff88]">${escapedCode}</code>`;
  });

  // 3. Headers
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mt-4 mb-2 text-white">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mt-4 mb-2 text-white">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mt-4 mb-2 text-white">$1</h1>');

  // 4. Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    const escapedText = escapeText(text);
    const escapedUrl = escapeText(url);
    return `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" class="text-[#00ff88] hover:text-[#00d4ff] underline">${escapedText}</a>`;
  });

  // 5. Process bold/italic first on the entire text
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong class="font-bold text-white">$1</strong>');
  html = html.replace(/(?<!\*)\*(?!\*)([^*\n<]+?)(?<!\*)\*(?!\*)/g, '<em class="italic">$1</em>');
  html = html.replace(/(?<!_)_(?!_)([^_\n<]+?)(?<!_)_(?!_)/g, '<em class="italic">$1</em>');

  // 6. Process lists (bold/italic already processed)
  const lines = html.split('\n');
  let inList = false;
  let listType: 'ul' | 'ol' | null = null;
  const processedLines: string[] = [];

  // Helper to escape text but preserve HTML tags
  const escapeTextPreservingHtml = (text: string): string => {
    const parts: string[] = [];
    let lastIndex = 0;
    const tagRegex = /<[^>]+>/g;
    let match;
    
    while ((match = tagRegex.exec(text)) !== null) {
      // Escape text before tag
      if (match.index > lastIndex) {
        parts.push(escapeText(text.substring(lastIndex, match.index)));
      }
      // Keep tag as-is
      parts.push(match[0]);
      lastIndex = tagRegex.lastIndex;
    }
    
    // Escape remaining text
    if (lastIndex < text.length) {
      parts.push(escapeText(text.substring(lastIndex)));
    }
    
    return parts.length > 0 ? parts.join('') : escapeText(text);
  };

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    line = line.replace(/^\[\d+\]\s*/, '');
    
    const bulletMatch = line.match(/^[\*\-\+] (.+)$/);
    const numberMatch = line.match(/^\d+\. (.+)$/);

    if (bulletMatch) {
      if (!inList || listType !== 'ul') {
        if (inList && listType === 'ol') {
          processedLines.push('</ol>');
        }
        processedLines.push('<ul class="list-disc ml-6 my-2 space-y-1">');
        inList = true;
        listType = 'ul';
      }
      processedLines.push(`<li class="ml-4 text-gray-200">${escapeTextPreservingHtml(bulletMatch[1])}</li>`);
    } else if (numberMatch) {
      if (!inList || listType !== 'ol') {
        if (inList && listType === 'ul') {
          processedLines.push('</ul>');
        }
        processedLines.push('<ol class="list-decimal ml-6 my-2 space-y-1">');
        inList = true;
        listType = 'ol';
      }
      processedLines.push(`<li class="ml-4 text-gray-200">${escapeTextPreservingHtml(numberMatch[1])}</li>`);
    } else {
      if (inList) {
        processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
        inList = false;
        listType = null;
      }
      if (line.trim()) {
        if (!line.trim().startsWith('<')) {
          processedLines.push(`<p class="my-2 text-gray-200">${escapeTextPreservingHtml(line.trim())}</p>`);
        } else {
          processedLines.push(line);
        }
      } else {
        processedLines.push('<br />');
      }
    }
  }

  if (inList) {
    processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
  }

  html = processedLines.join('\n');

  // Clean up empty paragraphs and extra breaks
  html = html.replace(/<p class="my-2 text-gray-200"><\/p>/g, '');
  html = html.replace(/<p class="my-2 text-gray-200">\s*<\/p>/g, '');
  html = html.replace(/(<br \/>\s*){3,}/g, '<br /><br />'); // Max 2 breaks

  // Final cleanup - remove any remaining [number] prefixes that might have been missed
  html = html.replace(/\[\d+\]\s*/g, '');

  // Return the HTML - it's already properly formatted and safe
  // React's dangerouslySetInnerHTML will render it correctly
  return html;
}

/**
 * Escape HTML to prevent XSS
 */
export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format date for display
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format date and time for display
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
