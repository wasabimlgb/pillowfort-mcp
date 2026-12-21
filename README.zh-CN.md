<p align="center"><img src="assets/banner.jpg" width="100%" alt="Pillowfort MCP · 像素手柄跃过山谷"></p>

<h1 align="center">Google Labs Pillowfort MCP 游戏开发服务器</h1>
<p align="center"><strong>让编程助手亲自试玩，找到问题，再用相同的操作验证修复。</strong></p>

<p align="center">
  <a href="https://github.com/wasabimlgb/pillowfort-mcp/actions/workflows/ci.yml"><img src="https://github.com/wasabimlgb/pillowfort-mcp/actions/workflows/ci.yml/badge.svg?branch=main" alt="main 分支持续集成状态"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22.14%2B-BCFA70?labelColor=17254B" alt="Node.js 22.14 或更高版本"></a>
  <a href="https://www.npmjs.com/package/pillowfort-mcp"><img src="https://img.shields.io/npm/v/pillowfort-mcp?labelColor=17254B&amp;color=BCFA70" alt="npm version"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wasabimlgb%2Fpillowfort-mcp/versions/2.0.0"><img src="https://img.shields.io/badge/MCP%20Registry-listed-73EBD0?labelColor=17254B" alt="MCP Registry"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-B7A9FF?labelColor=17254B" alt="MIT 许可证"></a>
</p>

<p align="center"><a href="README.md">English</a> · <b>简体中文</b>　 |　 <a href="#快速开始">快速开始</a> · <a href="docs/clients.md">客户端配置</a> · <a href="docs/tools.md">工具清单</a> · <a href="#常见问题">常见问题</a></p>

**Pillowfort MCP** 是为 [Google Labs Pillowfort](https://labs.google.com/pillowfort/) 开发的非官方模型上下文协议（MCP）服务器。接入 [Codex、Claude Code、Google Antigravity、Cursor 或 VS Code](docs/clients.md) 后，编程助手可以用它创建和修改游戏，在 Chrome 里试玩，再对比截图和比分。服务在本机运行，通过 Playwright 操作 Pillowfort 的英文界面。

## 看 Codex 如何发现多扣的一次射门

![Codex 通过 MCP 试玩 Neon Nine，发现门外点击会扣次数，提交修改后在原位置复测](assets/neon-nine.gif)

在 **Neon Nine** 里，点到左门柱外也会消耗一次射门机会。Codex 请 Pillowfort 把误点改为瞄准提示，重启游戏，再按原来的顺序点击相同位置。

| 试玩操作 | 修改前 | 修改后 |
| --- | --- | --- |
| 射向左上角 | 1 次射门，进 1 球 | 1 次射门，进 1 球 |
| 点击球门外侧 | 射门次数增至 **2 次** | 仍为 **1 次**，提示「AIM INSIDE」 |
| 射向右上角 | 未测试 | 2 次射门，进 2 球 |

[查看点击坐标和验证记录](docs/verification.md#neon-nine)。动图由真实 MCP 截图剪辑而成，添加了字幕并缩短等待时间。Codex 每次操作后都读取计分板，用比分判断修复是否生效。

## 快速开始

### 一行命令接入 Codex

安装 [Node.js 22.14+](package.json)、npm 和桌面版 Google Chrome 后，执行以下命令。首次使用时 npx 会从 npm 下载指定版本，无需克隆仓库。

```sh
codex mcp add pillowfort -- npx -y pillowfort-mcp@2.0.0 --read-only
```

默认示例启用只读模式。使用其他客户端时，选择下方对应的配置方式。

| 客户端 | 接入方式 |
| --- | --- |
| [Codex](docs/clients.md#codex) | 上面的真实试玩使用了这个客户端 |
| [Claude Code](docs/clients.md#claude-code) | 用 `claude mcp add` 注册本地服务器 |
| [Google Antigravity](docs/clients.md#google-antigravity) | 使用 `agy mcp add` 或桌面端 JSON 配置 |
| [Cursor](docs/clients.md#cursor-and-other-stdio-clients-using-mcpservers) | 在 `mcpServers` 下添加配置 |
| [VS Code](docs/clients.md#vs-code) | 在 `servers` 下添加本地 stdio 服务 |

除 Codex 外，表中其他客户端提供配置示例，尚未逐一实测。Windows 用户请参考[配置说明](docs/clients.md#windows-paths)。

### 发送第一条提示词

新开一个助手会话，发送下面这段话。Chrome 弹出后，直接在浏览器里登录。

> 调用 `pillowfort_open` 打开首页，等我登录。收到确认后，用 `pillowfort_list_projects` 列出当前可见的游戏标题，不改动任何项目。

看到自己的游戏标题就说明连接成功了。如果只看到产品介绍，请在该 Chrome 窗口中完成登录后重试。**需要试玩或编辑时**，从客户端配置中移除 `--read-only` 并重新连接。建议保留客户端对写操作的逐次审批。

### 免登录体验游戏编辑

安装 Git、[Node.js 22.14 或更高版本](package.json)、npm 和桌面版 Google Chrome，在终端运行以下命令。

```sh
git clone https://github.com/wasabimlgb/pillowfort-mcp.git
cd pillowfort-mcp
npm ci
npm run demo
```

[本地演示](examples/demo.js)会构建服务，在模拟编辑器里列出项目并起草二段跳改动。看到 `Verified: no message sent.` 就表示验证通过。演示无需 Google 账号，也不消耗生成额度。想直接连接真实项目，可以把最后一条命令换成 `npm run build`。

## 能让助手做些什么？

| 任务 | 可以直接复制的提示词 | 相关工具 |
| --- | --- | --- |
| 检查画面 | 截取当前游戏画面，看看有没有按钮挡住比分。 | `pillowfort_screenshot` |
| 创建游戏 | 起草一个单键控制的月球着陆游戏，初始燃料为三格。先把提示词给我看，不要提交。 | `pillowfort_create_game` |
| 复现问题 | 让游戏获得焦点，在角色落地前连按两次空格，每次按键后截图对比角色位置。 | `pillowfort_pointer`、`pillowfort_key` |
| 修复并复测 | 起草修复多跳问题的请求。经我确认后提交，等生成完成，再重复相同输入并对比结果。 | `pillowfort_edit_game`、`pillowfort_wait_for_generation`、`pillowfort_restart_game` |

[工具清单](docs/tools.md)还包括项目管理、聊天、素材、版本和导出。完整模式注册了 [41 个工具名，含别名](tests/browser.test.js)，[只读模式保留 11 个](tests/session.test.js)。

## 常见问题

### Pillowfort MCP 和 Playwright MCP 有什么区别？

[Playwright MCP](https://github.com/microsoft/playwright-mcp) 提供通用浏览器操作。Pillowfort MCP [使用 Playwright](src/browser/session.ts)，将常见的[游戏开发操作](src/tools/workflows.ts)封装成专用工具。例如，助手可以按标题打开项目，再读取游戏内嵌页面、重放输入、对比分数，省去每次重新查找编辑器控件的步骤。

### 需要安装 Chrome 扩展或申请 API Key 吗？

默认都不需要。独立 Chrome 的登录状态保存在 `~/.pillowfort-mcp/chrome`，同一时间只运行一个使用该目录的服务。操作真实项目需要有 Pillowfort 访问权限的 Google 账号，生成和修改游戏可能消耗额度。

| 想使用的浏览器 | 参数 | 权限与操作 |
| --- | --- | --- |
| 独立 Chrome 窗口 | 无需额外参数 | 在独立窗口里登录一次 |
| 已打开的指定标签页 | `--extension` | 通过 [Playwright Extension](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm) 选择要共享的标签页 |
| 日常 Chrome 会话 | `--cdp` | 在 `chrome://inspect/#remote-debugging` 启用远程调试并授权。此权限覆盖整个浏览器会话。 |

多个项目同时打开时，用 `pillowfort_tabs` 和 `pillowfort_switch_tab` 选择目标。用完后请关闭远程调试。

### 助手可以修改或发布我的游戏吗？

开启写入权限后可以。[创建和编辑工具](src/server.ts)默认只填写草稿，通过这两个工具直接提交需要同时设置 `submit=true` 和 `confirm=true`。通用点击和键盘工具仍可能直接触发修改。请在客户端核对目标项目、公开范围和额度消耗。真实操作会与 Google 通信，助手及其模型也可能收到项目文字和截图。详见[安全和隐私说明](SECURITY.md)。

### 这是 Google 官方服务吗？可以用 npm 安装吗？

这是独立的 [MIT 开源项目](LICENSE)。[npm 包](https://www.npmjs.com/package/pillowfort-mcp)为 `pillowfort-mcp`，[官方 MCP Registry 条目](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wasabimlgb%2Fpillowfort-mcp/versions/2.0.0)为 `io.github.wasabimlgb/pillowfort-mcp`。可运行 `npx -y pillowfort-mcp@2.0.0 --version` 验证安装，预期输出为 `2.0.0`。

### 如何验证安装和生成结果？

`npm test` 检查模拟页面和协议交互，`npm run test:pack` 验证本地安装包，`npm run test:live -- --fresh` 只读检查真实公开页面。详见[验证范围](docs/verification.md)。遇到超时时先查看实际画面和游戏状态，再决定是否重新提交，避免重复消耗额度。

---

<img align="left" src="assets/logo.png" width="64" alt="Pillowfort MCP 吉祥物">

**遇到无法复现的试玩结果？** [提交问题](https://github.com/wasabimlgb/pillowfort-mcp/issues/new)时，请附客户端、Chrome 版本、浏览器连接模式和复现步骤，隐去账号信息及私有项目链接。欢迎查看[贡献指南](CONTRIBUTING.md)。
