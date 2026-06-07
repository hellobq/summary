import { promises as fs } from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const contentDir = path.join(rootDir, 'content');
const postsDir = path.join(rootDir, 'docs', 'posts');
const firstHeadingPattern = /^#\s+(.+)$/m;

async function collectMarkdownFiles(dir, currentDir = '') {
  const entries = await fs.readdir(path.join(dir, currentDir), { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      // Skip files or directories starting with '_' (drafts)
      if (entry.name.startsWith('_')) {
        return [];
      }

      const relativePath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        return collectMarkdownFiles(dir, relativePath);
      }

      return entry.isFile() && entry.name.endsWith('.md') ? [relativePath] : [];
    })
  );

  return files
    .flat()
    .sort((a, b) => a.localeCompare(b));
}

function normalizePath(filePath) {
  return filePath.replace(/\\/g, '/');
}

function toTitle(fileName, content) {
  const heading = content.match(firstHeadingPattern)?.[1]?.trim();
  if (heading) {
    return heading;
  }

  return fileName
    .replace(/\.md$/i, '')
    .split(/[-_]/)
    .filter(Boolean)
    .map((segment) => segment[0].toUpperCase() + segment.slice(1))
    .join(' ');
}

function toDescription(content) {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && line !== '---');

  return (lines[0] ?? '基于 content 目录 Markdown 自动同步生成的博客文章。').slice(0, 120);
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

const markdownFiles = await collectMarkdownFiles(contentDir);

await fs.rm(postsDir, { recursive: true, force: true });
await fs.mkdir(postsDir, { recursive: true });

const posts = [];

for (const relativePath of markdownFiles) {
  const normalizedPath = normalizePath(relativePath);
  const sourcePath = path.join(contentDir, relativePath);
  const content = await fs.readFile(sourcePath, 'utf8');
  const stats = await fs.stat(sourcePath);
  const slug = normalizedPath.replace(/\.md$/i, '');
  const title = toTitle(path.basename(relativePath), content);
  const description = toDescription(content);
  const date = formatDate(stats.mtime);
  const outputPath = path.join(postsDir, relativePath);

  const output = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `date: ${date}`,
    `description: ${JSON.stringify(description)}`,
    'sidebar: false',
    'outline: deep',
    '---',
    '',
    content.trim(),
    '',
  ].join('\n');

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, output, 'utf8');

  posts.push({
    slug,
    title,
    description,
    date,
    relativePath: normalizedPath,
  });
}

posts.sort((a, b) => b.date.localeCompare(a.date));

const indexContent = [
  '---',
  'title: 文章列表',
  'description: content 目录 Markdown 自动同步生成的文章列表。',
  'sidebar: false',
  '---',
  '',
  '# 文章列表',
  '',
  ...posts.flatMap((post) => [
    `## [${post.title}](/posts/${post.slug})`,
    '',
    `- 发布时间：${post.date}`,
    `- 路径：${post.relativePath}`,
    `- 摘要：${post.description}`,
    '',
  ]),
].join('\n');

await fs.writeFile(path.join(postsDir, 'index.md'), indexContent, 'utf8');

console.log(`Synced ${posts.length} markdown file(s) into docs/posts.`);
