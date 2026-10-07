/**
 * Helper to extract meaningful, high-level sections from article content.
 * Filters out minor list items, directory listings, city names, and intro clauses
 * to produce a clean, minimal, and scannable Table of Contents (Index).
 */
export function extractArticleSections(content, steps = [], faqs = [], isRTL = true) {
  const sections = [];
  if (!content) return sections;

  const lines = content.split('\n');
  let secIndex = 1;

  // Helper: check if a line is an intro clause, conditional or sentence fragment
  const isExcludedClause = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return true;

    // Sentence beginnings that are NOT headings
    if (
      /^(?:في حال|إذا|لو|يتم|تم|نود|يمكنكم|بحيث|حيث|وفقاً|وفقا|بناءً|بناء|من خلال|عبر|عندما|حين|بما أن|كما أن|على سبيل|أما|لكن|ولكن|الجدير بالذكر|وفي هذا الصدد|If|When|In case|As|Because|Since|According to|Note that|Please note|Applicants fall|Applicants must|It should be)/i.test(
        trimmed
      )
    ) {
      return true;
    }

    // Ends with intro words or grammatical connectors
    if (
      /(?:التالي|التالية|الآتي|ما يلي|فيما يلي|أدناه|فئتين|خيارين|الذين|التي|بهدف|منها|وهي|وهما|أنه|أن|إلى|في|عبر|بما يلي|categories|criteria|options|ways|routes|pathways|types|conditions|steps|following|below|as follows|such as|namely|which|who|that)$/i.test(
        trimmed
      )
    ) {
      return true;
    }

    return false;
  };

  // Helper: check if line is an FAQ question/answer marker
  const isFaqLine = (text) => {
    return /^(?:س|ج|Q|A)[:\s]/i.test(text.trim());
  };

  // Helper: check if line is a sub-item like "أ.", "ب.", "A.", "B."
  const isSubBullet = (text) => {
    return /^[أ-يA-Za-z]\.\s+/.test(text.trim());
  };

  // Helper: check if line is part of a numbered list (procedure / steps)
  const isNumberedListItem = (lineIndex) => {
    const curLine = lines[lineIndex].trim();
    const curMatch = curLine.match(/^(\d+)\.\s+/);
    if (!curMatch) return false;
    const curNum = parseInt(curMatch[1], 10);

    // If curNum > 1, check backward
    if (curNum > 1) {
      for (let j = lineIndex - 1; j >= Math.max(0, lineIndex - 6); j--) {
        const prevLine = lines[j].trim();
        if (prevLine) {
          const prevMatch = prevLine.match(/^(\d+)\.\s+/);
          if (prevMatch && parseInt(prevMatch[1], 10) === curNum - 1) {
            return true;
          }
          if (prevLine.endsWith(':')) break;
        }
      }
    }

    // Check forward: if subsequent item is curNum + 1 within 4 lines
    for (let j = lineIndex + 1; j < Math.min(lines.length, lineIndex + 6); j++) {
      const nextLine = lines[j].trim();
      if (nextLine) {
        const nextMatch = nextLine.match(/^(\d+)\.\s+/);
        if (nextMatch && parseInt(nextMatch[1], 10) === curNum + 1) {
          if (j - lineIndex <= 3) return true;
        }
        break;
      }
    }
    return false;
  };

  // Check if article uses explicit markdown headings (## or ###)
  const hasExplicitMdHeadings = lines.some((l) => /^(?:#{2,3})\s+/.test(l.trim()));
  let hasFaqInContent = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (isFaqLine(line)) {
      hasFaqInContent = true;
      continue;
    }

    if (isSubBullet(line)) continue;

    // 1. Markdown headings: ## or ###
    const mdMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (mdMatch) {
      const rawTitle = mdMatch[2].trim();
      const titleCandidate = rawTitle
        .replace(/^[\d\.\-\s]+/, '')
        .replace(/[:：]+$/, '')
        .trim();

      const isFaqHeading = /^(?:الأسئلة الشائعة|الأسئلة المتكررة|Frequently Asked Questions|FAQ)/i.test(titleCandidate);

      if (isFaqHeading) {
        hasFaqInContent = true;
        sections.push({
          id: 'sec-faqs',
          raw: line,
          title: isRTL ? 'الأسئلة الشائعة' : 'Frequently Asked Questions',
          fullTitle: rawTitle,
          level: 2,
        });
        continue;
      }

      if (
        titleCandidate.length >= 3 &&
        titleCandidate.length <= 110
      ) {
        sections.push({
          id: `sec-${secIndex++}`,
          raw: line,
          title: titleCandidate,
          fullTitle: rawTitle,
          level: mdMatch[1].length === 2 ? 2 : 3,
        });
        continue;
      }
    }

    // If explicit markdown headings are present in the article, skip heuristic rules
    if (hasExplicitMdHeadings) continue;

    // 2. Numbered major headings (e.g., "1. Updated 2026...", "1. شرط الدخل...")
    const numberedMatch = line.match(/^(\d+)\.\s+([^:.]+)(?:[:.]|$)/);
    if (numberedMatch && !isNumberedListItem(i)) {
      const titleCandidate = numberedMatch[2].trim();
      if (
        titleCandidate.length >= 4 &&
        titleCandidate.length <= 75 &&
        !isExcludedClause(titleCandidate)
      ) {
        sections.push({
          id: `sec-${secIndex++}`,
          raw: line,
          title: titleCandidate,
          fullTitle: line.replace(/[:：]+$/, '').trim(),
          level: 2,
        });
        continue;
      }
    }

    // 3. Thematic heading lines ending with colon or question mark
    if (
      (line.endsWith(':') || line.endsWith('：') || line.endsWith('?') || line.endsWith('؟')) &&
      !line.startsWith('•') &&
      !line.startsWith('-') &&
      !line.startsWith('*')
    ) {
      const cleanTitle = line.replace(/[:：?؟]+$/, '').trim();

      // Skip numbered steps that end in colon
      if (/^\d+\./.test(cleanTitle) && isNumberedListItem(i)) continue;

      // Filter out city names or trivial short words in directory listings
      const isDirectorySubItem =
        /^(?:مدريد|برشلونة|مالقة|إشبيلية|غرناطة|فالنسيا|بلباو|أليكانتي|Madrid|Barcelona|Málaga|Seville|Granada|Valencia|Bilbao|Alicante)$/i.test(
          cleanTitle
        );

      // Filter out small callouts
      const isCallout =
        /^(?:نقطة مهمة|ملاحظة مهمة|تنبيه هام|تنويه|ملحوظة|💡|Important Note|Note|Warning|Tip)/i.test(
          cleanTitle
        );

      // Check if it's an FAQ header line
      if (
        /^(?:الأسئلة الشائعة|الأسئلة المتكررة|Frequently Asked Questions|FAQ)/i.test(cleanTitle)
      ) {
        hasFaqInContent = true;
        sections.push({
          id: 'sec-faqs',
          raw: line,
          title: isRTL ? 'الأسئلة الشائعة' : 'Frequently Asked Questions',
          fullTitle: cleanTitle,
          level: 2,
        });
        continue;
      }

      if (
        !isDirectorySubItem &&
        !isCallout &&
        !isExcludedClause(cleanTitle) &&
        cleanTitle.length >= 6 &&
        cleanTitle.length <= 75
      ) {
        sections.push({
          id: `sec-${secIndex++}`,
          raw: line,
          title: cleanTitle,
          fullTitle: cleanTitle,
          level: 2,
        });
        continue;
      }
    }
  }

  // Add Step-by-Step Guide section if steps array exists
  if (steps && steps.length > 0) {
    sections.push({
      id: 'sec-steps',
      raw: 'steps',
      title: isRTL ? 'دليل الخطوات التوضيحي' : 'Step-by-Step Guide',
      fullTitle: isRTL ? 'دليل الخطوات التوضيحي' : 'Step-by-Step Guide',
      level: 2,
    });
  }

  // Add FAQ section ONLY if not already present
  const alreadyHasFaq = sections.some(
    (s) => s.id === 'sec-faqs' || /أسئلة|Frequently Asked Questions|FAQ/i.test(s.title)
  );

  if (!alreadyHasFaq && (faqs && faqs.length > 0)) {
    sections.push({
      id: 'sec-faqs',
      raw: 'faqs',
      title: isRTL ? 'الأسئلة الشائعة' : 'Frequently Asked Questions',
      fullTitle: isRTL ? 'الأسئلة الشائعة' : 'Frequently Asked Questions',
      level: 2,
    });
  }

  // Deduplicate sections by ID and Title
  const uniqueSections = [];
  const seenIds = new Set();
  const seenTitles = new Set();

  for (const s of sections) {
    const norm = s.title.toLowerCase().trim();
    if (!seenIds.has(s.id) && !seenTitles.has(norm)) {
      seenIds.add(s.id);
      seenTitles.add(norm);
      uniqueSections.push(s);
    }
  }

  // Cap sections to at most 8 to maintain minimal sidebar scannability
  if (uniqueSections.length > 8) {
    return uniqueSections.slice(0, 8);
  }

  return uniqueSections;
}
