---
title: "一个 ETF 投资助手，为什么先变成了工程问题（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'

onMounted(() => {
  window.location.replace(withBase('/articles/open-etf-agent-v01-first-readable-report') + (window.location.hash || '#一个-etf-投资助手-为什么先变成了工程问题'))
})
</script>

# 一个 ETF 投资助手，为什么先变成了工程问题（已合并）

本文已并入主文；旧书签跳到对应章节。若未自动跳转，可从下方继续。

[从第一份可回读报告开始：Fundlix v0.1](open-etf-agent-v01-first-readable-report.md)

<span id="一个-etf-投资助手-为什么先变成了工程问题"></span>

[一个 ETF 投资助手，为什么先变成了工程问题](open-etf-agent-v01-first-readable-report.md#一个-etf-投资助手-为什么先变成了工程问题)

<span id="第一幕-一个聊天框-先从超时开始"></span>

[第一幕：一个聊天框，先从超时开始](open-etf-agent-v01-first-readable-report.md#第一幕-一个聊天框-先从超时开始)

<span id="第二幕-它能回答-不代表它知道"></span>

[第二幕：它能回答，不代表它知道](open-etf-agent-v01-first-readable-report.md#第二幕-它能回答-不代表它知道)

<span id="第三幕-最吓人的-是看起来成功"></span>

[第三幕：最吓人的，是看起来成功](open-etf-agent-v01-first-readable-report.md#第三幕-最吓人的-是看起来成功)

<span id="第四幕-确认按钮离一笔交易-还有很远"></span>

[第四幕：确认按钮离一笔交易，还有很远](open-etf-agent-v01-first-readable-report.md#第四幕-确认按钮离一笔交易-还有很远)

<span id="上下文先变得臃肿"></span>

[上下文先变得臃肿](open-etf-agent-v01-first-readable-report.md#上下文先变得臃肿)

<span id="大概架构-模型在上面-事实在下面"></span>

[大概架构：模型在上面，事实在下面](open-etf-agent-v01-first-readable-report.md#大概架构-模型在上面-事实在下面)

<span id="一周后-它到底是什么"></span>

[一周后，它到底是什么](open-etf-agent-v01-first-readable-report.md#一周后-它到底是什么)

<span id="这一周留下的教训"></span>

[这一周留下的教训](open-etf-agent-v01-first-readable-report.md#这一周留下的教训)

[翻修前的完整原稿](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/articles/etf-assistant-engineering-origins.md)
