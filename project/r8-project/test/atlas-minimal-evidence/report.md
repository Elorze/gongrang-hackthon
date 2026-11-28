# 星图极简 — 本地 renderer 验收

生产修改仅 `deploy/public-member/preview-ripple/quartz-atlas-main.js`；新增 `test/atlas-minimal.test.mjs` 与本证据目录。没有远端部署，没有编辑外层空间入口、人物 JSON、cloud entry 或工作区。

- 真正移除 header/footer/nav、标题/计数、说明和 3D/加减/全览元素，并移除它们的事件初始化、output 写入与布局避让。默认手势直接 orbit，不读取已不存在的控件状态。人物/关系详情标题、关闭与虚构声明保留；图谱数据与配色/投影未改。
- TDD：最小测试先执行，实际输出 `tests 1 / pass 0 / fail 1`，断言列出原有 `<header>`、`<footer>` 与 3D/缩放按钮；随后修改。最终本任务 `tests 3 / pass 3 / fail 0`（unit-green.log），生产脚本 `node --check` 成功。
- 全套实际执行：`node --test test/*.test.mjs` 为 `tests 17 / pass 14 / fail 2 / skipped 1`，见 full-suite.log。失败一为并行任务的全文件哈希保护（当前首先命中 direct-discussion.mjs；此前也命中过本次获准修改的 quartz-atlas-main.js），需父 agent 协调更新保护边界。失败二为本机缺少 jose，staging-ui 不能导入 semi-login/auth.mjs。未修改越界文件或安装共享依赖。

## 浏览器真实输入

Ego taskspace 77；本机独立服务端口 17432。页面明确是 renderer fixture：运行真实修改后的 atlas 脚本和当前 detail JSON，但没有云端 staging、开场渲染或真实交流空间集成。fixture 中空间链接只进入标注的本地目标。

- 桌面原生鼠标拖动：yaw .46 → 1.54，pitch -.24 → .12；拖动不打开详情。
- 原生 wheel：z 1 → 1.552707218511336。
- 原生人物点击和坐标双击：人物 0 社区园艺实践者；原生关闭正常。
- 原生关系中点：关系 1 土壤观察者 ↔ 自然教育协作者；打开/关闭正常。
- 390×844 Chromium CDP touch emulation：原生触摸 orbit，双指 span 100→140，z 1→1.4；人物0、关系7打开并触摸关闭；触摸独立空间链接到 fixture-space。
- 两次成功完整验收均无 window error / unhandled rejection。desktop-results.json 与 touch-results.json 保存实际状态。
- 01–09 PNG 为实际截图，已查看 overview、桌面关系卡、窄屏人物卡；没有星图标题/操作框，人物详情虚构声明和关闭保留。截图不是手势证明，手势状态记录和原生输入脚本配套。

## 验收工具问题与边界

原生 SVG selector dblclick 曾落在错误图元，改用由实际 picker 验证的原生坐标 double click 后通过。触摸第一次在既有桌面 tab 无输入事件，使用同一 taskspace 的独立触摸 tab p2 成功；窄屏关系中点需按整数 CSS 坐标检查周围 ±1 像素稳定拾取，避免测试落在邻近节点。

仍需父 agent：协调全套哈希保护测试、提供/安装真实 staging 依赖、在整合后的真实入口验收开场→图谱→实际空间往返与云端状态。本证据不声称云端或物理手机已验证。17432 临时服务与本次浏览器空间验收后关闭。
