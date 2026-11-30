# 配套改动快照（Semi / Rice）

这里**不是**黑客松主网页。主交付在仓库根目录的 `project/`。

本目录只归档：为让主站完成 **Semi 登录 + Rice 链下积分查询/转账 + Payout 动态发放**，在上游 Semi / Rice 上新增或修改的代码 **diff**，方便评审直接看到「改了什么」。

未收录：`rice-front`（本次无改动）。

## 怎么读

1. 先看各仓库对应的 `*-commits.txt`（提交说明）和 `*-stat.txt`（改了哪些文件）。
2. 需要逐行对照时，打开 `diffs/*.patch`。
3. patch 相对的是各上游仓库当时的 `main`（Rice 的黑客松相关 patch 见下方说明）。

```text
related/
├── README.md                 # 本说明
└── diffs/
    ├── semi-app-feat-rice-points.patch
    ├── semi-app-commits.txt / semi-app-stat.txt
    ├── semi-backend-feat-rice-points.patch
    ├── semi-backend-commits.txt / semi-backend-stat.txt
    ├── rice-hackathon-bridge-payout.patch   ← 黑客松相关（优先看）
    ├── rice-hackathon-bridge-*.txt
    └── rice-commits.txt / rice-stat.txt     ← 整条 feat/semi-bridge 相对 main 的总览
```

---

## 1. Semi App（前端）

| 项 | 内容 |
|----|------|
| 上游 | https://github.com/nantang-dao/semi-app |
| 分支 | `feat/rice-points`（相对 `main`） |
| Patch | [`diffs/semi-app-feat-rice-points.patch`](diffs/semi-app-feat-rice-points.patch) |
| 规模 | 8 files，+1616 / −39 |

**这次主要加了什么**

- 个人页展示 Rice 链下积分余额与流水（只读）
- 积分转账页：6 位 passcode + EIP-191 签名流程
- i18n、Semi API 客户端扩展

**关键文件**

- `pages/points/[point_id]/index.client.vue`
- `pages/points/[point_id]/transfer.client.vue`
- `utils/points_transfer_message.ts`
- `utils/semi_api.ts`
- `components/Profile.client.vue`

---

## 2. Semi Backend

| 项 | 内容 |
|----|------|
| 上游 | https://github.com/nantang-dao/semi-backend |
| 分支 | `feat/rice-points`（相对 `main`） |
| Patch | [`diffs/semi-backend-feat-rice-points.patch`](diffs/semi-backend-feat-rice-points.patch) |
| 规模 | 7 files，+1005 |

**这次主要加了什么**

- Rice S2S 只读客户端（余额 / 流水）
- EIP-191 转账证明校验、收款人查找、积分转账 API
- 对应测试

**关键文件**

- `app/controllers/points_controller.rb`
- `app/services/points_transfer_proof.rb`
- `app/services/rice_bridge_client.rb`
- `config/routes.rb`

---

## 3. Rice（后端）— 黑客松相关部分

| 项 | 内容 |
|----|------|
| 上游 | https://github.com/xjdao2025/rice |
| 分支 | `feat/semi-bridge` |
| **优先 Patch** | [`diffs/rice-hackathon-bridge-payout.patch`](diffs/rice-hackathon-bridge-payout.patch) |
| 范围 | 在 OAuth/积分基础设施之上，**Semi Bridge + Payout App** 三段提交 |
| 规模 | 17 files，约 +2949 / −121 |

**三段提交（见 `rice-hackathon-bridge-commits.txt`）**

1. HMAC S2S：只读钱包与流水
2. 精确收款人查找 + 原子积分转账
3. 动态 Payout App 钱包与发放 API

**关键文件**

- `lib/rice/semi_bridge.ex`
- `lib/rice_web/api/semi_bridge_controller.ex`
- `lib/rice/points/payouts.ex` / `payout_app.ex` / `payout.ex`
- `lib/rice_web/api/point_payout_controller.ex`
- `lib/rice_web/api/admin/payout_app_controller.ex`
- `priv/repo/migrations/20261130010000_create_point_payout_apps.exs`

### 关于更大的 `feat/semi-bridge` 分支

该分支相对上游 `main` 还包含积分账本、支付 App、OAuth Provider 等更广的基础设施（见 `rice-stat.txt` / `rice-commits.txt`）。  
**评审若只想看「这次黑客松为 Semi/主站对接新写的桥与发放」：以 `rice-hackathon-bridge-payout.patch` 为准即可。**

---

## 与主站的关系（一句话）

```text
用户在共壤主站 (project/)
  → Semi OAuth / 钱包 (semi-app + semi-backend)
  → Rice Semi Bridge / Points / Payout API (rice)
  → 主站 bounty / demand / admin 触发动态发放
```

主站侧对接代码在 `project/` 内（例如 Rice Payout 集成相关 commit），不在本 `related/` 目录。
