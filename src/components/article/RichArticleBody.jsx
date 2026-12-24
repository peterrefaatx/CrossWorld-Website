import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  Share2,
  Check,
  ExternalLink,
  Lightbulb,
  AlertCircle,
  ArrowUpRight
} from 'lucide-react';
import { CONTACT } from '@/config/constants';
import WhatsAppIcon from '@/components/ui/WhatsAppIcon';
import { getOptimizedImageUrl } from '@/utils/imageOptimizer';
import { detectArticleCluster } from '@/data/articleClusters';
import { trackEvent, trackWhatsAppClick } from '@/lib/analytics';

/**
 * Enhanced, minimal article body component.
 * Parses headings, bullet lists, numbered steps, links, callout alerts, and FAQs
 * while maintaining an ultra-clean, minimal editorial reading experience.
 */
export default function RichArticleBody({
  content = '',
  steps = [],
  faqs = [],
  sections = [],
  category = '',
  formattedDate = '',
  currentLang = 'ar',
  isRTL = true,
  articleId = null,
  articleSlug = '',
}) {
  const [copied, setCopied] = useState(false);

  // Calculate estimated reading time (~180 words/min)
  const readTimeMinutes = useMemo(() => {
    if (!content) return 3;
    const words = content.trim().split(/\s+/).length;
    return Math.max(2, Math.ceil(words / 180));
  }, [content]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const articleCluster = useMemo(
    () => detectArticleCluster({ id: articleId, category }, content),
    [articleId, category, content]
  );

  // Helper to parse markdown links, bare URLs, bold, italic, code, and isolate parenthesized Latin phrases & Latin initials
  const renderFormattedText = (text, depth = 0) => {
    if (!text) return null;

    // Order matters: links and URLs first, then `code`, ***bold+italic***, **bold**, *italic*, <br>, then RTL BiDi helpers
    const tokenRegex = /(\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s]+|`[^`\n]+`|\*\*\*(?:(?!\*\*\*).)+\*\*\*|\*\*(?:(?!\*\*).)+\*\*|\*[^\s*](?:[^*\n]*[^\s*])?\*|<br\s*\/?>|\([A-Za-z0-9\s\-_+%/€.,&\u200E]+\)|\b[A-Z]\.(?:\u200E)?)/gi;
    const parts = text.split(tokenRegex);

    return parts.map((part, index) => {
      if (!part) return null;

      // Line break <br>
      if (/^<br\s*\/?>$/i.test(part)) {
        return <br key={index} />;
      }

      // Inline code `code`
      const codeMatch = part.match(/^`([^`\n]+)`$/);
      if (codeMatch) {
        return (
          <code
            key={index}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-[#032C48]/6 text-[#032C48] font-mono text-[0.9em]"
          >
            {codeMatch[1]}
          </code>
        );
      }

      // Bold ***text*** (rendered bold without italic)
      const boldItalicMatch = part.match(/^\*\*\*([\s\S]+)\*\*\*$/);
      if (boldItalicMatch) {
        return (
          <strong key={index} className="font-bold text-[#032C48]">
            <bdi>{depth < 3 ? renderFormattedText(boldItalicMatch[1], depth + 1) : boldItalicMatch[1]}</bdi>
          </strong>
        );
      }

      // Bold **text** (supports nested *text* inside bold spans)
      const boldMatch = part.match(/^\*\*([\s\S]+)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={index} className="font-bold text-[#032C48]">
            <bdi>{depth < 3 ? renderFormattedText(boldMatch[1], depth + 1) : boldMatch[1]}</bdi>
          </strong>
        );
      }

      // Single-asterisk *text* (strips asterisks and renders upright without italic)
      const singleStarMatch = part.match(/^\*([^\n]+)\*$/);
      if (singleStarMatch) {
        return (
          <span key={index} className="not-italic">
            <bdi>{depth < 3 ? renderFormattedText(singleStarMatch[1], depth + 1) : singleStarMatch[1]}</bdi>
          </span>
        );
      }

      // Parenthesized Latin / mixed phrases in RTL context e.g. (NLV), (RD 557/2011), (D.)
      if (isRTL && /^\([A-Za-z0-9\s\-_+%/€.,&\u200E]+\)$/.test(part)) {
        return (
          <bdi key={index} dir="ltr" className="inline-block mx-0.5">
            {part}
          </bdi>
        );
      }

      // Standalone Latin initials with period e.g. W. or M. or D. in RTL context
      if (isRTL && /^[A-Z]\.(?:\u200E)?$/.test(part)) {
        return (
          <bdi key={index} dir="ltr" className="inline-block mx-0.5">
            {part}
          </bdi>
        );
      }

      // Markdown [text](url)
      const mdMatch = part.match(/^\[([^\]]+)\]\(([^\)]+)\)$/);
      if (mdMatch) {
        const linkText = mdMatch[1];
        const linkUrl = (mdMatch[2] || '').trim();

        // Security check: Only allow safe protocols (http, https, relative paths, mailto, tel)
        const isSafeUrl = /^(https?:\/\/|\/|mailto:|tel:)/i.test(linkUrl);
        if (!isSafeUrl) {
          return <span key={index}>{linkText}</span>;
        }

        const isInternal = linkUrl.startsWith('/');

        if (isInternal) {
          const localizedUrl = linkUrl.replace(/^\/(?:ar|en)\//, `/${currentLang}/`);
          return (
            <Link
              key={index}
              to={localizedUrl}
              className="text-[#F15F22] hover:text-[#d94f18] underline underline-offset-3 decoration-[#F15F22]/40 hover:decoration-[#F15F22] font-semibold transition-colors"
            >
              {linkText}
            </Link>
          );
        }

        return (
          <a
            key={index}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1 text-[#F15F22] hover:text-[#d94f18] underline underline-offset-3 decoration-[#F15F22]/40 hover:decoration-[#F15F22] font-semibold transition-colors"
          >
            <span>{linkText}</span>
            <ExternalLink className="w-3 h-3 opacity-70 self-center" />
          </a>
        );
      }

      // Raw URL
      if (part.match(/^https?:\/\//)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1 text-[#F15F22] hover:text-[#d94f18] underline underline-offset-3 font-medium break-all transition-colors"
          >
            <span>{part}</span>
            <ExternalLink className="w-3 h-3 opacity-70 self-center" />
          </a>
        );
      }

      return <span key={index}>{part}</span>;
    });
  };

  // Break content into parsed structured elements
  const parsedElements = useMemo(() => {
    if (!content) return [];

    const lines = content.split('\n');
    const elements = [];
    let currentList = null; // { type: 'bullet' | 'number', items: [] }

    const flushList = () => {
      if (currentList) {
        elements.push({ ...currentList });
        currentList = null;
      }
    };

    // Map raw lines to section IDs if they exist
    const sectionMap = new Map();
    sections.forEach((sec) => {
      if (sec.raw) {
        sectionMap.set(sec.raw.trim(), sec);
      }
      if (sec.title) {
        sectionMap.set(sec.title.trim(), sec);
      }
    });

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const line = rawLine.trim();

      // Empty line
      if (!line) {
        flushList();
        continue;
      }

      // Divider line
      if (line === '---' || line === '***') {
        flushList();
        elements.push({ type: 'divider' });
        continue;
      }

      // Check if this line corresponds to a Table of Contents section
      const matchedSec =
        sectionMap.get(line) ||
        sectionMap.get(line.replace(/[:：?؟]+$/, '').trim()) ||
        sections.find(
          (s) =>
            s.raw === line ||
            line.includes(s.title) ||
            line.replace(/^#{2,3}\s+/, '').replace(/[:：]+$/, '').trim() === s.title
        );

      if (matchedSec && (line.startsWith('#') || line.endsWith(':') || line.endsWith('?') || line.endsWith('؟') || /^\d+\.\s+/.test(line))) {
        flushList();
        elements.push({
          type: 'heading',
          id: matchedSec.id,
          level: matchedSec.level || 2,
          text: matchedSec.fullTitle || matchedSec.title || line,
        });
        continue;
      }

      // Markdown heading not in section index
      const mdHeadingMatch = line.match(/^(#{2,3})\s+(.+)$/);
      if (mdHeadingMatch) {
        flushList();
        elements.push({
          type: 'heading',
          level: mdHeadingMatch[1].length === 2 ? 2 : 3,
          text: mdHeadingMatch[2],
        });
        continue;
      }

      // Markdown Table: lines containing '|' followed by a delimiter row
      if (line.includes('|')) {
        const nextLine = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
        const isDelimiter = /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(nextLine);

        if (isDelimiter) {
          flushList();

          const stripTableEmojis = (str) =>
            str.replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '').trim();

          const splitRow = (row) => {
            const cells = row.split('|').map((c) => stripTableEmojis(c.trim()));
            if (cells.length > 0 && cells[0] === '') cells.shift();
            if (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();
            return cells;
          };

          const headerCells = splitRow(line);
          const delimiterCells = splitRow(nextLine);
          const alignments = delimiterCells.map((c) => {
            const hasLeft = c.startsWith(':');
            const hasRight = c.endsWith(':');
            if (hasLeft && hasRight) return 'center';
            if (isRTL) {
              // In RTL, standard alignment (:--- or ---) should align to the right (text-start)
              if (hasRight && !hasLeft) return 'left';
              return 'right';
            } else {
              if (hasRight && !hasLeft) return 'right';
              return 'left';
            }
          });

          i++; // Skip delimiter row

          const rows = [];
          while (i + 1 < lines.length) {
            const rowLine = lines[i + 1].trim();
            if (!rowLine || !rowLine.includes('|')) break;
            if (rowLine.startsWith('#') || rowLine === '---' || rowLine === '***') break;

            i++;
            rows.push(splitRow(rowLine));
          }

          elements.push({
            type: 'table',
            headers: headerCells,
            rows,
            alignments,
          });
          continue;
        }
      }

      // Markdown Image: ![Alt text](url)
      const imgMatch = line.match(/^!\[([^\]]*)\]\(([^\)]+)\)$/);
      if (imgMatch) {
        const imgSrc = (imgMatch[2] || '').trim();
        if (/^(https?:\/\/|\/(?!\/))/i.test(imgSrc)) {
          flushList();
          elements.push({
            type: 'image',
            alt: imgMatch[1],
            src: imgSrc,
          });
        }
        continue;
      }

      // Markdown Blockquotes & GitHub Alerts (`> [!WARNING]`, `> ...`)
      if (line.startsWith('>')) {
        flushList();
        const quoteLines = [];
        let variant = 'note';
        const firstLineText = line.replace(/^>\s?/, '').trim();

        const alertMatch = firstLineText.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
        if (alertMatch) {
          variant = alertMatch[1].toLowerCase();
          if (alertMatch[2]) quoteLines.push(alertMatch[2].trim());
        } else if (firstLineText) {
          quoteLines.push(firstLineText);
        }

        while (i + 1 < lines.length) {
          const nextTrimmed = lines[i + 1].trim();
          if (!nextTrimmed.startsWith('>')) break;
          i++;
          const stripped = nextTrimmed.replace(/^>\s?/, '').trim();
          if (stripped) quoteLines.push(stripped);
        }

        if (!alertMatch && quoteLines.length === 1 && /^\*["«“]/.test(quoteLines[0])) {
          variant = 'quote';
        }

        if (quoteLines.length > 0) {
          elements.push({
            type: 'callout',
            variant,
            lines: quoteLines,
          });
        }
        continue;
      }

      // Single-line legacy Callout / Note / Tip (lines with 💡, ملاحظة مهمة, نقطة مهمة, Important Note, etc.)
      const isCallout =
        /^(?:💡|ملاحظة مهمة|نقطة مهمة|تنبيه هام|تنويه|ملحوظة|Important Note|Note:|Tip:|Warning:)/i.test(line);
      if (isCallout) {
        flushList();
        const isWarn = /^(?:تنبيه هام|Warning:)/i.test(line);
        const cleaned = line.replace(
          /^(?:💡|ملاحظة مهمة|نقطة مهمة|تنبيه هام|تنويه|ملحوظة|Important Note|Note:|Tip:|Warning:)[:\s]*/i,
          ''
        );
        elements.push({
          type: 'callout',
          variant: isWarn ? 'warning' : 'note',
          lines: [cleaned].filter(Boolean),
        });
        continue;
      }

      // Bullet List Item (starts with • or - or *)
      if (line.startsWith('•') || line.startsWith('- ') || line.startsWith('* ')) {
        const itemText = line.replace(/^[•\-\*]\s*/, '').trim();
        if (!currentList || currentList.type !== 'bullet') {
          flushList();
          currentList = { type: 'bullet', items: [] };
        }
        currentList.items.push(itemText);
        continue;
      }

      // Numbered List Item (starts with "1. ", "2. ", etc.)
      const numMatch = line.match(/^(\d+)\.\s+(.+)$/);
      if (numMatch) {
        const itemText = numMatch[2].trim();
        if (!currentList || currentList.type !== 'number') {
          flushList();
          currentList = { type: 'number', items: [] };
        }
        currentList.items.push({ num: numMatch[1], text: itemText });
        continue;
      }

      // Q&A pair line (س: / ج: or Q: / A:)
      const qaMatch = line.match(/^(?:س|Q):\s*(.+)$/i);
      if (qaMatch) {
        flushList();
        // Look ahead for answer
        let answerText = '';
        if (i + 1 < lines.length && /^(?:ج|A):\s*/i.test(lines[i + 1].trim())) {
          answerText = lines[i + 1].trim().replace(/^(?:ج|A):\s*/i, '');
          i++; // skip next line
        }
        elements.push({
          type: 'qa',
          question: qaMatch[1].trim(),
          answer: answerText,
        });
        continue;
      }

      // Regular paragraph
      flushList();
      elements.push({
        type: 'paragraph',
        text: line,
      });
    }

    flushList();
    return elements;
  }, [content, sections]);

  // Detect if the content itself already contains an FAQ section
  const hasInTextFaq = useMemo(() => {
    if (!content) return false;
    return (
      /(?:الأسئلة الشائعة|الأسئلة المتكررة|Frequently Asked Questions|FAQ)/i.test(content) ||
      /(?:س|Q):\s*[^\n]+/i.test(content)
    );
  }, [content]);

  return (
    <div className="bg-white rounded-[6px] border border-[#032C48]/10 shadow-xs p-6 sm:p-9 lg:p-10 space-y-8">
      {/* ─────────────────────────────────────────────────────────────
          1. Editorial Meta Bar (Reading time, Date, Share)
         ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#032C48]/10 text-xs text-[#032C48]/70">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
            <span>
              {readTimeMinutes} {isRTL ? "دقائق قراءة" : "min read"}
            </span>
          </span>

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-[#032C48]/50 shrink-0" />
              <span>{formattedDate}</span>
            </span>
          )}
        </div>

        {/* Share / Copy Link Button */}
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-[#032C48]/5 hover:bg-[#032C48]/10 text-[#032C48] font-semibold transition-colors"
          title={isRTL ? "نسخ رابط المقال" : "Copy article link"}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">{isRTL ? "تم النسخ" : "Copied"}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#F15F22]" />
              <span>{isRTL ? "مشاركة" : "Share"}</span>
            </>
          )}
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. Rendered Body Content (Minimal & Clean Typography)
         ───────────────────────────────────────────────────────────── */}
      <div className="text-[15px] sm:text-[16px] lg:text-[17px] text-[#032C48]/90 leading-[1.85] sm:leading-[1.9] space-y-5 font-normal">
        {parsedElements.map((el, index) => {
          // A. Headings
          if (el.type === 'heading') {
            const isH2 = el.level === 2;
            return (
              <div
                key={index}
                id={el.id}
                className={`scroll-mt-28 ${isH2 ? 'pt-6 pb-2' : 'pt-4 pb-1'}`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`w-1.5 ${
                      isH2 ? 'h-5 mt-[4px] sm:mt-[7px]' : 'h-4 mt-[4px] sm:mt-[6px]'
                    } bg-[#F15F22] rounded-full shrink-0`}
                  />
                  {isH2 ? (
                    <h2 className="text-lg sm:text-xl lg:text-[22px] font-bold text-[#032C48] leading-normal sm:leading-relaxed tracking-tight">
                      {renderFormattedText(el.text)}
                    </h2>
                  ) : (
                    <h3 className="text-base sm:text-lg font-bold text-[#032C48] leading-normal sm:leading-relaxed">
                      {renderFormattedText(el.text)}
                    </h3>
                  )}
                </div>
              </div>
            );
          }

          // B. Dividers
          if (el.type === 'divider') {
            return (
              <hr
                key={index}
                className="border-t border-[#032C48]/10 my-6"
              />
            );
          }

          // Real Responsive Table
          if (el.type === 'table') {
            return (
              <div
                key={index}
                dir={isRTL ? 'rtl' : 'ltr'}
                className="my-6 rounded-[6px] border border-[#032C48]/15 bg-white shadow-xs overflow-hidden"
              >
                <div
                  dir={isRTL ? 'rtl' : 'ltr'}
                  className="overflow-x-auto w-full"
                >
                  <table
                    dir={isRTL ? 'rtl' : 'ltr'}
                    className={`w-full border-collapse text-xs sm:text-sm ${
                      isRTL ? 'text-right' : 'text-left'
                    }`}
                    style={{ unicodeBidi: 'plaintext' }}
                  >
                    <thead>
                      <tr className="bg-[#032C48] text-white border-b border-[#032C48]/20">
                        {el.headers.map((h, hIdx) => {
                          const align = el.alignments?.[hIdx] || (isRTL ? 'right' : 'left');
                          return (
                            <th
                              key={hIdx}
                              dir={isRTL ? 'rtl' : 'ltr'}
                              className={`py-3.5 px-4 font-bold tracking-tight min-w-[130px] sm:min-w-[145px] whitespace-normal ${
                                align === 'center' ? 'text-center' : isRTL ? 'text-right' : 'text-left'
                              }`}
                              style={{ textAlign: align, unicodeBidi: 'plaintext' }}
                            >
                              {renderFormattedText(h)}
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#032C48]/10">
                      {el.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={`transition-colors ${
                            rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFB]'
                          } hover:bg-[#F15F22]/5`}
                        >
                          {row.map((cell, cIdx) => {
                            const align = el.alignments?.[cIdx] || (isRTL ? 'right' : 'left');
                            return (
                              <td
                                key={cIdx}
                                dir={isRTL ? 'rtl' : 'ltr'}
                                className={`py-3.5 px-4 text-[#032C48]/85 leading-relaxed font-normal align-top min-w-[130px] sm:min-w-[145px] ${
                                  align === 'center' ? 'text-center' : isRTL ? 'text-right' : 'text-left'
                                }`}
                                style={{ textAlign: align, unicodeBidi: 'plaintext' }}
                              >
                                {renderFormattedText(cell)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div
                  dir={isRTL ? 'rtl' : 'ltr'}
                  className="sm:hidden px-3 py-1.5 bg-[#F8FAFB] border-t border-[#032C48]/10 text-[10px] text-[#032C48]/50 flex items-center justify-end gap-1"
                >
                  <span>{isRTL ? "اسحب أفقياً لعرض باقي الجدول ←" : "Swipe horizontally to view full table →"}</span>
                </div>
              </div>
            );
          }

          // C. Bullet Lists
          if (el.type === 'bullet') {
            return (
              <ul key={index} className="space-y-2.5 my-3.5 ps-1 sm:ps-2">
                {el.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22] mt-2.5 shrink-0" />
                    <span className="leading-relaxed flex-1">
                      {renderFormattedText(item)}
                    </span>
                  </li>
                ))}
              </ul>
            );
          }

          // D. Numbered Lists
          if (el.type === 'number') {
            return (
              <ol key={index} className="space-y-3 my-3.5 ps-1 sm:ps-2">
                {el.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-[4px] bg-[#032C48]/10 text-[#032C48] text-[11px] font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                      {item.num}
                    </span>
                    <span className="leading-relaxed flex-1">
                      {renderFormattedText(item.text)}
                    </span>
                  </li>
                ))}
              </ol>
            );
          }

          // E. Callouts / Notes / Warnings / Legal Blockquotes
          if (el.type === 'callout') {
            const calloutLines = el.lines && el.lines.length ? el.lines : (el.text ? [el.text] : []);
            const variant = el.variant || 'note';

            if (variant === 'quote') {
              return (
                <blockquote
                  key={index}
                  className="bg-[#F8FAFB] border-s-3 border-[#032C48]/40 p-4 sm:p-5 rounded-[5px] my-5 text-sm sm:text-base text-[#032C48]/90 leading-relaxed space-y-2 shadow-2xs"
                >
                  {calloutLines.map((qLine, qIdx) => (
                    <p key={qIdx}>{renderFormattedText(qLine)}</p>
                  ))}
                </blockquote>
              );
            }

            const isWarning = variant === 'warning' || variant === 'caution';
            const isImportant = variant === 'important';
            const boxClass = isWarning
              ? 'bg-[#FEF2F2] border-s-3 border-[#DC2626] p-4.5 rounded-[5px] my-5 space-y-2 shadow-2xs'
              : 'bg-[#FFF9F5] border-s-3 border-[#F15F22] p-4.5 rounded-[5px] my-5 space-y-2 shadow-2xs';
            const headerClass = isWarning
              ? 'flex items-center gap-2 text-xs font-bold text-[#DC2626]'
              : 'flex items-center gap-2 text-xs font-bold text-[#F15F22]';
            const label = isWarning
              ? (isRTL ? 'تحذير هام' : 'Warning')
              : isImportant
                ? (isRTL ? 'تنبيه هام' : 'Important')
                : variant === 'tip'
                  ? (isRTL ? 'نصيحة عملية' : 'Tip')
                  : (isRTL ? 'ملاحظة هامة' : 'Important Note');

            return (
              <div key={index} className={boxClass}>
                <div className={headerClass}>
                  {isWarning || isImportant ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <Lightbulb className="w-4 h-4 shrink-0" />
                  )}
                  <span>{label}</span>
                </div>
                <div className="space-y-1.5 text-xs sm:text-sm text-[#032C48]/85 leading-relaxed">
                  {calloutLines.map((qLine, qIdx) => {
                    const bulletMatch = qLine.match(/^[•\-\*]\s+(.+)$/);
                    if (bulletMatch) {
                      return (
                        <div key={qIdx} className="flex items-start gap-2.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${
                              isWarning ? 'bg-[#DC2626]' : 'bg-[#F15F22]'
                            }`}
                          />
                          <span className="flex-1">{renderFormattedText(bulletMatch[1])}</span>
                        </div>
                      );
                    }
                    return <p key={qIdx}>{renderFormattedText(qLine)}</p>;
                  })}
                </div>
              </div>
            );
          }

          // F. Q&A pairs in text (Kept directly on body, no cards)
          if (el.type === 'qa') {
            return (
              <div key={index} className="space-y-2 my-5">
                <h3 className="font-bold text-[15px] sm:text-[17px] text-[#032C48] leading-snug">
                  {el.question}
                </h3>
                {el.answer && (
                  <p className="text-[14px] sm:text-[16px] text-[#032C48]/85 leading-relaxed sm:leading-loose">
                    {renderFormattedText(el.answer)}
                  </p>
                )}
              </div>
            );
          }

          // Image Blocks
          if (el.type === 'image') {
            return (
              <figure key={index} className="my-6 space-y-2">
                <div className="rounded-[6px] overflow-hidden border border-[#032C48]/15 bg-[#F8FAFB] shadow-xs">
                  <img
                    src={getOptimizedImageUrl(el.src, { variant: 'full', width: 960 })}
                    alt={el.alt}
                    className="w-full h-auto object-contain max-h-[750px] mx-auto block"
                    loading="lazy"
                  />
                </div>
                {el.alt && (
                  <figcaption className="text-center text-xs text-[#032C48]/60 font-medium pt-1">
                    {el.alt}
                  </figcaption>
                )}
              </figure>
            );
          }

          // G. Paragraphs
          return (
            <p key={index} className="leading-relaxed sm:leading-loose">
              {renderFormattedText(el.text)}
            </p>
          );
        })}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. Step-by-Step Guide (if present)
         ───────────────────────────────────────────────────────────── */}
      {steps && steps.length > 0 && (
        <section id="sec-steps" className="scroll-mt-28 pt-8 border-t border-[#032C48]/10 space-y-6">
          <div className="flex items-start gap-2.5 pb-2">
            <span className="w-1.5 h-5 mt-[4px] sm:mt-[5px] bg-[#F15F22] rounded-full shrink-0" />
            <h2 className="text-lg sm:text-xl font-bold text-[#032C48]">
              {isRTL ? "دليل الخطوات التوضيحي:" : "Step-by-Step Guide:"}
            </h2>
          </div>

          <div className="space-y-4">
            {steps.map((s, index) => (
              <div
                key={index}
                className="bg-[#F8FAFB] rounded-[5px] border border-[#032C48]/10 p-5 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-[4px] bg-[#032C48] text-white flex items-center justify-center font-bold text-xs shrink-0 tabular-nums">
                    {s.step || index + 1}
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-[#032C48]">
                    {!isRTL ? (s.title_en || s.titleEn || s.title) : (s.title_ar || s.title)}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed ps-9">
                  {!isRTL ? (s.description_en || s.descriptionEn || s.description) : (s.description_ar || s.description)}
                </p>

                {s.image && (
                  <div className="rounded-[5px] overflow-hidden border border-[#032C48]/10 bg-white p-2 max-w-xl mx-auto shadow-2xs">
                    <img
                      src={getOptimizedImageUrl(s.image, { variant: 'full', width: 960 })}
                      alt={s.title || "Step Image"}
                      className="w-full h-auto object-contain max-h-[420px] rounded-[3px]"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          4. Structured FAQs (Kept directly on the body, clean editorial, no cards)
         ───────────────────────────────────────────────────────────── */}
      {!hasInTextFaq && faqs && faqs.length > 0 && (
        <section id="sec-faqs" className="scroll-mt-28 pt-8 border-t border-[#032C48]/10 space-y-6">
          <div className="flex items-start gap-2.5 pb-2">
            <span className="w-1.5 h-5 mt-[4px] sm:mt-[5px] bg-[#F15F22] rounded-full shrink-0" />
            <h2 className="text-lg sm:text-xl font-bold text-[#032C48]">
              {isRTL ? "الأسئلة الشائعة والأجوبة القانونية" : "Frequently Asked Questions"}
            </h2>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, idx) => {
              const qText = !isRTL ? (faq.question_en || faq.question || faq.q) : (faq.question || faq.q);
              const aText = !isRTL ? (faq.answer_en || faq.answer || faq.a) : (faq.answer || faq.a);

              return (
                <div key={idx} className="space-y-2">
                  <h3 className="font-bold text-base sm:text-[17px] text-[#032C48] leading-snug">
                    {qText}
                  </h3>
                  <div className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed sm:leading-loose">
                    {renderFormattedText(aText)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          4.5. High-Intent In-Article Conversion Card (Topic-Routed)
         ───────────────────────────────────────────────────────────── */}
      {articleCluster && (
        <div className="hidden lg:block my-8 p-6 sm:p-7 bg-[#032C48] text-white rounded-2xl relative overflow-hidden shadow-md">
          <div className="relative z-10 space-y-4">
            <h3 className={`text-lg sm:text-xl font-bold text-white leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? articleCluster.ctaHeadingAr : articleCluster.ctaHeadingEn}
            </h3>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl">
              {isRTL ? articleCluster.ctaDescAr : articleCluster.ctaDescEn}
            </p>

            <div className="pt-2 grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
              <Link
                to={`/${currentLang}/${articleCluster.hubPath}/`}
                onClick={() =>
                  trackEvent('service_cta_click', {
                    placement: 'in_article_banner',
                    service: articleCluster.serviceParam,
                    article_slug: articleSlug || String(articleId || ''),
                    lang: currentLang,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-xs shadow-sm transition-colors text-center whitespace-nowrap"
              >
                <span>{isRTL ? articleCluster.hubBtnAr : articleCluster.hubBtnEn}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </Link>

              <Link
                to={`/${currentLang}/contact/?service=${articleCluster.serviceParam}`}
                onClick={() =>
                  trackEvent('service_cta_click', {
                    placement: 'in_article_contact',
                    service: articleCluster.serviceParam,
                    article_slug: articleSlug || String(articleId || ''),
                    lang: currentLang,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs transition-colors text-center whitespace-nowrap"
              >
                <span>{isRTL ? "تقييم مجاني لملفك" : "Free Case Check"}</span>
              </Link>

              <a
                href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                  isRTL ? articleCluster.waMessageAr : articleCluster.waMessageEn
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackWhatsAppClick();
                  trackEvent('article_whatsapp_click', {
                    placement: 'in_article_banner',
                    service: articleCluster.serviceParam,
                    article_slug: articleSlug || String(articleId || ''),
                    lang: currentLang,
                  });
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors text-center whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>{isRTL ? articleCluster.waBtnAr : articleCluster.waBtnEn}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. Minimal Legal Disclaimer
         ───────────────────────────────────────────────────────────── */}
      <div className="pt-6 border-t border-[#032C48]/10 flex items-start gap-2 text-[11px] text-[#032C48]/60 leading-relaxed">
        <AlertCircle className="w-3.5 h-3.5 text-[#032C48]/40 shrink-0 mt-0.5" />
        <p>
          {isRTL
            ? "تنويه: جميع المعلومات الواردة في هذا المقال هي لأغراض إرشادية وتخضع للمستجدات واللوائح الصادرة عن وزارة الهجرة والجهات الرسمية في إسبانيا."
            : "Disclaimer: All information provided in this article is for informational guidance and subject to official regulations published by the Spanish Ministry of Migration."}
        </p>
      </div>
    </div>
  );
}
