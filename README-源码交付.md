# 共壤当前网站完整源码交付

本包包含当前网站采用的完整原生社区源码，以及开场动画、星图、Semi 接入、已公开案例素材和当前部署文件。不是单独的静态展示页，也不是只有打包后的前端。

## 目录

- `project/source/`：完整社区前端、后端、数据库 schema/migrations、测试及许可证。
- `project/r8-project/`：开场/星图的源码与必需资源、现有身份接入服务、普通任务和 NT 草稿准备模块。
- `project/deploy/`、`project/integration-preview/`：现有构建、部署与集成工具。
- `project/rebuild.py`、`project/REBUILD.md`：随源码交付的重建入口与说明。依赖正常的 npm registry 网络访问；没有打包 node_modules。
- `published-frontend/`：本次实际上线的正式前端静态产物及原 manifest，可与源码重建结果核对。
- `deployment-current/`：当前 Nginx 接入配置、入口导航脚本和云端部署/启动的源脚本。脚本保留执行时的路径与机器假设，换机器部署前需要开发者调整；它们不是可无条件重复运行的自动安装器。
- `handoff/`：当前版本、功能边界和原生自托管说明。
- `DELIVERY-MANIFEST.json`：本交付包每个文件的大小及 SHA-256，另有包外 SHA256SUMS。

## 当前已上线的入口规则

1. 首页先进入 `/journey/`，保留开场动画和星图。
2. 点击交流空间进入完整原生社区。
3. 未登录进入 `/v2/login`，不再显示蓝色 Commonly 宣传页；页面提供“使用 Semi 登录”。
4. 后端、身份服务和案例资产保留；这次移除宣传页只更新了前端静态文件。

源码基线为 `gongrang-no-marketing-source-v1.tgz`（SHA-256：e5cec71a58a845082b26f538d310d3bf0ed023c259b37b4e73bfb7daf009f930）。已发布前端为 `gongrang-no-marketing-frontend-cloud-v1.tgz`（SHA-256：9190305dad24a096af2d51cad841bfdb0dd4f17098e982cfd28129e82b37c9c8）。主后端/r8 仍基于固定 runtime 01342ed2495ac9705651b5826ae9f6ab85c615cc5961abff9f5ebcc84e515170，不应把前端新版本误当成该旧 runtime 的完整字节副本。

## 有意不包含

真实 `.env`、SSH 私钥、OAuth/JWT/HMAC 密钥、登录 Cookie/token、数据库与用户上传、私密草稿内容、原始私聊/供应商响应、node_modules、Git 对象和重复测试工作目录。源码中的 `.env.example` 等仅为配置示例。运行一个新实例时需要在私有环境重新配置凭据与数据库；不能把本包当作服务器数据备份。

原项目 LICENSE/NOTICE 保留，源码与已公开素材的权利边界不因本次打包改变。

## 完成状态说明

- 已发布：完整原生程序的入口、Semi 登录入口、原开场/星图、移除蓝色宣传中间页、已公开三个案例及素材。
- 不等于全部功能验收完成：本人通过 Semi 授权后完整返回与登录后的全流程、所有外部工具/Agent provider、全部工作流和服务器开机自动启动仍需后续确认。
- NT 目前是草稿/准备层，真实购买、发布前锁预算、结算退款和付费 Agent 履约尚未完成，资金执行保持关闭。
- 未采用的历史迁移 v3 草案及重复候选不混入当前主源码；旧站测试记录也没有冒充新站正式数据导入。

本次仅打包与校验文件完整性/敏感信息，不额外重新构建或运行产品测试。
