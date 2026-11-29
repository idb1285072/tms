export interface TableValidationResult {
  valid: boolean;
  passedChecks: string[];
  issues: string[];
}

const REQUIRED_TAGS = ['table', 'tr'] as const;

function countTagMatches(html: string, tag: string): { open: number; close: number } {
  const openMatches = html.match(new RegExp(`<${tag}(?:\\s[^>]*)?>`, 'gi')) ?? [];
  const closeMatches = html.match(new RegExp(`</${tag}>`, 'gi')) ?? [];
  return { open: openMatches.length, close: closeMatches.length };
}

/**
 * Validates HSC ICT HTML table exercises for required structure, balanced tags,
 * header/data cells, and valid colspan/rowspan usage.
 */
export function validateHscHtmlTable(html: string): TableValidationResult {
  const passedChecks: string[] = [];
  const issues: string[] = [];

  for (const tag of REQUIRED_TAGS) {
    const { open, close } = countTagMatches(html, tag);
    if (open === 0) {
      issues.push(`Missing <${tag}> tag.`);
    } else if (open !== close) {
      issues.push(`Unbalanced <${tag}> tags (${String(open)} opening, ${String(close)} closing).`);
    } else {
      passedChecks.push(`Balanced <${tag}> (${String(open)})`);
    }
  }

  const th = countTagMatches(html, 'th');
  const td = countTagMatches(html, 'td');

  if (th.open === 0 && td.open === 0) {
    issues.push('Add at least one <th> or <td> cell inside <tr>.');
  } else {
    if (th.open !== th.close) {
      issues.push(`Unbalanced <th> tags (${String(th.open)} opening, ${String(th.close)} closing).`);
    } else if (th.open > 0) {
      passedChecks.push(`Balanced <th> (${String(th.open)})`);
    }

    if (td.open !== td.close) {
      issues.push(`Unbalanced <td> tags (${String(td.open)} opening, ${String(td.close)} closing).`);
    } else if (td.open > 0) {
      passedChecks.push(`Balanced <td> (${String(td.open)})`);
    }
  }

  const spanMatches = html.match(/\b(colspan|rowspan)\s*=\s*["']?(\d+)["']?/gi) ?? [];
  for (const attr of spanMatches) {
    const numMatch = attr.match(/\d+/);
    const spanValue = numMatch ? Number.parseInt(numMatch[0], 10) : 0;
    if (spanValue < 1) {
      issues.push(`Invalid span attribute "${attr}" (must be >= 1).`);
    } else {
      passedChecks.push(`Valid ${attr}`);
    }
  }

  return {
    valid: issues.length === 0,
    passedChecks,
    issues,
  };
}
