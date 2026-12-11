# squishy 可爱捏

一个可以在浏览器里玩的 3D 捏捏合集，收录奶酪毛巾卷、夹心巧克力等作品。有的松手后会慢慢回弹，有的捏深了会碎裂。部分作品还能看到包装薄膜随按压起皱，听到窸窣声。

## 在线玩

**[打开 squishy 可爱捏](https://squishy-kawaii-mobile.pages.dev/)**

打开网页就能玩。首页是奶酪毛巾卷，点橱窗图标可以切换作品。

- 用鼠标或手指**按住模型拖捏**，松手看看它怎么恢复。用键盘时，可以先选中画面，再按空格键。
- 拖动模型周围的空白处，**换个角度看**。
- 点**「复原」**，让作品回到初始状态。

## 想做自己的捏捏？

这个仓库整理了六步制作流程。你可以从自己的参考图出发，完成建模、材质与手感、网页交互、薄膜与音效，以及作品展示和上线。 [阅读完整的 Skill](SKILL.md)

球体示例展示了按压凹陷、整体压缩和松手回弹的实现。 [查看示例源码](assets/demo/)

## 安装 Skill

下载或克隆整个 `squishy-interaction-kit` 文件夹，放进你使用的工具的个人 Skill 目录。保留 `SKILL.md` 和它旁边的 `assets/`，这样 Agent 可以按需读取球体示例的源码。

| 工具 | 文件夹位置 |
| --- | --- |
| Codex | `~/.agents/skills/squishy-interaction-kit/` |
| Claude Code | `~/.claude/skills/squishy-interaction-kit/` |

用 Git 安装到 Codex，可以运行下面两行。用 Claude Code 时，把目标目录换成表中的对应路径。

```sh
mkdir -p ~/.agents/skills
git clone https://github.com/lmx0824/squishy-interaction-kit.git ~/.agents/skills/squishy-interaction-kit
```

也可以在 GitHub 下载 ZIP，解压后把整个文件夹移到对应目录。 [Codex 安装目录说明](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills) · [Claude Code 安装目录说明](https://code.claude.com/docs/en/skills#skills-locations)

## 一句话用法

把参考图发给你的 Agent，再告诉它你想做什么。

> 用 squishy-interaction-kit 帮我把这张参考图做成一个浏览器里可以捏的 3D 作品。按压和回弹可以参考附带的球体示例。
