---
title: "从独立登录到统一身份：怎样保住 Agent 的历史研究与权限？"
description: "用个人研究应用的身份迁移示例，区分 OIDC 身份、原业务账号、应用授权和会话续期。"
readingBrief:
  takeaways:
    - "更换登录方式不应该重新分配历史研究的业务身份。"
    - "邮件地址不等于稳定外部身份，映射需要明确验证。"
    - "并发刷新与权限撤销是迁移的独立验收路径。"
  appliesTo:
    - "准备为个人研究工具增加第三方登录或多应用身份的开发者。"
  notFor:
    - "完整身份平台部署或已验证的企业单点登录方案。"
---

# 从独立登录到统一身份：怎样保住 Agent 的历史研究与权限？

> **Fundlix v2.2.2 公开模块 · Account Site：** Account Site 是实际认证和 Workspace 装配边界：未准备账户工作区不启动监听，登录退出后旧会话不可重放；独立账户项目及 PostgreSQL 组件不等于自动迁移或启动 Worker。下文身份提供方迁移属于方案讨论。 [固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/account/postgres-workspace.mts) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/account-site.test.mjs)。此处为源码与测试定位，不是新一轮实测或生产验收。


假设我有一个个人研究站和一个独立的报告阅读器。早期两边分别登录，后来希望使用同一个身份提供方。最简单的做法是将登录页改成 OIDC，但如果历史报告已经属于旧的业务 ID，登录成功并不保证用户仍能看到这些报告。

这是一个合成迁移案例。当前 Fundlix 的账户隔离与这里规划的第三方登录不是一件事。

## 不改变已经存在的业务身份

假设研究站中的账号是 user-demo-42，历史报告全部引用它。新的外部身份绑定应指回这个 ID，而不是给同一个人自动创建另一个报告所有者。

| 对象 | 含义 |
| --- | --- |
| issuer 与 subject | 身份提供方及其稳定主体 |
| applicationUserId | 当前应用的持久业务身份 |
| membership | 是否可以进入本应用及其角色 |
| resource permission | 当前用户是否可以访问该报告 |

[OIDC Core 5.7](https://openid.net/specs/openid-connect-core-1_0.html#ClaimStability)明确 iss 和 sub 组合用于稳定识别用户；电子邮件等声明不能承担相同保证。不同客户端的 pairwise subject 也可能不同，不能直接假定跨应用一致。旧账号需要显式验证并绑定；可变邮箱仅作为辅助核对信息，不自动合并两个账号。

## 认证是入口，业务授权仍在应用里

通过成熟库处理授权码、PKCE、state、nonce、签名、issuer、audience 与过期时间。只接受预先配置的身份提供方和回调地址。应用服务在可信会话中解析业务身份，再按成员资格与资源归属检查页面、API、下载。用户退出或资格撤销时，后台发送和研究执行的生命周期也要按原授权合同处理，不把浏览器退出等同于撤销全部后台任务。

## 别让两个标签页抢同一张刷新票

如果提供方使用轮换 refresh token，两个请求同时进入续期窗口，可能同时拿旧 token 去刷新。可以按会话加锁，第二个请求取得锁后重新读取版本；若已经刷新，则复用新凭据。新 token 先安全保存，再查询应用角色；若远端刷新成功但本地保存失败，需要明确恢复或重新登录，而不是无限重复旧 token。参考 [OAuth 2.0 Security BCP](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14)。

这个设计在多实例环境需要共享协调机制。若没有持续会话需求，短会话到期重新登录可能更简单；不要为了演示而建立新的身份中心。

## 验收不止登录页

选择两个合成账号及不同报告。先验证旧账号通过新入口仍能打开原报告；另一个账号不能读取该报告。再测试并发刷新、旧入口关闭、身份提供方不可用和成员资格撤销，确认下载也执行权限检查。保留可审查的迁移映射与回退条件；不要把真实映射公开。

Fundlix 现有身份边界见[账户身份文章](/articles/agent-account-identity-private-scope)，可选身份提供方仍属于[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)的计划能力。本文重点是如何迁移业务身份，而不是重新实现账户隔离。
