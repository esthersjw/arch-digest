#!/usr/bin/env node
/**
 * fetch-journals.mjs — 从 Crossref API 拉取建筑信息化顶刊论文
 *
 * 用法:
 *   node fetch-journals.mjs --from 2026-05-20 --until 2026-06-20
 *   node fetch-journals.mjs --from 2026-05-20 --keywords "BIM,digital twin,point cloud"
 *
 * 输出: stdout, Markdown 格式,每篇论文含标题/期刊/日期/DOI链接
 * 无需任何依赖,Node 18+ 自带 fetch。
 */

const JOURNALS = [
  { issn: '0926-5805', name: 'Automation in Construction' },
  { issn: '2352-7102', name: 'Journal of Building Engineering' },
  { issn: '1474-0346', name: 'Advanced Engineering Informatics' },
  { issn: '0969-9988', name: 'Engineering, Construction and Architectural Management' },
];

// 默认关键词:命中任一即保留(对标题匹配,不区分大小写)。
// 来自月报SOP的学术选题方向:进度监控/质量安全/行为识别/点云/数字孪生/多智能体/现场感知
const DEFAULT_KEYWORDS = [
  'BIM', 'digital twin', 'point cloud', 'scan', 'LLM', 'large language model',
  'agent', 'GPT', 'safety', 'progress monitoring', 'schedule', 'inspection',
  'worker', 'behavior recognition', 'construction site', 'robot', 'UAV', 'drone',
  '3D printing', 'computer vision', 'deep learning', 'reinforcement learning',
  'knowledge graph', 'generative', 'foundation model', 'multimodal', 'IoT',
];

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { from: null, until: null, keywords: null, rows: 100, all: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--from') opts.from = args[++i];
    else if (args[i] === '--until') opts.until = args[++i];
    else if (args[i] === '--keywords') opts.keywords = args[++i].split(',').map(s => s.trim()).filter(Boolean);
    else if (args[i] === '--all') opts.all = true; // 不做关键词过滤,全量输出
    else if (args[i] === '--rows') opts.rows = parseInt(args[++i], 10);
  }
  if (!opts.from) {
    console.error('必须指定 --from YYYY-MM-DD (采集窗口起点,通常为上月20日)');
    process.exit(1);
  }
  return opts;
}

function fmtDate(dateParts) {
  if (!dateParts || !dateParts[0]) return '日期未知';
  return dateParts[0].map(n => String(n).padStart(2, '0')).join('-');
}

async function fetchJournal(journal, opts) {
  let filter = `from-pub-date:${opts.from}`;
  if (opts.until) filter += `,until-pub-date:${opts.until}`;
  const url = `https://api.crossref.org/journals/${journal.issn}/works?filter=${filter}&rows=${opts.rows}&select=title,published,URL,abstract,author&sort=published&order=desc`;
  const res = await fetch(url, { headers: { 'User-Agent': 'construction-monthly-digest/1.0 (mailto:agent@example.com)' } });
  if (!res.ok) {
    console.error(`⚠️ ${journal.name} 请求失败: HTTP ${res.status}`);
    return [];
  }
  const data = await res.json();
  return (data.message?.items || []).map(item => ({
    journal: journal.name,
    title: (item.title || ['无标题'])[0],
    date: fmtDate(item.published?.['date-parts']),
    url: item.URL,
    abstract: item.abstract ? item.abstract.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500) : null,
  }));
}

function matchKeywords(paper, keywords) {
  const haystack = (paper.title + ' ' + (paper.abstract || '')).toLowerCase();
  return keywords.filter(kw => haystack.includes(kw.toLowerCase()));
}

const opts = parseArgs();
const keywords = opts.keywords || DEFAULT_KEYWORDS;

const results = await Promise.all(JOURNALS.map(j => fetchJournal(j, opts)));
let papers = results.flat();
const totalBefore = papers.length;

if (!opts.all) {
  papers = papers
    .map(p => ({ ...p, hits: matchKeywords(p, keywords) }))
    .filter(p => p.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length);
}

console.log(`# 顶刊论文采集结果`);
console.log(`> 窗口: ${opts.from} → ${opts.until || '今天'} | 原始 ${totalBefore} 篇 → 关键词过滤后 ${papers.length} 篇\n`);
for (const p of papers) {
  console.log(`## ${p.title}`);
  console.log(`- 期刊: ${p.journal}`);
  console.log(`- 发布日期: ${p.date}`);
  console.log(`- 链接: ${p.url}`);
  if (p.hits) console.log(`- 命中关键词: ${p.hits.join('; ')}`);
  if (p.abstract) console.log(`- 摘要(原文): ${p.abstract}`);
  console.log('');
}
