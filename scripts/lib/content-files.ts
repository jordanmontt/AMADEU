/**
 * Serializes content entries the way the content collections read them: YAML files for
 * data entries, Markdown with YAML frontmatter for texts.
 */
import { stringify } from 'yaml';

const OPTIONS = { lineWidth: 0 } as const;

export function yamlEntry(data: Record<string, unknown>): string {
  return stringify(data, OPTIONS);
}

export function markdownEntry(data: Record<string, unknown>, body: string): string {
  return `---\n${stringify(data, OPTIONS)}---\n${body}`;
}
