# 来源检索剧本

> 每个来源标注:通道、地址、抓取方式、验证日期。
> 通道优先级:RSS/API > curl列表页 > CDP浏览器 > 搜索引擎兜底。
> 标注"✅ 2026-06-11"表示该日实测可达;通道可能随网站改版失效,失效时按通道降级原则处理并更新本文件。

## 通道说明

| 通道 | 含义 | 失败时 |
|---|---|---|
| API | 结构化接口,直接调用 | 检查参数;API挂了改curl对应网页 |
| RSS | 标准订阅源,`scripts/fetch-rss.mjs` 可处理 | 确认URL是否变更;变更则更新脚本内FEEDS |
| curl | 静态列表页,直接抓HTML提取条目 | 换UA重试一次;仍失败则升级CDP |
| CDP | 需真实浏览器(如 web-access skill) | 该能力不可用时在候选池声明"本月未覆盖" |
| 人工 | 用户转发线索,Agent负责溯源加工 | — |

---

## 1. 学术前沿(全自动,优先做——这是性价比最高的类目)

**通道:API(Crossref)。运行 `scripts/fetch-journals.mjs` 即可,无需逐个访问期刊网站。**

| 期刊 | ISSN | 验证 |
|---|---|---|
| Automation in Construction | 0926-5805 | ✅ 2026-06-11 |
| Journal of Building Engineering | 2352-7102 | ✅ 2026-06-11 |
| Advanced Engineering Informatics | 1474-0346 | ✅ 2026-06-11 |
| Engineering, Construction and Architectural Management | 0969-9988 | ✅ 2026-06-11 |

注意:
- Crossref 返回 DOI 链接,部分论文落在 ScienceDirect 付费墙内(❌ 403, 2026-06-11)。摘要 Crossref 大多有;写条目时基于摘要+标题判断,**读不到全文的论文不要假装读过**,条目里只写摘要支撑得了的判断。
- 月度窗口内四刊原始产出约150—500篇,脚本已做关键词过滤;过滤后仍要人工复筛"能否连接工程实践"。

## 2. 国际行业媒体

| 来源 | 通道 | 地址 | 验证 |
|---|---|---|---|
| Construction Dive - News | RSS | https://www.constructiondive.com/feeds/news/ | ✅ 2026-06-11 |
| Construction Dive - Technology | RSS | https://www.constructiondive.com/feeds/topic/technology/ | ✅ 2026-06-11 |
| Global Construction Review (英国,覆盖全球多国) | RSS | https://www.globalconstructionreview.com/feed/ | ✅ 2026-06-11 |
| ENR | **CDP** | https://www.enr.com/ (含 /rss/all 均 403) | ❌ curl不可达 2026-06-11 |
| Construction Briefing | curl | https://www.constructionbriefing.com/ (302跟随后可达) | ✅ 2026-06-11 |

国际条目硬要求:标题加国别/地区前缀(美国:/英国:/香港:),条目说明国家、企业/机构、应用场景。没有应用对象的纯概念新闻不收。
**国别分散要求:国际板块不能集中在单一国家(尤其不能清一色美国)。**Construction Dive只覆盖美国,必须搭配GCR(全球)及亚欧来源;日本(清水建设/大成/JR系)、香港(建造业议会CIC)、新加坡(BCA)、韩国、欧洲各国用搜索+企业官网补。

## 3. 政策与标准(国家部委)

| 来源 | 通道 | 地址 | 验证 |
|---|---|---|---|
| 国务院最新政策 | curl | https://www.gov.cn/zhengce/zuixin/ | ✅ 2026-06-11 |
| 住建部工作动态 | curl | https://www.mohurd.gov.cn/xinwen/gzdt/index.html | ✅ 2026-06-11 |
| 国家发改委 | curl | https://www.ndrc.gov.cn/xwdt/ | ✅ 2026-06-11 |
| 工信部信发司文件 | curl | https://www.miit.gov.cn/jgsj/xxjsfzs/wjfb/index.html | ✅ 2026-06-11 |
| 国家数据局 | curl | https://www.nda.gov.cn/ (从主页进政策栏目,深层URL易变) | ✅ 2026-06-11 |

补充搜索式(政策类必做,列表页轮询会漏地方政策):

```
site:mohurd.gov.cn 智能建造
site:gov.cn "人工智能+" 住建
"省住房和城乡建设厅" 智能建造 2026
(省份名) 智能建造试点 / 数字孪生城市 / 低空巡检 行动方案
```

地方住建厅(粤苏浙鲁渝等活跃省市)没有统一入口,靠上述搜索式+用户喂料覆盖。

优先级:国家部委 > 住建专项 > 地方实施方案 > 协会/媒体解读。
规则:公众号解读只能当线索,正文必须链接到官网原文。

## 4. 央国企实践

| 来源 | 通道 | 地址 | 验证 |
|---|---|---|---|
| 中建集团 | curl | https://www.cscec.com/xwzx_new/zqydt_new/ | ✅ 2026-06-11 |
| 中交集团 | curl | https://www.ccccltd.cn/news/gsyw/ | ✅ 2026-06-11 |
| 中国铁建 | curl | https://www.crcc.cn/col/col4609/index.html | ✅ 2026-06-11 |
| 中国中铁 | curl | https://www.crec.cn/ (新闻栏目URL改版过,从主页导航进) | ⚠️ 深层404 2026-06-11 |

规则:央国企内容必须追问——具体落在哪个项目/流程/场景?有没有效果数据?有没有产品名?只有签约仪式和领导讲话的不收。
注意:央国企官网大量内容是党建/经营新闻,数智化内容占比低,建议站内搜索关键词:智能建造、数字孪生、BIM、机器人、AI。

## 5. 行业软件/科技企业

| 来源 | 通道 | 地址 | 验证 |
|---|---|---|---|
| 广联达 | curl | https://www.glodon.com/news | ✅ 2026-06-11 |
| Autodesk News | curl | https://adsknews.autodesk.com/ | ✅ 2026-06-11 (en子路径000,走根路径) |
| Bentley | **CDP** | https://www.bentley.com/company/news/ | ❌ 403 2026-06-11 |
| Trimble | curl | https://investor.trimble.com/news/default.aspx | ✅ 2026-06-11 (主站newsroom路径已变) |

## 6. 微信公众号(人工喂料,不自动抓)

**事实:公众号的内容发现对浏览器和爬虫封闭(订阅流在微信App内),搜狗微信搜索验证码不可靠。不要在这上面浪费时间。**

流程:
1. 用户转发文章链接 → `mp.weixin.qq.com` 已知链接 curl 可直接读(✅ 2026-06-11);
2. Agent 读原文 → 追溯一手来源 → 核实首发时间 → 按标准写入候选池;
3. 溯源失败的,条目声明"来源为公众号转载,未找到官方原文"。

建议用户固定跟踪的公众号类型:住建部门官号、央企官号、广联达等企业号、行业媒体号——用户刷到即转发,无需攒批。

## 维护规则

- 每次采集中发现地址失效/改版,当场更新本文件对应行,标注新验证日期;
- 新增来源前先 curl 验证可达性,标注通道和日期再入表;
- CDP类来源每月初验证一次是否仍需CDP(网站可能取消反爬)。
