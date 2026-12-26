const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

test('sync preserves publication edits, imports new notes, and excludes exam notes', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-sync-'));
  const root = path.join(temp, 'repo');
  const vault = path.join(temp, 'Library/Mobile Documents/iCloud~md~obsidian/Documents/Main Vault');
  const source = path.join(vault, 'UC Berkeley/Spring 2026/ENVECON C118/Notes');
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  };
  const published = path.join(root, 'posts/ENVECON C118/ENVECON C118 1.20.md');
  const original = path.join(source, 'ENVECON C118 1.20.md');
  const index = path.join(root, 'js/writings.js');
  const existing = [{
    slug: 'envecon-c118-envecon-c118-1-20', title: 'Edited title',
    summary: 'Edited summary', date: '2026-01-19',
    file: 'posts/ENVECON C118/ENVECON C118 1.20.md', category: 'econometrics',
  }, {
    slug: 'cs-61b-week-1', title: 'Java', summary: '', date: '2025-09-02',
    file: 'posts/CS 61B/week 1.md', category: 'data-structures-algorithms',
  }];
  let builds = 0;
  const sandbox = {
    __dirname: root,
    console: { log() {}, warn(message) { throw new Error(message); } },
    require(name) {
      if (name === 'os') return { homedir: () => temp };
      if (name === './build') return { build() { builds++; } };
      return require(name);
    },
  };
  try {
    write(original, '# Original class notes\nOriginal source text.');
    write(published, '# Edited article\nPublication text must survive.');
    write(path.join(source, 'ENVECON C118 1.22.md'), '# New article\nNew source text for import.');
    write(path.join(source, 'Final Exam.md'), '# Exam preparation');
    write(path.join(root, 'posts/ENVECON C118/Final Exam.md'), '# Previously published exam');
    write(path.join(source, 'attachments/new.png'), 'new image');
    write(path.join(root, 'posts/ENVECON C118/attachments/retained.png'), 'retained image');
    write(path.join(root, 'posts/CS 61B/week 1.md'), '# Java\nPublished without the vault.');
    write(index, 'const writingCategories = {};\nconst writings = ' + JSON.stringify(existing) + ';\n');
    vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'sync.js'), 'utf8'), sandbox);
    const readPosts = () => vm.runInNewContext(fs.readFileSync(index, 'utf8') + '\nwritings');

    assert.equal(fs.readFileSync(published, 'utf8'), '# Edited article\nPublication text must survive.');
    assert.equal(fs.readFileSync(original, 'utf8'), '# Original class notes\nOriginal source text.');
    assert.equal(fs.existsSync(path.join(source, 'Final Exam.md')), true);
    assert.equal(fs.existsSync(path.join(root, 'posts/ENVECON C118/Final Exam.md')), false);
    assert.equal(fs.readFileSync(path.join(root, 'posts/ENVECON C118/attachments/retained.png'), 'utf8'), 'retained image');
    assert.equal(fs.readFileSync(path.join(root, 'posts/ENVECON C118/attachments/new.png'), 'utf8'), 'new image');
    const posts = readPosts();
    assert.equal(posts.length, 3);
    const preserved = posts.find(p => p.slug === existing[0].slug);
    assert.equal(preserved.title, 'Edited title');
    assert.equal(preserved.summary, 'Edited summary');
    assert.equal(preserved.date, '2026-01-19');
    assert.equal(posts.find(p => p.slug === 'cs-61b-week-1').date, '2025-09-02');
    assert.equal(posts.find(p => p.slug.endsWith('1-22')).title, 'New article');

    for (const name of ['Final.md', 'Final Exam.md', 'Final Review.md', 'Final Study Guide.md', 'Midterm2.md', 'midterm_2_review.md', 'Exam Summary.md', 'Cheat Sheet.md', '기말고사 대비.md', '시험 요약.md']) {
      assert.equal(sandbox.shouldIncludeFile(name, {}), false, name);
    }
    for (const name of ['Final Model.md', 'Confidence Intervals.md', 'Review of Regression.md']) {
      assert.equal(sandbox.shouldIncludeFile(name, {}), true, name);
    }
    assert.equal(sandbox.shouldIncludeFile('Project 4.md', { include: /^week\s+\d+\.md$/i }), false);

    const firstIndex = fs.readFileSync(index, 'utf8');
    write(original, '# Changed source\nStill must not replace the article.');
    sandbox.sync();
    assert.equal(fs.readFileSync(index, 'utf8'), firstIndex);
    assert.equal(fs.readFileSync(published, 'utf8'), '# Edited article\nPublication text must survive.');

    fs.rmSync(vault, { recursive: true });
    sandbox.sync();
    assert.equal(fs.readFileSync(index, 'utf8'), firstIndex);
    assert.equal(builds, 3);

    fs.rmSync(path.join(root, 'posts'), { recursive: true });
    sandbox.sync();
    assert.equal(fs.readFileSync(index, 'utf8'), firstIndex);
    assert.equal(builds, 3, 'empty sync must leave existing generated output alone');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('reviewed Fall notes use stable dates and only their local or shared images', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-reviewed-'));
  const root = path.join(temp, 'repo');
  const vault = path.join(temp, 'Library/Mobile Documents/iCloud~md~obsidian/Documents/Main Vault');
  const source = path.join(vault, 'UC Berkeley/Fall 2026/DATA 144/Notes');
  const write = (file, content) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  const publication = path.join(root, 'posts/DATA 144/DATA 144 Week 3.md');
  const images = path.join(root, 'posts/DATA 144/attachments');
  const sandbox = {
    __dirname: root,
    console: { log() {}, warn(message) { throw new Error(message); } },
    require(name) {
      if (name === 'os') return { homedir: () => temp };
      if (name === './build') return { build() {} };
      return require(name);
    },
  };
  try {
    write(path.join(source, 'DATA 144 Week 3.md'), '# Clustering\n![[local.png|400]] ![[shared.png]]');
    write(path.join(source, 'DATA 144 Week 5.md'), '# Unreviewed neural network notes');
    write(path.join(source, 'DATA 144 Week 8.md'), '# Future notes');
    write(path.join(source, 'Final Exam.md'), '# Exam');
    write(path.join(source, 'attachments/local.png'), 'local wins');
    write(path.join(vault, 'attachments/local.png'), 'shared duplicate');
    write(path.join(vault, 'attachments/shared.png'), 'shared fallback');
    write(path.join(vault, 'attachments/private.png'), 'unreferenced asset');
    write(path.join(root, 'js/writings.js'), 'const writings = [];');
    vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'sync.js'), 'utf8'), sandbox);
    const index = path.join(root, 'js/writings.js');
    const posts = vm.runInNewContext(fs.readFileSync(index, 'utf8') + '\nwritings');
    assert.equal(posts.length, 1);
    assert.equal(posts[0].date, '2026-09-09');
    assert.deepEqual(fs.readdirSync(images).sort(), ['local.png', 'shared.png']);
    assert.equal(fs.readFileSync(path.join(images, 'local.png'), 'utf8'), 'local wins');
    assert.equal(fs.readFileSync(path.join(images, 'shared.png'), 'utf8'), 'shared fallback');
    assert.equal(fs.existsSync(path.join(root, 'posts/DATA 144/DATA 144 Week 8.md')), false);
    const firstIndex = fs.readFileSync(index, 'utf8');
    fs.rmSync(vault, { recursive: true });
    sandbox.sync();
    assert.equal(fs.readFileSync(index, 'utf8'), firstIndex);
    fs.appendFileSync(publication, '\n![[missing.png]]');
    assert.throws(() => sandbox.sync(), /Missing publication image: missing.png/);
    assert.equal(fs.readFileSync(index, 'utf8'), firstIndex, 'missing images must not publish a broken index');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
