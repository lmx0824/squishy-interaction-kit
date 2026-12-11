# 3D 捏压交互工具包

从 squishy-kawaii 提取的 3D 捏压实现。示例由代码生成一个球体，演示按压凹陷、整体压缩和松手回弹。

## 运行示例

需要 Node.js 18 或以上，以及 Python 3。

```sh
npm ci
npm run build
npm run preview
```

打开 [本地预览](http://127.0.0.1:8080/)。用鼠标或手指按住球体，松开看回弹。也可双指捏合，或把焦点移到画布后按空格。

## 复用

| 文件 | 功能 |
| --- | --- |
| [squeeze.js](assets/demo/src/squeeze.js) | 按压深度、压缩延迟和回弹时间 |
| [skin.js](assets/demo/src/skin.js) | 局部凹陷、整体压缩、法线与光照 |
| [pick.js](assets/demo/src/pick.js) | 拾取压缩网格并还原接触位置 |
| [play.js](assets/demo/src/play.js) 和 [trackpad.js](assets/demo/src/trackpad.js) | 接入鼠标、触屏、触控板和键盘 |
| [SKILL.md](SKILL.md) | 给 Codex 的实现与调试说明 |

手感调试见[揉捏手感](references/squeeze-feel.md)，模型加载和静态发布见[部署说明](references/deployment.md)。Three.js 的许可证随源码保存在 [three.LICENSE.txt](assets/demo/src/vendor/three.LICENSE.txt)。
