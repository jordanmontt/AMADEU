/**
 * Serializes content entries the way the content collections read them: YAML files for
 * data entries, Markdown with YAML frontmatter for texts.
 */
import { type SchemaOptions, type ToStringOptions, stringify } from 'yaml';

/**
 * Astro reads YAML with timestamps (`parseYaml` in `@astrojs/internal-helpers`): writing with
 * them too makes `stringify` quote a text such as `1981-07-31`, which Astro would read as a date.
 */
const OPTIONS: SchemaOptions & ToStringOptions = {
  lineWidth: 0,
  customTags: ['timestamp'],
  schema: 'core',
};

export function yamlEntry(data: Record<string, unknown>): string {
  return stringify(data, OPTIONS);
}

export function markdownEntry(data: Record<string, unknown>, body: string): string {
  return `---\n${stringify(data, OPTIONS)}---\n${body}`;
}
