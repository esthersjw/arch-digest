# construction-monthly-digest

建筑数智化行业月报的 Agent Skill:采集、筛选、成稿一套流程,覆盖政策、企业实践、国际案例、顶刊论文四大类目。

适用于 Claude Code、Cola 等支持 SKILL.md 的 Agent。

## 解决什么问题

让 Agent 做行业资讯月报,常见结果是"20条里只有2条能用"。原因通常不是筛选标准不严,而是:

1. **检索环节没有可执行指令** — 给 Agent 一句"去搜建筑数智化资讯",它只能拿泛关键词搜一把,回来的自然是泛AI新闻;
2. **条数硬指标逼 Agent 凑数** — "正文18—22条"是可量化指标,"宁可少收"是原则,LLM 永远优先满足前者;
3. **Agent 盲区没有明示** — 公众号内容发现、付费墙论文、反爬网站,Agent 抓不到就会用弱相关信息填补。

这个 skill 的对策:

- **检索剧本**(`references/sources.md`):每个来源落实到通道(RSS/API/curl/CDP)和具体地址,全部实测验证过;
- **零条数指标**:满足"五选三"标准的全收,不足就交不足并声明空缺,skill 中明文"凑数才是失败";
- **两段式交付**:阶段A产出候选池(每条带实测链接、发布日期、逐项打分),硬停顿等人勾选,然后才成稿——筛选判断的最后一道闸在人手里;
- **盲区明示**:公众号不自动抓(微信生态封闭),走人工喂料通道;付费墙论文只基于摘要写,不假装读过全文。

## 结构

```
construction-monthly-digest/
├── SKILL.md                  # 主流程:两段式交付、铁律、时间窗口
├── references/
│   ├── sources.md            # 检索剧本:来源→通道→地址→验证日期
│   ├── screening.md          # 淘汰清单 + 五选三评分卡 + 复筛定级
│   └── writing.md            # 条目六要素、摘要模板、关键词池、质量检查表
└── scripts/
    ├── fetch-journals.mjs    # Crossref API 拉取四本顶刊,关键词过滤(零依赖)
    └── fetch-rss.mjs         # RSS 批量拉取,日期窗口过滤(零依赖)
```

## 安装

```bash
# Claude Code
git clone https://github.com/<your-name>/construction-monthly-digest ~/.claude/skills/construction-monthly-digest

# Cola / 其他支持 SKILL.md 的 Agent:克隆到对应 skills 目录即可
```

要求:Node.js 18+(scripts 使用原生 fetch,零 npm 依赖)。

可选搭配:[web-access](https://github.com/eze-is/web-access) — 用于 ENR、Bentley 等反爬站点的浏览器 CDP 通道。没有它,这些来源会在候选池中标注"本月未覆盖",不影响主流程。

## 使用

```
# 月度采集(阶段A)
帮我跑本月的数智资讯采集,窗口是5月20日到6月20日

# Agent 产出 candidates-YYYY-MM.md 后,人工勾选,然后:
候选池我勾选好了,按勾选的成稿

# 平时随手喂料
[转发一篇公众号文章链接] 这篇看看能不能进本月月报
```

推荐节奏:每周跑一次采集(7天窗口)向候选池追加,月底统一勾选成稿。配合 Agent 的定时任务能力效果更好。

## 脚本单独使用

```bash
# 顶刊论文(默认带建筑数智化关键词过滤;--all 输出全量)
node scripts/fetch-journals.mjs --from 2026-05-20 --until 2026-06-20

# RSS 源
node scripts/fetch-rss.mjs --from 2026-05-20

# 临时拉取任意 RSS
node scripts/fetch-rss.mjs --from 2026-05-20 --url https://example.com/feed
```

## 定制

- **换行业**:本 skill 的结构(检索剧本/两段式/五选三)是通用的,把 `references/` 三个文件换成你所在行业的来源和标准即可;
- **加来源**:先 `curl` 验证可达性,按 `sources.md` 的表格格式加入,标注通道和验证日期;
- **改筛选标准**:编辑 `screening.md` 的评分卡,保持"可逐项判定+记录理由"的形式。

## License

MIT
