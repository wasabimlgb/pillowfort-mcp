# Google Labs Pillowfort MCP 游戏开发服务器

![Codex 通过 Pillowfort MCP 试玩 Neon Nine，发现门外点击会扣次数，提交修改并复测](assets/neon-nine.gif)

**Neon Nine 真实试玩** · Codex 点击球门外侧，发现误扣了一次射门机会。Pillowfort 修改游戏后，Codex 在同一位置复测，游戏提示重新瞄准，尝试次数仍为 1。[查看前后对照](docs/verification.md#neon-nine)。动图由真实 MCP 截图剪辑，添加了字幕并缩短了等待时间。

[English](README.md) · [Google Antigravity](docs/clients.md#google-antigravity) · [客户端配置](docs/clients.md) · [工具清单](docs/tools.md)

这是非官方的本地 stdio MCP 服务，通过 Chrome 操作 Google Labs Pillowfort 的英文界面。需要 Node.js 22.14+、npm、桌面版 Chrome 和可访问 Pillowfort 的账号。尚未发布到 npm。

## 免登录体验

安装 Git 后运行以下命令。[本地演示](examples/demo.js)通过真实 MCP 工具读取模拟游戏 Moon Hopper，起草二段跳改动，并核对草稿没有发送。无需 Google 账号或生成额度。

```sh
git clone https://github.com/wasabimlgb/pillowfort-mcp.git
cd pillowfort-mcp
npm ci
npm run demo
```

## 如何接入 Codex、Claude Code、Google Antigravity 或 Cursor？

在项目目录执行以下命令。已配置本地 index.js 的用户只需重新构建并新开会话。

```sh
npm run build
codex mcp add pillowfort -- node "$PWD/index.js" --read-only
```

上面的配置只允许查看。试玩和编辑需要移除 --read-only 并重新连接。[其他客户端配置](docs/clients.md)提供 Claude Code、Google Antigravity 和 Cursor 示例。

首次让助手调用 pillowfort_open。在弹出的独立 Chrome 窗口登录，然后让助手读取项目。登录信息保存在 ~/.pillowfort-mcp/chrome，同一时间只运行一个使用此目录的服务。不要在聊天里提交密码或验证码。

## 可选参数

- 默认使用独立持久化配置，不需要扩展。
- --extension 通过 Playwright Extension 分享默认 Chrome 配置中的指定标签页。
- --cdp 通过 Chrome 内置远程调试连接现有会话，需要在 chrome://inspect/#remote-debugging 开启并授权。此模式可访问整个浏览器，用完请关闭远程调试。
- --read-only 隐藏写操作，只保留 11 个查看和导航工具，可与任一模式组合。

建议从“列出当前项目，不更改任何内容”开始。使用 create_game 或 edit_game 默认只填写草稿。提交生成需要 submit 和 confirm 同时为 true。通用点击、按键和拖动可直接触发操作，客户端应逐次审批。删除、发布、覆盖、上传和额度消耗前请核对目标和影响。

## 验证

npm test 使用隔离 Chrome 和模拟页面。npm run test:pack 在临时目录安装本地包。npm run test:live 只读检查真实网页，运行前请关闭使用相同配置的客户端。模拟测试不代表真实账号的付费或发布流程已通过。详见[测试范围](docs/verification.md)和[安全说明](SECURITY.md)。
