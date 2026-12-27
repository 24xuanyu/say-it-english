# 开口说 · Say It

> 别怕说错，先开口。  
> 给英语基础较弱的学生的零压力英语口语练习小站。

**在线练习：** <https://24xuanyu.github.io/say-it-english/> · **GitHub 仓库：** <https://github.com/24xuanyu/say-it-english>

![开口说首页](docs/screenshots/home-desktop.png)

不是背单词，也不是刷题。每一课只围绕一个生活场景，练 4 个短句：**先听示范，再跟读，然后录下来回听**。最后还有一个小任务，把刚学的几句话真的用一次。

## 为什么适合基础较弱的学生

- **一次只练一小口。** 每课 4 句，课件在首页随时可点，不需要先背完一整段对话。
- **先解决「不会读」。** 每句都有慢速和原速音频、音标、语块拆分，以及用中文写成的发音小提示。
- **开口的台阶足够低。** 可以只听、只跟读，或者按「录音 → 回听 → 再录一次」来练；录音不打分。
- **卡住时有救场句。** 「开口急救包」里有 4 句随时能用的表达，例如 *Could you say that again?*。能把「我不会」换成一句英语，就已经在开口了。
- **复习不用自己记。** 完成一课后，会按 1、3、7、14、30 天的节奏提醒复习；到期的课会出现在首页。
- **没有排行榜，也没有 AI 打分。** 只记录开口次数、连续天数、学完的短句和复习日期。重点不是完美，而是敢说。

| 练习页 | 我的进步 |
| --- | --- |
| ![一句一句地听、说、录](docs/screenshots/practice-desktop.png) | ![连续天数和开口足迹](docs/screenshots/progress-desktop.png) |

<p align="center">
  <img src="docs/screenshots/home-mobile.png" alt="手机上的开口说首页" width="300" />
</p>

<details>
<summary>看看「开口急救包」</summary>

![开口急救包](docs/screenshots/emergency-kit.png)

</details>

## 内容一览

6 个生活场景，共 24 句核心表达，加上 4 句救场短句：

| 课 | 场景 | 学完能做到 |
| --- | --- | --- |
| 01 | 第一次见面 | 问好、说名字、介绍来自哪里、说自己的身份 |
| 02 | 见面聊两句 | 问好、回应，再问问对方的名字和职业 |
| 03 | 在咖啡馆点单 | 点饮品、说尺寸、堂食或打包 |
| 04 | 问路不慌张 | 礼貌问路，确认距离，请对方在地图上指一下 |
| 05 | 在餐厅点餐 | 要菜单、指菜、说忌口、结账 |
| 06 | 把聊天继续下去 | 聊爱好、回应共鸣、说保持联系 |

全部 **68 段示范音频** 都随项目一起保存：每句慢速和原速各一段，另含 6 段「换你说」参考回答的慢速与原速示范，以及急救包的双速音频。打开页面后听示范不需要联网。

## 在线练习

直接打开 <https://24xuanyu.github.io/say-it-english/> 就能开始，电脑和手机都可以用。页面通过 HTTPS 提供，第一次录音时请允许浏览器使用麦克风。

公开网页由 GitHub Pages 托管。每次推送到 `main` 分支，GitHub Actions 都会先运行单元测试、执行生产构建，再更新网页；工作流配置在 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)。网页只包含静态文件，练习记录保存在你自己的浏览器里。

## 本地运行

需要 [Node.js](https://nodejs.org/) 20.19 或更高版本、npm，以及较新的 Chrome 或 Edge。

```bash
git clone https://github.com/24xuanyu/say-it-english.git
cd say-it-english
npm install
npm run dev
```

打开终端里显示的地址（默认是 <http://127.0.0.1:5173/>）。

- 麦克风只能在 `localhost` 或 HTTPS 页面中使用，不要直接双击 `index.html`。
- 第一次点「开始录音」时，请在浏览器弹窗里点「允许」。
- 想检查生产构建，可以运行 `npm run build`，再运行 `npm run preview`（默认是 <http://127.0.0.1:4173/>）。

### 用 GitHub Codespaces 打开

想改代码或不想在本机装环境，可以在 GitHub 仓库页点 **Code → Codespaces → Create codespace on main**。仓库已带有 `.devcontainer` 配置，会安装依赖；随后在终端运行：

```bash
npm run dev -- --host 0.0.0.0
```

再到编辑器的 **Ports** 面板打开 5173 端口的转发地址即可，麦克风在 HTTPS 转发地址里可用。Codespaces 的可用时长取决于你账号的额度。

## 隐私与边界

- **没有账号和后端。** 所有练习内容都是项目里的静态文件，不需要注册、登录或连接数据库。
- **录音没有上传。** 录音由浏览器 `MediaRecorder` 在本机处理，只生成当前页面的临时音频地址；切换句子、离开练习或刷新页面时会释放。页面没有上传录音的接口。
- **进度只存在本机浏览器。** 连续天数、完成课程、开口次数等保存在 `localStorage` 的 `say-it-progress-v1` 项里。换浏览器、清除站点数据或重置学习进度后会丢失。
- **不评判发音。** 这里没有语音识别打分。练习方式是「听示范 → 自己说 → 录下来对比」，而不是给发音打一个分数。
- **没有遥测或外链请求。** 字体、图标、音频都在项目里；运行时不请求第三方服务。

## 测试

```bash
npm run check        # 18 个单元测试 + TypeScript 检查 + 生产构建
npm run test:e2e     # 7 个 Playwright 浏览器测试
npm run test:all     # 以上全部
```

端到端测试覆盖：听示范、模拟麦克风录音与回放、完整学完一课、刷新后进度保留、到期复习、重置确认、手机端无法录音时的跳过路径，以及 axe-core 的 WCAG A/AA 自动检查。测试使用的是 Chromium 的假麦克风，不会采集真实声音。

- Windows 上默认使用本机安装的 Microsoft Edge。
- macOS / Linux 上请先运行 `npx playwright install chromium`，再运行端到端测试。

## 项目结构

```text
say-it-english/
├─ src/
│  ├─ App.tsx                  # 页面切换、学习状态、持久化
│  ├─ components/
│  │  ├─ HomeView.tsx          # 今日练习、学习路径、三步法
│  │  ├─ PracticeView.tsx      # 听、说、录、回听与「换你说」
│  │  ├─ ProgressView.tsx      # 开口足迹、徽章、课程进度、重置
│  │  ├─ EmergencyKit.tsx      # 四句救场短句弹窗
│  │  └─ AudioButtons.tsx      # 共用双速示范按钮
│  ├─ data/curriculum.json     # 课程文本、翻译、音标、提示
│  ├─ hooks/useRecorder.ts     # 麦克风、MediaRecorder、临时音频地址
│  ├─ lib/progress.ts          # 连续天数、复习间隔、本地存储
│  └─ styles.css               # 响应式视觉样式
├─ public/audio/               # 68 段内置示范音频
├─ scripts/generate-audio.mjs  # 按课程内容重新生成音频
├─ tests/                      # Vitest 单元测试
├─ e2e/                        # Playwright 端到端与无障碍测试
├─ docs/screenshots/           # README 截图
├─ .github/workflows/          # GitHub Pages 自动部署
└─ .devcontainer/              # GitHub Codespaces 配置
```

## 修改练习内容

1. 编辑 [`src/data/curriculum.json`](src/data/curriculum.json)，保持 `id` 唯一，并把长句拆成适合朗读的 `chunks`。
2. 如果改了句子或加了新句子，运行 `npm run audio` 补齐对应音频。这个脚本使用 [edge-tts](https://github.com/rany2/edge-tts)，需要 Python，并先运行 `python -m pip install edge-tts`；设置 `EDGE_TTS_PYTHON` 可以指定 Python 路径，`npm run audio -- --force` 会重写现有文件。
3. 运行 `npm run check`。单元测试会检查 6 课 × 4 句、字段是否齐全，以及每句话的音频是否存在。

## 技术栈与素材

React 19 · TypeScript · Vite · Vitest · Playwright · axe-core · lucide-react

标题与英文示范句使用 Fraunces，界面数字与拉丁字母使用 Manrope（两者通过 Fontsource 随项目打包，均为 SIL Open Font License）。示范语音由 `edge-tts` 使用 Microsoft Edge 的 `en-US-JennyNeural` 神经语音合成，已作为静态文件保存，不需要在运行时联网。
