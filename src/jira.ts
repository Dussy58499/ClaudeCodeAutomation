import axios, { AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

// ---------- Types ----------

export interface AdfNode {
  type: string;
  text?: string;
  attrs?: Record<string, any>;
  content?: AdfNode[];
  marks?: unknown[];
  version?: number;
}

export interface JiraIssue {
  key: string;
  fields: {
    summary: string;
    description: AdfNode | null;
    labels: string[];
    status: { name: string };
  };
}

// ---------- Client ----------

let client: AxiosInstance | undefined;

function getClient(): AxiosInstance {
  if (client) return client;

  const baseUrl = process.env.JIRA_BASE_URL;
  const email = process.env.JIRA_EMAIL;
  const token = process.env.JIRA_API_TOKEN;

  const missing = [
    !baseUrl && 'JIRA_BASE_URL',
    !email && 'JIRA_EMAIL',
    !token && 'JIRA_API_TOKEN',
  ].filter(Boolean);
  if (missing.length) {
    throw new Error(`Missing environment variables in .env: ${missing.join(', ')}`);
  }

  const auth = Buffer.from(`${email}:${token}`).toString('base64');

  client = axios.create({
    baseURL: `${baseUrl!.replace(/\/+$/, '')}/rest/api/3`,
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    timeout: 30_000,
  });

  client.interceptors.request.use((config) => {
    console.log(`[Jira] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  });
  client.interceptors.response.use((response) => {
    console.log(
      `[Jira] ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`,
    );
    return response;
  });

  return client;
}

/** Converts any thrown value into a readable Error (never leaks credentials). */
function toError(action: string, err: unknown): Error {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const data = err.response?.data as
      | { errorMessages?: string[]; errors?: Record<string, string> }
      | undefined;
    const details = [...(data?.errorMessages ?? []), ...Object.values(data?.errors ?? {})].join('; ');
    const msg = `${action} failed${status ? ` (HTTP ${status})` : ''}: ${details || err.message}`;
    console.error(`[Jira] ${msg}`);
    return new Error(msg);
  }
  const msg = `${action} failed: ${err instanceof Error ? err.message : String(err)}`;
  console.error(`[Jira] ${msg}`);
  return new Error(msg);
}

// ---------- ADF helpers ----------

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'blockquote',
  'codeBlock',
  'listItem',
  'bulletList',
  'orderedList',
  'rule',
  'panel',
  'table',
  'tableRow',
]);

function adfToText(node: AdfNode | null | undefined): string {
  if (!node) return '';

  switch (node.type) {
    case 'text':
      return node.text ?? '';
    case 'hardBreak':
      return '\n';
    case 'mention':
      return node.attrs?.text ?? '';
    case 'emoji':
      return node.attrs?.text ?? node.attrs?.shortName ?? '';
    case 'inlineCard':
      return node.attrs?.url ?? '';
    case 'rule':
      return '\n---\n';
  }

  const children = node.content ?? [];

  if (node.type === 'bulletList' || node.type === 'orderedList') {
    return (
      children
        .map((item, i) => {
          const prefix = node.type === 'orderedList' ? `${i + 1}. ` : '- ';
          return prefix + adfToText(item).trim();
        })
        .join('\n') + '\n'
    );
  }

  if (node.type === 'tableRow') {
    return children.map((cell) => adfToText(cell).trim()).join(' | ') + '\n';
  }

  const inner = children.map(adfToText).join('');
  return BLOCK_TYPES.has(node.type) && !inner.endsWith('\n') ? inner + '\n' : inner;
}

function paragraph(text: string): AdfNode {
  return { type: 'paragraph', content: text ? [{ type: 'text', text }] : [] };
}

// ---------- Public API ----------

/** Returns all issues in the project with status "To Do". */
export async function getToDoTasks(projectKey: string): Promise<JiraIssue[]> {
  const jql = `project = "${projectKey.replace(/"/g, '\\"')}" AND status = "To Do" ORDER BY created ASC`;
  const issues: JiraIssue[] = [];
  let nextPageToken: string | undefined;

  try {
    do {
      const { data } = await getClient().post('/search/jql', {
        jql,
        fields: ['summary', 'description', 'labels', 'status'],
        maxResults: 100,
        ...(nextPageToken && { nextPageToken }),
      });
      issues.push(...(data.issues as JiraIssue[]));
      nextPageToken = data.nextPageToken;
    } while (nextPageToken);

    console.log(`[Jira] Found ${issues.length} "To Do" issue(s) in ${projectKey}`);
    return issues;
  } catch (err) {
    throw toError(`getToDoTasks(${projectKey})`, err);
  }
}

/** Fetches an issue and returns its description as clean plain text. */
export async function getTaskDescription(issueKey: string): Promise<string> {
  try {
    const { data } = await getClient().get(`/issue/${encodeURIComponent(issueKey)}`, {
      params: { fields: 'description' },
    });
    return adfToText(data.fields.description).replace(/\n{3,}/g, '\n\n').trim();
  } catch (err) {
    throw toError(`getTaskDescription(${issueKey})`, err);
  }
}

/** Executes the transition with the given name (case-insensitive) on the issue. */
export async function moveTask(issueKey: string, transitionName: string): Promise<void> {
  try {
    const path = `/issue/${encodeURIComponent(issueKey)}/transitions`;
    const { data } = await getClient().get(path);
    const transitions = data.transitions as { id: string; name: string; to?: { name: string } }[];

    const match = transitions.find((t) => t.name.toLowerCase() === transitionName.toLowerCase());
    if (!match) {
      const available = transitions.map((t) => t.name).join(', ') || 'none';
      throw new Error(`Transition "${transitionName}" not found. Available: ${available}`);
    }

    await getClient().post(path, { transition: { id: match.id } });
    console.log(
      `[Jira] ${issueKey}: transition "${match.name}" (id ${match.id})` +
        (match.to ? ` -> status "${match.to.name}"` : '') +
        ' executed',
    );
  } catch (err) {
    throw toError(`moveTask(${issueKey}, ${transitionName})`, err);
  }
}

/** Appends text as a new paragraph at the end of the description, keeping existing content. */
export async function updateDescription(issueKey: string, appendText: string): Promise<void> {
  try {
    const path = `/issue/${encodeURIComponent(issueKey)}`;
    const { data } = await getClient().get(path, { params: { fields: 'description' } });
    const current = data.fields.description as AdfNode | null;

    const description: AdfNode = {
      type: 'doc',
      version: 1,
      content: [...(current?.content ?? []), paragraph(appendText)],
    };

    await getClient().put(path, { fields: { description } });
    console.log(`[Jira] ${issueKey}: description updated (appended ${appendText.length} chars)`);
  } catch (err) {
    throw toError(`updateDescription(${issueKey})`, err);
  }
}
