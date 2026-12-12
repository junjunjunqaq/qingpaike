# 轻排课 · Studio Scheduler

> **轻量、零外部依赖的普拉提 / 瑜伽 / 团课小班可视化排课与意向收集系统**  
> **A lightweight, zero-dependency visual group-class scheduler & member availability collector for Pilates/Yoga/Fitness studio teachers.**

[中文说明](#中文说明) | [English](#english)

<p align="center">
  <img src="docs/demo.gif" alt="轻排课功能演示 / Demo" width="880">
</p>

---

<a id="中文说明"></a>
## 中文说明

### 🎯 应用场景

专为 **包月小班课 / 团课老师、个人工作室** 打造，解决每次开新期次时最耗时的痛点：
- 微信群里翻 `#接龙` 统计每个人的空余时间，容易漏看或算错；
- 有的班差 1 个人成班、有的班超员，不知道把哪位学员调剂过去最合适；
- 老师有时候**先定好每周固定课表**再统计人数，有时候**只定课程主题**、需要收集学员方便的时间再决定何时开班；
- 排完课还要手动拼图、隐藏隐私信息再发回微信群。

### ✨ 核心功能与优势

1. **双排课模式自由切换（固定课表 / 主题征集）**
   - **固定课表模式**：老师先设定每周课程时段与人数上下限，收集会员意向后自动凑班排课。
   - **主题征集模式**：老师只需设定本期课程主题（如 `基础核心训练`、`肩背体态舒展`），收集每位会员想上的主题与有空时间，看板按热度统计时段人数，一键转为正式课表并排课。
2. **微信 `#接龙` 智能导入（支持可选大模型 API）**
   - 直接粘贴微信群 `#接龙` 原文，自动识别课程与会员意向（支持 `1️⃣4️⃣`、`2➕3`、`3.5`、`周二晚8`、`主题1优先于2` 等多种习惯写法）。
   - 同时支持「仅导入课程（暂无接龙记录）」及配置 OpenAI 兼容接口进行 AI 语义识别。
3. **免登录微信 H5 填报链接（推荐）**
   - 一键复制专属期次链接发到微信群，会员点开即可填写「昵称 + 手机后4位」，无需注册登录、也无法访问管理后台。
   - **固定课表模式**下可区分 **★ 必上** / **✓ 可选** 与每周希望节数；**主题征集模式**下可分主题配对空闲时间并设置每周期望节数。老会员输入相同昵称+尾号可回显修改。
4. **可视化排课看板 + 智能补位建议**
   - **一键自动排课 & 锁定重排**：先满足「必上」和约束较紧的学员，支持锁定（🔒）已确认坑位后重排未锁定人员。
   - **拖拽微调 + 有空时段高亮**：拖起会员卡片时，课表自动用虚线框标出她有空的其它时段。
   - **跨班补位建议**：自动发现差 1~2 人成班的课程，提示可从已成班课程调剂过来的学员，一键采纳。
   - **会员软删除与恢复**：误移除的会员收纳到右侧「已隐藏列表」，可随时展开恢复或彻底删除。
5. **一键导出课表图 & 文字汇总**
   - 自动生成适合发微信群的 PNG 课表图与文字版排课结果；仅对重名会员保留手机后 4 位区分，其余自动隐藏尾号保护隐私。
6. **零第三方 npm 依赖，单端口开箱即用**
   - 仅依赖 **Node.js (>= 22.5.0)** 内置 `http` 与 `node:sqlite`，无需安装任何 npm 包或独立数据库服务。
7. **数据导出与备份恢复**
   - 教师可在工作台左下角一键把当前账号下全部期次（含时段、会员、排课与锁定状态）导出为 JSON 备份文件；需要时用「导入备份恢复」还原。导入前会二次确认，且会覆盖当前账号下的全部期次。

### 📸 界面截图

| 老师可视化排课工作台 | 微信 `#接龙` 智能导入 |
| :---: | :---: |
| ![老师工作台](docs/workbench.png) | ![接龙导入](docs/import-solitaire.png) |

| 主题征集时间投票统计看板 | 会员端微信 H5（主题征集模式） |
| :---: | :---: |
| ![主题征集看板](docs/topic-board.png) | ![H5 填报端](docs/h5-topic-mode.png) |

### 🚀 部署指南

> **环境要求**：Node.js **22.5.0 及以上**（使用了内置 `node:sqlite` 模块）。

#### 方式零：WorkBuddy 在线版（无需服务器 / 域名 / 内网穿透，推荐给老师）

> **在线试用 / 使用地址**：<https://qingpaike-scheduler.app.workbuddy.host/?sharecode=XWIIMLNA3U>

这是本项目通过 WorkBuddy「发布为应用」托管的在线版本。老师与会员用浏览器或微信直接打开链接即可使用，**不需要安装 WorkBuddy 客户端**，也不需要自己配置服务器、域名或内网穿透。数据保存在 WorkBuddy 为该应用分配的云端沙箱中，按教师账号隔离；本地 `data/` 目录不保存云端数据。

- 老师：打开链接 → 注册教师账号 → 建期次/排课 → 复制填表链接发微信群。
- 会员：打开填表链接，免登录填写昵称与手机后 4 位。
- 维护者：代码更新后重新发布到同一目录即可，**分享链接保持不变**；如需迁移数据，请先在工作台导出 JSON 备份。
- 管理入口：WorkBuddy「设置 — 数据管理 — 应用」。

#### 方式一：在自己电脑上运行（个人自用推荐）

```bash
git clone https://github.com/junjunjunqaq/qingpaike.git
cd qingpaike

# 1) 单人免登录模式（本机自用推荐，打开即进入工作台）
npm run start:single
# 或：node server.js --no-auth
# 或 Linux/macOS: DISABLE_AUTH=1 node server.js

# 2) 默认带账号密码保护模式（推荐用于公网可访问的环境）
npm start
```

启动后浏览器访问：`http://localhost:8080`。数据默认保存在 `./data/scheduler.db`。

> **💡 本机运行也想发链接给微信群填写？**  
> 如果没有云服务器和域名，可以在本机启动服务后配合 [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) 临时穿透一个 HTTPS 链接：  
> `cloudflared tunnel --url http://localhost:8080`  
> 用生成的 `https://*.trycloudflare.com` 域名打开工作台再复制填表链接发群即可（注意：临时隧道关闭后链接会失效，长期使用建议部署到云服务器或绑定固定域名隧道）。

#### 方式二：部署到云服务器（Ubuntu / Linux + systemd + Nginx）

1. **上传代码并安装 Node.js (>= 22.5)**：
   ```bash
   sudo mkdir -p /opt/qingpaike/data
   # 将项目文件上传至 /opt/qingpaike
   ```
2. **创建 systemd 服务** `/etc/systemd/system/qingpaike.service`（公网部署请保持默认开启登录鉴权，**不要**设置 `DISABLE_AUTH=1`）：
   ```ini
   [Unit]
   Description=Qingpaike Studio Scheduler
   After=network.target

   [Service]
   Type=simple
   User=ubuntu
   WorkingDirectory=/opt/qingpaike
   Environment=PORT=8080
   Environment=DATA_DIR=/opt/qingpaike/data
   ExecStart=/usr/bin/node /opt/qingpaike/server.js
   Restart=always
   RestartSec=3

   [Install]
   WantedBy=multi-user.target
   ```
   启动并设置开机自启：
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now qingpaike
   ```
3. **配置 Nginx 反向代理（建议开启 HTTPS，支持手机端一键复制链接/图片）**：
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://127.0.0.1:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

### ⚙️ 环境变量说明

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP 服务监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `DATA_DIR` | `./data` | SQLite 数据库文件（`scheduler.db`）存放目录 |
| `DISABLE_AUTH` | `false` | 设为 `1` / `true`（或启动加 `--no-auth`）开启单人免登录模式；公网部署请保持关闭 |

---

<a id="english"></a>
## English

### 🎯 Overview & Use Cases

**Qingpaike (轻排课 · Studio Scheduler)** is a zero-dependency visual scheduling and member availability collection web app built for **Pilates, Yoga, and small-group fitness instructors**.

It streamlines the recurring monthly/weekly scheduling workflow:
- Collecting member availability from WeChat group `#接龙` posts or via a mobile-friendly H5 link;
- Supporting both **Fixed Weekly Slots** and **Topic-First Collection** (teachers announce class themes first, members submit preferred themes & free times, and the teacher finalizes the hottest slots);
- Resolving class formation constraints (min/max capacity), suggesting cross-class rebalances, and exporting privacy-safe schedule posters.

### ✨ Key Features

- **Dual Scheduling Modes (`Fixed` & `Topic Collection`)**: Switch seamlessly between fixed weekly timetables and topic-first availability voting.
- **Smart WeChat `#接龙` Parser (+ Optional LLM Support)**: Paste group solitaire text to auto-extract courses/themes, member selections, and exception notes; optionally connect any OpenAI-compatible API for semantic parsing.
- **No-Login Mobile H5 Collection Link**: Share `?s=<scheduleId>` in group chats. Members enter `Nickname + Last 4 digits of phone` to select **Must / Available** slots (or pair themes with custom times in Topic mode) without seeing other members' data.
- **Visual Board, Auto-Scheduler & Rebalance Suggestions**: Lock confirmed seats (🔒), drag-and-drop members (with available slots highlighted in dashed outlines), apply one-click cross-class suggestions, and soft-delete/restore members.
- **One-Click Poster & Text Export**: Generates a shareable PNG timetable and text summary while automatically masking phone suffixes except for duplicate nicknames.
- **Zero External Dependencies**: Runs on pure **Node.js (>= 22.5.0)** with built-in `http` and `node:sqlite`.
- **Backup & Restore**: Export all schedules of the signed-in teacher (slots, members, assignments and locks) to a JSON file, and restore it later. Import asks for confirmation and replaces all existing schedules of that teacher.

### 🚀 Quick Start & Deployment

> **Requirement**: Node.js **>= 22.5.0** (uses built-in `node:sqlite`).

#### Option 0: WorkBuddy hosted edition (no server / domain / tunnel required)

> **Live app**: <https://qingpaike-scheduler.app.workbuddy.host/?sharecode=XWIIMLNA3U>

This is the online edition published through WorkBuddy's "Publish App" capability. Teachers and members only need a browser or WeChat — **no WorkBuddy client installation**, and no server, domain or tunnel setup. Data lives in the app's cloud sandbox and is isolated per teacher account; the local `data/` directory is not used by the hosted edition.

- Teachers: open the link → register → create a schedule → copy the member form link into a WeChat group.
- Members: open the form link and submit without an account.
- Maintainer: republish from the same directory after code changes; **the share link stays the same**. Export a JSON backup before migrating data.
- Manage it in WorkBuddy under **Settings — Data Management — Apps**.

#### Option 1: Local / Personal Use (Single-User Mode)

```bash
git clone https://github.com/junjunjunqaq/qingpaike.git
cd qingpaike

# Start without login screen (recommended for local personal use)
npm run start:single
# Equivalent to: node server.js --no-auth  (or DISABLE_AUTH=1 node server.js)
```

Open `http://localhost:8080`. Your data is stored locally in `./data/scheduler.db`.

To share the H5 collection link from your local machine without a public server, you can expose port `8080` temporarily via [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/):
```bash
cloudflared tunnel --url http://localhost:8080
```

#### Option 2: Public Server Deployment (Auth Enabled)

For public-facing deployments, keep authentication **enabled** (`npm start` / `node server.js`) so teacher dashboards remain password-protected (`scrypt` salted hash) while member H5 links (`?s=<id>`) stay publicly accessible:

```bash
PORT=8080 DATA_DIR=/opt/qingpaike/data node server.js
```

Place behind **Nginx + HTTPS** (recommended for mobile clipboard APIs) and manage with `systemd` or `pm2`.

### ⚙️ Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP server port |
| `HOST` | `0.0.0.0` | Bind address |
| `DATA_DIR` | `./data` | Directory where `scheduler.db` is stored |
| `DISABLE_AUTH` | `false` | Set to `1` / `true` (or pass `--no-auth`) for single-user no-login mode; keep disabled on public servers |

### 📄 License

[MIT](LICENSE)
