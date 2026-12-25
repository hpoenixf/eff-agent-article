---
title: 从两份财报到一张能复算的图
description: 跟着两份合成财报，从检索原页、核对会计口径到生成图表，再用同一份报告包离线复算。适合已经能让 Agent 读 PDF、但还不敢直接采用它给的增长率的人。
readingBrief:
  takeaways:
    - "搜索用来定位，原页和上下文才支持财报数字。"
    - "单位可以换算；会计口径不能靠换单位抹平。"
    - "正文和图表共用计算结果，交接后才能沿同一路径复算。"
  appliesTo:
    - "第一次制作需要同事复核的财报对比或汇报图表。"
  notFor:
    - "扫描财报 OCR、自动抓取所有发行人或投资决策。"
---

# 从两份财报到一张能复算的图

> **Fundlix v2.2.2 公开模块 · Financial Report：** 公开 Financial Report 沿本地资料原页读取、锁定、生成、追踪并离线回读；相同数据供数值和图表，扫描缺值或会计口径不符不能补造数字。此路径不调用模型或 OCR。 [固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/report/financial-report-report.mjs) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/financial-report-cli.test.mjs)。此处为源码与测试定位，不是新一轮实测或生产验收。


同事让你对比两年的利润，下午汇报用。Agent 找到两份 PDF，很快画出上涨曲线。你点开原文，两个数字确实都对，但左边是 GAAP 净利润，右边是调整后净利润。图没画错，**错的是把不该连的两个点连在了一起**。

这一课做一张经得起追问的图。任务不是「让模型把财报读完」，而是让拿到图的人能自己回答三个问题：数字从哪一页来、这两期为什么能比较、把原件交给别人还能不能算出同一个结果。

## 先找到数字，再为它保留出处

搜索「净利润」很适合筛出候选页，不适合直接取第一个数。一个表可能同时有三个月和九个月的列，金额在第二页，单位却在第一页。**搜索命中是导航，不是证据。** 选数时同时留原件、物理页、行列或文本项，以及辨别期别和单位的上下文。页码取 PDF 阅读器中的物理页，别用文件内印的页码猜。

原件读不到时，报告可以说有这份披露，但不能拿搜索摘要替代原表。扫成图片、没有文本层的页也一样：这个练习保留缺失原因，不把它当成零，也不假装已经做了 OCR。

## 差的不是算式，是可比条件

下面是示例里两家虚构公司的一部分。金额都按百万美元展示：

| 同一家公司、两期指标 | 前期 | 后期 | 可以怎样写 |
| --- | ---: | ---: | --- |
| Orion 营收，同口径 | 1,000 | 1,200 | 增长 20%，图可以连接两点 |
| Orion 净利润，GAAP 对调整后 | 100 | 150 | 没有共同口径，不计算增幅 |
| Orion 净利润，两期均为调整后 | 120 | 150 | 明确调整来源后可比较，增长 25% |
| Lyra 净利润，后期缺数 | 60 | 缺失 | 保留前期数字，但不补后期点 |

把 1.2 十亿美元写成 1,200 百万美元，是单位换算。把 100 写成 120 则不是换算：示例明确保留了原表中相应的调整项，读者能追到它，再决定是否接受这组调整后的比较。换成真实财报时，要是找不到同口径数据，报告空一格比交一张漂亮但误导的图好。

结构化财报也值得考虑。[SEC EDGAR APIs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) 提供报表事实的结构化入口，如果目标已覆盖，从结构化值开始通常比在 PDF 里找数字方便。这里选 PDF，不是因为它更先进，而是因为拿到的材料就是披露原件，而交付要求让同事从图回到自己能打开的原页。

## 本机跑一次，把图和算法一起交出去

在 [Fundlix v1.0.25](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.0.25) 的仓库根目录，用仓库要求的 Node 26、安装锁定依赖。下面使用随仓库附带的**合成财报**，不需要模型密钥。

```bash
work=$(mktemp -d)
node scripts/financial-report-demo.mjs "$work/demo"
node src/financial-report-cli.mjs trace --bundle "$work/demo/report" --id orion-adjusted-growth
node src/financial-report-cli.mjs verify --bundle "$work/demo/report"
node src/financial-report-cli.mjs recompute --bundle "$work/demo/report" --out "$work/recomputed"
```

打开 `"$work/demo/report/report.html"`，按这个顺序找三样东西：

1. 找到 25% 的净利润增幅，沿链接看两期操作数。前期 120 还能继续追到原净利润与调整项。
2. 找到 GAAP 对调整后净利润的那一组，确认两个披露值还在，但报告没有一个可用增幅。
3. 打开 `dataset.json`，看图和文本共用的指标及对比记录。不要把页面上的四舍五入结果再抄回 Excel 当计算输入。

`verify` 核对保存的包和证据能否对上；`recompute` 根据包中冻结的输入重新生成，不必重新拉 PDF。它们能帮你抓到「图和正文不相符」或「交接时换了输入」这类问题，不能替人判断原表的一行该认成哪种会计指标。[完整命令与口径说明](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.25/docs/financial-report.md)

下次要给同事发图，除了图片，多留一条原文路径、一条比较口径和一份数据。**可复算不是要求每个读者重算，而是别人想核对时不必先相信你。**
