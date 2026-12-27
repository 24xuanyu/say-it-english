# 开口说 · Say It

> 别怕说错，先开口。  
> 从四级基础到考研复试口语：四个等级，一步一步把话说完。

**在线练习：** <https://24xuanyu.github.io/say-it-english/> · **GitHub 仓库：** <https://github.com/24xuanyu/say-it-english>

![开口说首页](docs/screenshots/home-desktop.png)

不是背单词，也不是刷题。先选等级，每课练 4 个短句：**先听示范，再跟读，然后录下来回听**。最后有一个「换你开口说」任务，把刚学的表达真的用一次。

默认进入 **L3 复试核心**，适合已经通过四级、但长句表达还不稳、正在准备考研复试的同学。句子一长就卡住，可以切换到 **L2 四级进阶** 补描述、叙事和理由；核心题会了以后，再到 **L4 复试冲刺** 练观点题、材料复述和追问。原来的 **L1 基础开口** 保留在路径里，用来回补日常短句。

## 四个练习等级

| 等级 | 适合谁 | 重点练什么 | 练完能做到 |
| --- | --- | --- | --- |
| **L1 基础开口**（6 课） | 很久没开口，想先热身 | 问好、点单、问路、日常短句 | 用简单句完成生活交流 |
| **L2 四级进阶**（4 课） | 通过四级，但只能说短句 | 描述人与地方、讲经历、给理由、说清选择 | 用 3–4 句把一件事说完整 |
| **L3 复试核心**（4 课，默认） | 正在准备考研复试，先抓必答题 | 自我介绍、读研动机、研究兴趣、读研规划 | 完成 60–90 秒自我介绍，说清四类必答题 |
| **L4 复试冲刺**（4 课） | 核心题会了，但怕观点题和追问 | 两面看问题、材料复述、没听清时稳住、个人特质 | 遇到没准备的问题，也能先稳住再开口 |

**建议怎么选：** 目标明确是考研复试，就从默认的 **L3** 开始。不需要从 L1 一页页补。如果练习时发现「一句话超过十个词就说不完」，先切到 **L2** 练「两个原因 + 一个例子」和「观点—理由—例子」的句型。L3 的四个场景练顺后，再进 L4。

### L3 和 L4 具体练什么

**L3 复试核心**

- 复试自我介绍：礼貌开场、名字和家乡、本科学校与专业、爱好、读研愿望
- 为什么读研、为什么选这里：把动机和择校理由说得具体
- 研究兴趣与本科积累：没有科研经历，也可以从一门课、一篇课程论文说起
- 读研规划与收尾：第一年、第二年、长期目标，以及礼貌结束面试

**L4 复试冲刺**

- 观点题：先用 *That's an interesting question* 稳住，再 *On the one hand ... On the other hand ...*
- 材料复述：先说 *The passage mainly talks about ...*，再转述观点、总结
- 没听清或不会答：请老师换种说法、争取思考时间、诚实说明不熟悉但分享初步理解
- 个人特质追问：优点、真实短板、改进行动、团队合作

每个复试回答的参考范例都附了一句 **「换你来说」提示**：把名字、家乡、学校、专业、研究方向换成你的真实信息，不照背标准答案。

## 为什么适合基础较弱的学生

- **一次只练一小口。** 每课 4 句，句子拆成语块；先跟读，再自己说，不要求一上来就背整段。
- **先解决「不会读」。** 每句都有慢速和原速示范、音标、语块拆分，以及用中文写成的发音小提示。
- **开口的台阶足够低。** 可以只听、只跟读，或者按「录音 → 回听 → 再录一次」练；录音不打分。
- **不会答也有下一步。** 除了 4 句「开口急救包」，L4 还有一套面试救场句，比如 *May I take a moment to organize my thoughts?*
- **复习不用自己记。** 完成一课后，会按 1、3、7、14、30 天的节奏提醒复习；到期的课会出现在首页和对应等级上。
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

## 内容与音频

共 **4 个等级、18 个场景、72 句核心表达**，加 4 句随时能用的急救短句。你选过的等级会记在浏览器里，刷新后仍在原来的等级。

全部 **188 段示范音频** 都随项目一起保存：72 句短句的慢速和原速各一段，18 个「换你说」参考回答的慢速与原速示范，以及急救包的 4 句双速音频。打开页面后听示范不需要联网。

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
- **进度只存在本机浏览器。** 连续天数、完成课程、开口次数等保存在 `localStorage` 的 `say-it-progress-v1` 项里，所选等级保存在 `say-it-level-v1` 项里。换浏览器、清除站点数据后会丢失。
- **不评判发音。** 这里没有语音识别打分。练习方式是「听示范 → 自己说 → 录下来对比」，而不是给发音打一个分数。
- **没有遥测或外链请求。** 字体、图标、音频都在项目里；运行时不请求第三方服务。

## 测试

```bash
npm run check        # 18 个单元测试 + TypeScript 检查 + 生产构建
npm run test:e2e     # 8 个 Playwright 浏览器测试
npm run test:all     # 以上全部
```

端到端测试覆盖：四个等级切换与选择保留、听示范、模拟麦克风录音与回放、完整学完一课、刷新后进度保留、到期复习、重置确认、手机端无法录音时的跳过路径，以及 axe-core 的 WCAG A/AA 自动检查。测试使用的是 Chromium 的假麦克风，不会采集真实声音。

- Windows 上默认使用本机安装的 Microsoft Edge。
- macOS / Linux 上请先运行 `npx playwright install chromium`，再运行端到端测试。

## 项目结构

```text
say-it-english/
├─ src/
│  ├─ App.tsx                  # 页面切换、学习状态、等级选择、持久化
│  ├─ components/
│  │  ├─ HomeView.tsx          # 当前等级、今日练习、等级路径、三步法
│  │  ├─ LevelTabs.tsx         # 四个等级的切换与到期提示
│  │  ├─ PracticeView.tsx      # 听、说、录、回听与「换你说」
│  │  ├─ ProgressView.tsx      # 开口足迹、徽章、等级进度、重置
│  │  ├─ EmergencyKit.tsx      # 四句救场短句弹窗
│  │  └─ AudioButtons.tsx      # 共用双速示范按钮
│  ├─ data/curriculum.json     # 四级课程：文本、翻译、音标、提示
│  ├─ hooks/useRecorder.ts     # 麦克风、MediaRecorder、临时音频地址
│  ├─ lib/progress.ts          # 连续天数、复习间隔、本地存储
│  └─ styles.css               # 响应式视觉样式
├─ public/audio/               # 188 段内置示范音频
├─ scripts/generate-audio.mjs  # 按课程内容重新生成音频
├─ tests/                      # Vitest 单元测试
├─ e2e/                        # Playwright 端到端与无障碍测试
├─ docs/screenshots/           # README 截图
├─ .github/workflows/          # GitHub Pages 自动部署
└─ .devcontainer/              # GitHub Codespaces 配置
```

## 修改练习内容

1. 编辑 [`src/data/curriculum.json`](src/data/curriculum.json)：每个等级在 `levels` 里，`units` 的 `levelId` 指向所属等级；保持 `id` 唯一，并把长句拆成适合朗读的 `chunks`。复试类题目的参考回答可以写 `challenge.adapt`，页面会在范例下显示改写提示。
2. 如果改了句子或加了新句子，运行 `npm run audio` 补齐对应音频。这个脚本使用 [edge-tts](https://github.com/rany2/edge-tts)，需要 Python，并先运行 `python -m pip install edge-tts`；设置 `EDGE_TTS_PYTHON` 可以指定 Python 路径，`npm run audio -- --force` 会重写现有文件。
3. 运行 `npm run check`。单元测试会检查四个等级、每课 4 句、字段是否齐全，以及每句话和每个参考回答的音频是否存在。

默认等级在 [`src/data/curriculum.ts`](src/data/curriculum.ts) 的 `DEFAULT_LEVEL_ID` 里设置（现在是 `interview-core`）。

## 技术栈与素材

React 19 · TypeScript · Vite · Vitest · Playwright · axe-core · lucide-react

标题与英文示范句使用 Fraunces，界面数字与拉丁字母使用 Manrope（两者通过 Fontsource 随项目打包，均为 SIL Open Font License）。示范语音由 `edge-tts` 使用 Microsoft Edge 的 `en-US-JennyNeural` 神经语音合成，已作为静态文件保存，不需要在运行时联网。

复试题目与参考答案是通用练习范例，不针对某一所学校；请按目标院校当年的复试要求和自己的真实经历准备。
