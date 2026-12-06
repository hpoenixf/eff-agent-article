---
title: "Agent 服务器连不上：怎样区分云控制台、SSH、Git 和应用故障"
description: "把连接失败拆成云管理面、网络与主机身份、代码仓库权限及应用运行四条链，用最短只读验证定位故障。"
readingBrief:
  takeaways:
    - "控制台、SSH 和 Git 的身份与权限不同。"
    - "超时、拒绝和公钥认证失败不能按同一个原因修复。"
    - "应用可读回与代码已备份是两个独立状态。"
  appliesTo:
    - "在单机云主机维护个人 Agent 的开发者。"
  notFor:
    - "绕过身份认证、安全组或仓库权限的操作指南。"
---

# Agent 服务器连不上：怎样区分云控制台、SSH、Git 和应用故障

假设个人研究助手的页面突然打不开，我还发现 SSH 失败。最容易做的是重配密钥、重新部署、放宽防火墙，然而这些动作可能针对完全不同的故障。先只读定位哪一条链真的失败。

| 现象 | 优先核对 | 不应推出的结论 |
| --- | --- | --- |
| 云控制台要求重新验证 | 当前云账号及管理面权限 | 应用已停止 |
| SSH 连接超时 | 实例状态、实际公网入口、来源与防火墙 | 密钥必然错误 |
| SSH connection refused | 端口、监听服务、主动拒绝规则 | Git 仓库故障 |
| Permission denied (publickey) | SSH 用户、选用身份及实例绑定 | 需要放开公网端口 |
| SSH 成功但 git fetch/push 失败 | 仓库 remote、独立 Git 身份和分支权限 | 主机密钥无效 |
| HTTPS 正常但报告读不到 | 应用数据源、迁移和任务状态 | 应重新调用模型 |

## 第一组证据：客户端到底连向哪里

假设 research-demo 是自己配置并核实过的测试主机别名：

```sh
ssh -G research-demo | awk '$1=="hostname" || $1=="user" || $1=="port"'
ssh -o BatchMode=yes -o ConnectTimeout=8 research-demo 'printf "ssh-ok\\n"'
```

第一条查看最终配置，第二条只尝试已授权的非交互连接。保留正常的主机密钥校验；遇到 host key 变化时通过可信控制台核实，不能删除检查或接受未知身份来绕开问题。

若 SSH 不通，可以通过有权限的云厂商控制台查看实例状态，使用其受控应急登录方式核对服务。腾讯云用户可参考[云服务器 SSH 登录指南](https://cloud.tencent.com/document/product/213/35700)，其他云厂商使用对应文档。

## 第二组证据：主机和仓库是否指向预期对象

在成功登录的正确主机和项目目录中，只读检查：

```sh
# On the authorized host
ss -lnt
docker compose ps
docker compose logs --tail=60 app
curl -fsS http://127.0.0.1:8080/health
git rev-parse HEAD
git remote get-url origin
```

应用日志可能包含敏感内容，不应原样复制到公开 issue。检查服务是否监听预期端口、实际启动目录及远端仓库身份。SSH 登录账号与 Git 的凭据彼此独立；私有仓库的只读权限不能代替推送授权。

如果还没有把本地工作提交到任务分支，先在可访问的独立工作区保存并正常推送已获准的代码。不要为了修复服务器连接而覆盖远端历史或把生产运行目录复制回源码仓库。

## 恢复访问之后，仍然要检查应用

本机 /health 正常、外部 HTTPS 失败，先排查代理和 DNS；进程活着但 /ready 失败，则检查数据库和迁移。若两个接口均正常但报告丢失，按原 ID 验证业务读回。只有在明确恢复策略和旧任务状态后才考虑重新执行。

本例没有操作真实主机。它是[个人部署练习](/articles/agent-app-compose-first-deployment)的排障补充，与 Open ETF Agent [自托管和交付观测路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)对应。
