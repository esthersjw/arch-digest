#!/usr/bin/env node
/**
 * fetch-rss.mjs — 批量拉取 RSS 源,按日期窗口过滤
 *
 * 用法:
 *   node fetch-rss.mjs --from 2026-05-20                  # 拉取内置源
 *   node fetch-rss.mjs --from 2026-05-20 --url <rss地址>   # 拉取单个指定源
 *
 * 输出: stdout, Markdown 格式。无依赖,Node 18+。
 * 简易XML解析,不引第三方库——RSS 2.0 / Atom 都能处理。
 */

const FEEDS = [
  { name: 'Construction Dive - News', url: 'https://www.constructiondive.com/feeds/news/' },
  { name: 'Construction Dive - Technology', url: 'https://www.constructiondive.com/feeds/topic/technology/' },
  // 在这里追加更多已验证可用的RSS源。追加前先 curl 确认返回 200 且为合法 XML。
];

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { from: null, until: null, url: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--from') opts.from = args[++i];
    else if (args[i] === '--until') opts.until = args[++i];
    else if (args[i] === '--url') opts.url = args[++i];
  }
  if (!opts.from) {
    console.error('必须指定 --from YYYY-MM-DD');
    process.exit(1);
  }
  return opts;
}

function decodeEntities(s) {
  return s
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
}

function extract(xml, tag) {
  // 提取 <tag>...</tag>,容忍CDATA和属性
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
  const m = xml.match(re);
  if (!m) return null;
  let text = m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  // RSS description 常是转义过的HTML:先解码实体,再剥标签
  text = decodeEntities(text);
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractLink(xml) {
  // RSS 2.0: <link>url</link>; Atom: <link href="url"/>
  const plain = extract(xml, 'link');
  if (plain && plain.startsWith('http')) return plain;
  const m = xml.match(/<link[^>]*href="([^"]+)"/i);
  return m ? m[1] : null;
}

function parseItems(xml) {
  const items = [];
  const itemRe = /<(item|entry)[\s>][\s\S]*?<\/\1>/gi;
  let m;
  while ((m = itemRe.exec(xml)) !== null) {
    const block = m[0];
    const title = extract(block, 'title');
    const link = extractLink(block);
    const pubDate = extract(block, 'pubDate') || extract(block, 'published') || extract(block, 'dc:date') || extract(block, 'updated');
    const desc = extract(block, 'description') || extract(block, 'summary');
    items.push({ title, link, pubDate, desc: desc ? desc.slice(0, 300) : null });
  }
  return items;
}

async function fetchFeed(feed, opts) {
  let res;
  try {
    res = await fetch(feed.url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  } catch (e) {
    console.error(`⚠️ ${feed.name} 网络错误: ${e.message}`);
    return [];
  }
  if (!res.ok) {
    console.error(`⚠️ ${feed.name} HTTP ${res.status} — 该源可能需要走浏览器CDP通道`);
    return [];
  }
  const xml = await res.text();
  const fromTs = new Date(opts.from).getTime();
  const untilTs = opts.until ? new Date(opts.until).getTime() + 86400000 : Infinity;
  return parseItems(xml)
    .map(it => ({ ...it, feed: feed.name, ts: it.pubDate ? new Date(it.pubDate).getTime() : NaN }))
    .filter(it => {
      if (isNaN(it.ts)) return true; // 日期解析失败的保留,标注待核实
      return it.ts >= fromTs && it.ts < untilTs;
    });
}

const opts = parseArgs();
const feeds = opts.url ? [{ name: opts.url, url: opts.url }] : FEEDS;
const results = await Promise.all(feeds.map(f => fetchFeed(f, opts)));
const items = results.flat().sort((a, b) => (b.ts || 0) - (a.ts || 0));

console.log(`# RSS 采集结果`);
console.log(`> 窗口: ${opts.from} → ${opts.until || '今天'} | 共 ${items.length} 条\n`);
for (const it of items) {
  console.log(`## ${it.title || '无标题'}`);
  console.log(`- 来源: ${it.feed}`);
  console.log(`- 发布时间: ${it.pubDate || '⚠️ 未解析到,需人工核实'}`);
  console.log(`- 链接: ${it.link || '⚠️ 无链接'}`);
  if (it.desc) console.log(`- 摘要(原文): ${it.desc}`);
  console.log('');
}
