---
title: "个人 Agent 的账户恢复：忘记密码不只是发一封邮件"
description: "围绕密码恢复设计受信链接、一次性令牌、限流、会话撤销与后台任务边界，避免把发信成功当作账户恢复。"
readingBrief:
  takeaways:
    - "密码找回要避免暴露账号是否存在。"
    - "重置链接来自可信 origin，令牌使用成熟认证库处理。"
    - "重置成功、旧会话撤销和任务授权需要分别核验。"
  appliesTo:
    - "维护带邮箱密码登录的个人 AI 应用的开发者。"
  notFor:
    - "对任意认证框架的安全认证或无需账号控制的恢复方式。"
---

# 个人 Agent 的账户恢复：忘记密码不只是发一封邮件

假设我的个人研究工具后来开放给几个获准用户。有人忘记密码，不应要求管理员直接修改数据库。密码找回是认证系统与邮件服务之间的一次有期限、受授权的协作。

## 将恢复入口与发送动作分开

用户提交邮箱后，对存在和不存在的账号使用一致的可见响应，避免泄露注册状态。申请入口和新密码提交入口分别限流；多实例使用共享限流状态。具体邮件只发到已验证、由账户系统查出的地址。后台处理时间也需要考虑，不能只统一提示文字却让响应延迟暴露账号状态。

重置链接的公开 origin 和固定路径由服务端受信配置决定，不直接采用请求的 Host 或用户输入的任意 URL。预发只回到预发，正式只回到正式。

## 复用成熟的令牌与密码实现

[Better Auth 邮箱密码文档](https://better-auth.com/docs/authentication/email-password)提供找回回调和撤销旧会话的选项。下面展示一种配置形态，依赖应用自己的邮件 adapter 和框架的实际版本；不是可直接运行的完整应用：

```js
const authOptions = {
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      // The application supplies a protected delivery adapter.
      await enqueueRecoveryEmail({ to: user.email, url })
    }
  }
}
```

回调应尽快完成安全入队，而不是同步等待真正发信；仍需核验存在与不存在账号的可观察时间差。队列和日志不得泄露完整重置 URL。重置 token 应由框架负责生成、过期和单次采用，客户端不能自行签发。检查所用存储 adapter 是否支持事务；框架文档明确不同存储配置下令牌采用、密码更新与旧会话撤销的故障原子性可能不同。不要把一个配置开关当成所有环境的安全保证。

## 验收应覆盖哪些路径

| 合成测试 | 预期 |
| --- | --- |
| 已注册与未注册邮箱 | 公开响应不泄露区别 |
| 过期、已使用或错误令牌 | 拒绝重置，不影响其他账号 |
| 合法新密码 | 旧密码失效，新密码可用 |
| 原有两个登录会话 | 按配置实际撤销，并从新请求确认 |
| 发信失败与延迟 | 安全提示、受控重试、过期窗口明确 |

账户重置和后台研究任务是不同的事实。是否停止既有计划任务或待发送通知，要遵循实际授权与账户状态，不默认重跑研究，也不默许已经撤销的凭据继续进入应用。

该例不是 Open ETF Agent 当前密码恢复实现的资格声明；可选身份接入、投递与观测可按[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)演进。邮件的接纳与最终送达见[邮件投递文章](/articles/agent-app-email-delivery)。
