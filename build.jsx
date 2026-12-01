import React from 'react';
import { renderToString } from 'react-dom/server';
import { build, context } from 'esbuild';
import { load } from 'cheerio/slim';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import App from './src/App.jsx';

const root = path.dirname(fileURLToPath(import.meta.url));
const { values } = parseArgs({ options: {
  outdir: { type: 'string', default: '.' },
  serve: { type: 'boolean', default: false },
  port: { type: 'string', default: '5173' },
} });
const output = path.resolve(root, values.outdir);
const read = file => readFile(path.join(root, file), 'utf8');
const readData = async name => JSON.parse(await read('content/' + name + '.json'));
const fullTitle = title => title + ' · 郝子鸣的学习档案';
const linkTo = ({ slug, title }) => ({ slug, title });

async function collectPages() {
  const [groups, guide, shelves] = await Promise.all([
    readData('curriculum'), readData('guide'), readData('collection'),
  ]);
  const pages = [];
  function add(file, title, view, props = {}) {
    pages.push({ file, title: fullTitle(title), page: { view, props } });
  }
  const subjects = groups.map(({ courses, ...subject }) => subject);
  add('index.html', '首页', 'home', { subjects });
  add('courses.html', '课程目录', 'curriculum', { groups: groups.map(group => ({
    id: group.id, title: group.title,
    courses: group.courses.map(({ id, title, anchor }) => ({ id, title, anchor })),
  })) });
  for (const { courses, id, title, english } of groups) {
    for (const course of courses) {
      add('courses/' + course.id + '.html', course.title, 'course', { group: { id, title, english }, course });
    }
  }
  add('entertainment.html', '书影音', 'collection', { shelves });
  add('about.html', '关于', 'about');

  add('csdiy.html', 'CS 自学指南', 'guide', {
    reviewedOn: guide.reviewedOn,
    revisionUrl: guide.revisionUrl,
    topics: guide.topics.map(({ id, title, entries }) => ({
      id, title, entries: entries.map(({ slug, title, terms }) => ({ slug, title, terms })),
    })),
    companions: guide.companions.map(({ title, entries }) => ({ title, entries: entries.map(linkTo) })),
  });
  for (const group of [...guide.topics, ...guide.companions]) {
    const topic = group.id ? { id: group.id, title: group.title } : null;
    for (const [index, entry] of group.entries.entries()) {
      const article = await read('content/articles/' + entry.slug + '.html');
      const $ = load(article, {}, false);
      const outline = $('h2[id]').toArray().map(el => ({ id: $(el).attr('id'), title: $(el).text() }));
      const neighbor = i => topic && group.entries[i] ? linkTo(group.entries[i]) : null;
      const { title, subtitle, trail, source, sourceLabel } = entry;
      add('csdiy/' + entry.slug + '.html', title + ' · CS 自学指南', 'article', {
        entry: { title, subtitle, trail, source, sourceLabel }, topic, previous: neighbor(index - 1),
        next: neighbor(index + 1), article, outline,
      });
    }
  }
  const filenames = new Set();
  for (const { file } of pages) {
    if (filenames.has(file) || !/^(?:(?:courses|csdiy)\/)?[a-z0-9-]+\.html$/.test(file)) {
      throw new Error('Invalid or duplicate page path: ' + file);
    }
    filenames.add(file);
  }
  return pages;
}

function renderDocument({ file, title, page }, version, collectionLicense) {
  const prefix = file.includes('/') ? '../' : './';
  const isGuide = page.view === 'guide' || page.view === 'article';
  // Never allow article markup or user-facing strings to terminate the JSON script element.
  const json = JSON.stringify(page).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const markup = renderToString(
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="stylesheet" href={prefix + 'style.css'} />
        {isGuide && <link rel="stylesheet" href={prefix + 'csdiy.css'} />}
      </head>
      <body>
        <div id="root"><App page={page} /></div>
        <script id="page-data" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />
        <script defer src={prefix + 'archive.js?v=' + version} />
      </body>
    </html>
  );
  const doctype = /^<!doctype/i.test(markup) ? '' : '<!doctype html>\n';
  const notice = page.view === 'collection' ? '\n<!--\n' + collectionLicense.trim() + '\n-->' : '';
  return doctype + markup + notice + '\n';
}

const [pages, collectionLicense, reactLicense] = await Promise.all([
  collectPages(), read('content/collection-license.txt'), read('node_modules/react/LICENSE'),
]);
const bundle = await build({
  absWorkingDir: root, entryPoints: ['src/client.jsx'], bundle: true, write: false,
  jsx: 'automatic', format: 'iife', platform: 'browser', target: 'es2020', minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { js: '/*!\nReact, React DOM, Scheduler\n' + reactLicense.trim() + '\n*/' },
});
const script = bundle.outputFiles[0].contents;
const version = createHash('sha256').update(script).digest('hex').slice(0, 12);
const files = new Map([['archive.js', script]]);
for (const route of pages) files.set(route.file, renderDocument(route, version, collectionLicense));

// The legacy bookmarks retain their original redirects, including calculus query strings and fragments.
const staticFiles = [
  'style.css', 'csdiy.css', 'folio.svg', '.nojekyll', 'csdiy/LICENSE.txt', 'notes.html', 'projects.html',
  ...['10421055', '10421065', '10421424', '10421432'].map(id => 'courses/' + id + '.html'),
];
for (const file of staticFiles) {
  if (files.has(file)) throw new Error('A page conflicts with an existing public URL: ' + file);
  if (output !== root) files.set(file, await readFile(path.join(root, file)));
}
for (const directory of ['', 'courses', 'csdiy']) await mkdir(path.join(output, directory), { recursive: true });
for (const [file, bytes] of files) await writeFile(path.join(output, file), bytes);
console.log('Built ' + pages.length + ' React pages in ' + output);

if (values.serve) {
  const server = await context({});
  const { port } = await server.serve({ servedir: output, host: '127.0.0.1', port: Number(values.port) });
  console.log('http://127.0.0.1:' + port + '/');
}
