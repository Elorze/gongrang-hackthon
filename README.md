# 共壤 · 大理黑客松（Gongrang Hackathon）

本仓库是本次黑客松的交付代码。**请先看主网页/平台，再按需对照 Semi / Rice 配套改动。**

仓库地址：https://github.com/Elorze/gongrang-hackthon

## 目录怎么看

| 路径 | 是什么 | 评审建议 |
|------|--------|----------|
| **`project/`** | **本次黑客松主交付**：共壤网页与平台（前端、后端、九华资源地图、需求/任务、Semi 登录、Rice Payout 发放等） | **从这里开始看** |
| **`related/`** | 为打通 Semi ↔ Rice 积分/发放，在上游 Semi / Rice 上做的**配套修改 diff 快照**（不是主站） | 想核对「改了哪些上游代码」时看这里 |
| `handoff/` | 源码交付时的版本快照说明 | 可选 |
| `README-源码交付.md` | 原始源码交付包说明 | 可选 |

> `rice-front` 本次未改，未收录。

## 主交付（`project/`）

黑客松主站与平台改动都在这里，例如：

- 九华资源地图、星图 / CCTI、需求与任务工作流
- 双合同 / 协议工具箱
- Semi OAuth 登录接入
- Rice Payout App 动态发放（赏金、需求、管理端）

日常开发入口仍可参考 `project/REBUILD.md` 与 `README-源码交付.md`。

## 配套改动（`related/`）

主站要调用 Semi 钱包侧的积分能力，以及 Rice 侧的 Semi Bridge / Payout API。这些改动**不在本仓可运行源码里**，而是以 **diff / patch** 形式归档，方便比赛方对照：

- 上游 Semi：[`nantang-dao/semi-app`](https://github.com/nantang-dao/semi-app)、[`nantang-dao/semi-backend`](https://github.com/nantang-dao/semi-backend)
- 上游 Rice：[`xjdao2025/rice`](https://github.com/xjdao2025/rice)

详细文件列表、commit、以及如何阅读 patch，见 **[`related/README.md`](related/README.md)**。

## 说明

- 本仓**不包含**真实 `.env`、密钥与生产数据；配置请用各目录下的 `.env.example`。
- `related/` 仅为黑客松集成参考快照，版权与上游项目归属仍以原仓库为准。
