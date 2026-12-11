# dsh-skill-creator-hawking300

A DeepSeek Harness plugin that turns a finished piece of long reasoning into a reusable `SKILL.md` through an interview, and ships a second slash command that cross-examines your conclusions before you commit to them. All questions go through the host's built-in `ask_user_question` popup — no custom UI code.

给 DeepSeek Harness 用的插件：把一段已经得出结论的长推理，用问答的方式蒸成一份可复用的 `SKILL.md`；另附一个拷问命令，在你拍板前把方案的分支逐个问穿。所有提问都走宿主自带的 `ask_user_question` 弹窗，不含任何自定义 UI 代码。

---

## 两个命令

### `/skill-creator-hawking300 [要蒸馏的内容]`

把一段推理压成一份 `SKILL.md`。先最多问五题——技能名、落点、读者、要不要评测、要不要立刻拷问——其余能从上下文推断的一律自己填。

生成七节骨架，frontmatter 只留 `name` 和 `description`。不带参数时，默认蒸馏当前会话里刚得出的那段推理：先从对话里自己复述成三行摘要，再开始提问。

### `/zh-grill-me [轻|标准|不留情] [对象]`

对方案或结论连环拷问，一次一问，直到没有未决分支。每题给 2–4 个具体选项，推荐项放第一位。

默认强度「标准」。不给对象时对准当前对话正在讨论的东西；若刚跑过生成，就对准刚写出来的文件。收尾只给三行：已定、挂起、风险。

## 安装

```bash
dsh plugin --profile web add <本仓库目录的绝对路径>
```

装完重启 web 服务。**冷启动约 120 秒**，期间端口不监听、控制台无输出，属正常现象。

详细的六步安装、验收与排查见 [INSTALL.zh-CN.md](INSTALL.zh-CN.md)。也可以用 Release 里的 `.tgz`：`dsh plugin --profile web add file:<path>/dsh-skill-creator-hawking300-1.0.1.tgz`

环境要求：DSH **0.2.3-alpha.4**、Node **>= 22**。

## 设计取舍

这几个决定是有意为之，改动前值得先看一眼：

- **不做 API 包装器。** 那是 `@asnd/skill-creator` 那类工具的活。它用八节包装器骨架（Requirements / Start here / Usage rules / Verified examples / Gotchas / Output control / Safety / References），跟这里的方法类骨架互不兼容，混在一起两头不讨好。
- **不写模板填空。** 问答只问推断不出来的，能推断的一律自己填——问答带宽很低，多问一题，产物质量往往掉一档。
- **不自动装到全局技能目录。** 生成物写在你指定的目录里，要不要往上挪由你决定。
- **命令不写 UI。** 弹窗全部复用宿主的 `ask_user_question`；handler 只用 `agent.followup()` 开一轮对话。因此 `index.js` 不引任何 `@deepseek-ai/*` 包，可以放在 profile 之外用 `link:` 挂进来。

## 兼容性

- 只依赖 `ctx.commands`、`ctx.skills` 和内置的 `ask_user_question`。
- 宿主若改了 `UserMessage` 的形状，命令会直接返回错误文本，不会静默失败。
- 桌面版 0.2.2-rc.5 未实测：若那边的注册签名不同，注入会一直挂起、命令不出现——回退方式是摘掉 `dsh.profile.bundles` 末行并重启。
- 已装 `grill-me-hawking300` 时，规则重叠处以那个为准；本插件只补强度档位和收尾清单。

## 卸载

```bash
dsh plugin --profile web remove dsh-skill-creator-hawking300
```

再重启。插件不会在 `cordis.patch.yml` 里留任何手工行，不用手工清配置。

## 版本

- **1.0.1** — 修正 bundle 层：`cordis.patch.yml` 改为标准的 `- insert:` 形式插入自身条目（1.0.0 误写成空数组，导致插件不进组装树）；补齐许可证与安装文档。
- **1.0.0** — 首版。

## License

MIT
