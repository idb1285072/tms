import { describe, expect, it } from 'vitest';
import {
  buildSandboxedSrcdoc,
  parseSandboxConsoleMessage,
} from '../src/labs/htmlSandboxRunner';
import { validateHscHtmlTable } from '../src/labs/htmlTableValidator';

describe('validateHscHtmlTable', () => {
  it('passes a valid HSC ICT table with colspan and balanced tags', () => {
    const html = `
      <table>
        <tr><th colspan="2">Student</th></tr>
        <tr><td>Name</td><td>Roll</td></tr>
      </table>
    `;
    const result = validateHscHtmlTable(html);
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.passedChecks.length).toBeGreaterThanOrEqual(4);
  });

  it('detects missing or unbalanced table tags', () => {
    const html = '<table><tr><td>Unclosed';
    const result = validateHscHtmlTable(html);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes('<table>'))).toBe(true);
    expect(result.issues.some((i) => i.includes('<tr>'))).toBe(true);
  });
});

describe('htmlSandboxRunner', () => {
  it('injects console interceptor into srcdoc and validates channelId messages', () => {
    const srcdoc = buildSandboxedSrcdoc('<p>Hi</p>', 'chan-42');
    expect(srcdoc).toContain('mc-html-sandbox');
    expect(srcdoc).toContain('<p>Hi</p>');

    const valid = parseSandboxConsoleMessage(
      { source: 'mc-html-sandbox', channelId: 'chan-42', level: 'log', message: 'hello' },
      'chan-42'
    );
    expect(valid).toEqual({
      source: 'mc-html-sandbox',
      channelId: 'chan-42',
      level: 'log',
      message: 'hello',
    });

    const wrongChannel = parseSandboxConsoleMessage(
      { source: 'mc-html-sandbox', channelId: 'chan-other', level: 'log', message: 'spoof' },
      'chan-42'
    );
    expect(wrongChannel).toBeNull();
  });
});
