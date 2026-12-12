# ABZMH Mail V3 部署手册（多域名版）

> 默认采用**独立部署**：每个域名一个 Worker、一个 D1
> 数据库、一套管理员账号和独立邮件数据。共享部署仅作为特殊可选方案。
>
> 本文是部署规范和操作清单。执行前必须先阅读"当前 V3
> 的多域名限制"，不要直接把现有生产配置覆盖成新实例配置。

## 1. 当前生产实例

  项目          当前值
  ------------- ------------------------------------------------
  GitHub 仓库   `https://github.com/kimip-end/qianzhiyouxiang`
  Git 分支      `main`
  当前 Worker   `abzmh-email`
  当前网站      `https://mail.abzmh.top`
  当前 D1       `abzmh-mailbox-db`
  D1 binding    `DB`
  当前 D1 ID    `56ea0651-e555-43a1-9aab-25edac24b9b1`
  Cron          `*/15 * * * *`
  入口文件      `src/index.js`

**保护规则：** 当前实例是生产实例。部署新域名时，不要修改、删除或重置
`abzmh-email`、`abzmh-mailbox-db`，也不要把新实例的配置部署到旧 Worker。

## 2. 当前 V3 的多域名限制（重要）

目前 V3 源码中存在硬编码域名：

``` js
const DOMAIN = "abzmh.top";
```

界面中也可能有显示邮箱域名的固定文本。因此，**当前代码还不是可以不改代码就直接部署任意域名的通用多租户版本**。

在将来新建独立实例之前，必须先完成并测试一次"域名配置化"改造：

1.  将硬编码的 `DOMAIN` 改为环境变量，例如
    `env.MAIL_DOMAIN`，并在所有使用域名的服务端逻辑中统一读取。
2.  将页面中显示的邮箱后缀改为由 Worker 配置提供，不能继续显示
    `@abzmh.top`。
3.  检查项目内所有 `abzmh.top`
    字符串，确认哪些是域名配置、哪些只是品牌/链接。
4.  在每个实例的 `wrangler.jsonc` 中设置对应的 `MAIL_DOMAIN`。
5.  本地测试创建邮箱、收件域名校验、邮件接收、登录、附件、删除和 48
    小时清理。
6.  确认新实例测试通过后，再将该通用代码用于其他实例。

在完成这项改造前，不要仅仅修改 `wrangler.jsonc` 的 Worker 名称和 custom
domain 就认为新邮件域名已经可用。

## 3. 命名规则

对外访问主机名作为 Worker 名称来源：将主机名中的点号 `.` 替换为连字符
`-`。

示例：

  ------------------------------------------------------------------------------------
  网站主机名              Worker 名称                 D1 数据库名称
  ----------------------- --------------------------- --------------------------------
  `mail.abzmh.top`        现有名称                    现有名称
                          `abzmh-email`（暂不改名）   `abzmh-mailbox-db`（暂不迁移）

  `mail.example.com`      `mail-example-com`          `db-example-com`

  `mail.example.net`      `mail-example-net`          `db-example-net`
  ------------------------------------------------------------------------------------

新实例的 D1 名称采用 `db-` 加域名根域名（例如 `example.com` →
`db-example-com`）。如果同一个根域名下要建立多个完全独立的邮箱站点，数据库名称必须再加入区分标识，确保唯一。

## 4. 每个新实例需要准备什么

每个独立实例都需要：

-   一个已添加到 Cloudflare 且状态正常的域名/区域。
-   一个独立 Worker。
-   一个独立 D1 数据库。
-   一个独立的 `wrangler.jsonc` 配置（或独立配置文件）。
-   独立的 `ADMIN_KEY` secret。
-   独立初始化的管理员账号和管理员密码。
-   独立的邮件接收路由/DNS 设置。
-   独立健康检查和测试记录。

不要把 `.dev.vars`、`.env`、管理员密码、`ADMIN_KEY` 或其他 secret 放进
GitHub。

## 5. Windows PowerShell 环境

在 Windows PowerShell 中进入项目目录：

``` powershell
cd C:\路径\到\你的\项目
```

确认工具：

``` powershell
node --version
npm.cmd --version
npx.cmd wrangler --version
git status
```

本项目在 PowerShell 下使用 `npm.cmd` 和 `npx.cmd`，避免执行策略阻止
`npm.ps1`。

从 GitHub 获取最新代码（已有本地仓库时）：

``` powershell
git pull origin main
```

建议为每个实例使用独立的本地工作目录/配置文件，避免在一个终端里误把新实例配置部署到旧
Worker。

## 6. 创建新的 D1 数据库

以下以 `mail.example.com` 为例：

``` powershell
npx.cmd wrangler d1 create db-example-com
```

记录 Wrangler 返回的数据库 ID。数据库 ID
不是密码，但也不要随意写错或复用其他实例的 ID。

随后在新实例配置中设置 D1 binding：

-   binding 名称固定为 `DB`，因为 V3 源码通过 `env.DB` 访问数据库。
-   `database_name` 使用 `db-example-com`。
-   `database_id` 使用刚刚创建时返回的 ID。

**不要使用现有生产数据库 `abzmh-mailbox-db` 的 ID。**

## 7. 初始化新数据库结构

新数据库必须创建 V3 所需表结构。V3 的核心表为：

-   `admin_users`
-   `admin_sessions`
-   `admin_login_attempts`
-   `mailboxes`
-   `emails`
-   `email_raw_chunks`

执行初始化前，应使用仓库中经过审核的**非破坏性空库 schema
脚本**，并先在本地数据库测试。

> 当前仓库中的 `v3-reset.sql` 是本地保留的破坏性重置脚本，且不会自动随
> GitHub 仓库提供。它含有
> `DROP TABLE`，绝不能对已有数据的数据库运行。新实例部署时应使用专门的
> `CREATE TABLE IF NOT EXISTS`
> 初始化脚本；在该脚本加入仓库并审核前，不要跳过此步骤，也不要把 reset
> 脚本当作常规迁移脚本。

本项目不应通过"复制旧数据库"来初始化新实例。每个新实例应从空数据库开始。

## 8. 新实例 Wrangler 配置示意

以下仅为结构示意，需合并到项目实际 `wrangler.jsonc`
中；不要整份覆盖当前生产配置。确保 Worker 名称、D1
ID、域名、邮箱域名都属于新实例。

``` jsonc
{
  "name": "mail-example-com",
  "main": "src/index.js",
  "compatibility_date": "使用项目当前经过测试的日期",
  "vars": {
    "MAIL_DOMAIN": "example.com"
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "db-example-com",
      "database_id": "替换为新建 D1 返回的 ID"
    }
  ],
  "routes": [
    {
      "pattern": "mail.example.com",
      "custom_domain": true
    }
  ],
  "triggers": {
    "crons": ["*/15 * * * *"]
  }
}
```

注意：

-   `MAIL_DOMAIN` 只有在源码完成第 2 节所述域名配置化改造后才会生效。
-   保留项目实际需要的其他配置，例如 observability。
-   `compatibility_date` 使用已测试版本，不要随意改成未来日期。
-   只有当新域名在 Cloudflare 中可用、DNS/区域状态正常时，才绑定 custom
    domain。

## 9. 配置 Worker Secrets

`ADMIN_KEY` 用于首次管理员初始化保护。每个 Worker
应使用自己的随机密钥，不要复用其他实例的密钥。

在明确选中**新 Worker 的配置/名称**后执行：

``` powershell
npx.cmd wrangler secret put ADMIN_KEY
```

按 Wrangler
提示输入新实例专属的随机密钥。不要把密钥粘贴到聊天、README、DEPLOY.md、Git
提交或截图中。

如果当前源码还引用其他 `env.SECRET_NAME`，也必须逐项为新 Worker 设置对应
secret。不要因为旧实例中曾经存在某个 secret，就假定新实例自动拥有它。

本地开发密钥只放在 `.dev.vars`，并确认 `.gitignore` 忽略该文件。

## 10. 部署新 Worker

部署前进行三项核对：

-   Worker 名称是新实例名称，例如 `mail-example-com`。
-   D1 数据库名称和 ID 是新建的数据库。
-   custom domain 是新域名，不是 `mail.abzmh.top`。

确认后，在新实例配置对应的目录执行：

``` powershell
npx.cmd wrangler deploy
```

部署命令会发布当前目录所选配置中的
Worker。执行前务必再次核对配置，避免覆盖生产实例。

## 11. 邮件接收与 DNS

网站能够打开，不代表邮件已经能进入
Worker。每个新实例还必须单独配置邮件接收：

1.  在 Cloudflare 对应域名的 Email Routing/邮件路由功能中，按当前
    Cloudflare 控制台支持的方式启用该域名。
2.  配置 MX 记录及 Cloudflare 要求的相关 DNS 记录。
3.  将目标收件域名的邮件路由到新实例对应的 Email Worker。
4.  检查 Worker 的 `email(message, env)` 处理函数确实接收该域名的邮件。
5.  从外部邮箱发送测试邮件，确认目标邮箱能收到。

不要仅凭网站首页可访问或 `/health`
正常，就认定邮件路由已经完成。Cloudflare
控制台的邮件路由配置必须与该实例的 Worker 对应。

## 12. 初始化管理员

确认新实例部署完成、D1 已初始化、`ADMIN_KEY`
已设置后，再调用初始化接口：

-   URL：`https://mail.example.com/api/setup/bootstrap`
-   方法：`POST`
-   Header：`Authorization: Bearer <该新 Worker 的 ADMIN_KEY>`
-   JSON：`{"username":"admin","password":"你自己设置的初始密码"}`

不要把真实密钥或密码写进命令历史、文档或聊天记录。建议使用本机
PowerShell 隐藏输入的方式构造请求。

V3
初始化接口只允许在管理员表为空时创建首个管理员。初始化成功后会要求首次登录修改密码；新密码至少
12 位（具体限制以当前源码为准）。

每个独立实例分别初始化管理员，不要把一个实例的管理员凭据复制到其他实例。

## 13. 健康检查与验收

打开新域名健康检查：

``` powershell
Invoke-RestMethod -Uri "https://mail.example.com/health" | ConvertTo-Json
```

预期至少包含：

-   `success: true`
-   `worker: abzmh-email-v3`
-   `database: true`

然后完成实际验收：

-   [ ] 首页可以打开。
-   [ ] 管理员可以登录并修改初始密码。
-   [ ] 可以创建新邮箱，显示的邮箱后缀是正确域名。
-   [ ] 从外部邮箱发送邮件，邮件进入正确实例。
-   [ ] 发件人、主题、正文显示正常。
-   [ ] 附件和原始 `.eml` 下载正常。
-   [ ] 邮件删除后无法通过搜索找回。
-   [ ] 邮箱删除行为符合预期。
-   [ ] 48 小时保留策略正常。
-   [ ] 每 15 分钟 Cron 清理触发器已配置，并在 Cloudflare
    日志中确认运行。
-   [ ] 该实例的数据没有出现在其他实例中。

## 14. 更新所有实例的代码

GitHub 源码更新与 Cloudflare Worker 部署是两件独立的事。

推荐流程：

1.  在一个开发目录修改代码。
2.  本地测试通过。
3.  提交并推送到 GitHub `main`。
4.  选择要更新的实例，核对该实例的配置文件和 D1 binding。
5.  对该实例执行部署。
6.  运行 `/health` 并完成关键功能回归测试。
7.  再逐个更新其他实例。

不要使用一份含有单一域名配置的
`wrangler.jsonc`，不经检查就连续部署到所有
Worker。每个实例必须保持自己的 Worker 名称、D1 ID、域名变量和 secrets。

数据库 schema 变更必须使用向前兼容、可审查的迁移脚本。不要把全量
`DROP TABLE` 重置脚本作为升级方式。

## 15. 共享部署（可选）

只有明确希望多个域名共用管理员、邮箱列表和邮件数据时，才考虑共享模式。

共享模式意味着多个域名最终指向同一套
Worker/数据库或由同一套应用处理。它不是默认方案，必须额外设计：

-   允许的收件域名白名单；
-   邮箱地址与域名的校验；
-   登录 Cookie 与跨域行为；
-   每个域名的邮件路由；
-   数据隔离与访问控制。

在这些设计和测试完成前，不要通过简单增加多个 custom domain
来假定共享模式已经安全可用。

## 16. 绝对不要做的事

-   不要把新实例绑定到旧实例的 D1 ID。
-   不要在新实例部署过程中对生产数据库执行 `DROP TABLE`。
-   不要把 `.dev.vars`、`.env`、密码或 API secret 上传到 GitHub。
-   不要只改 Worker 名称而忘记改 D1、邮箱域名和邮件路由。
-   不要把网站 `/health` 正常当作邮件接收成功的证明。
-   不要在没有备份和明确确认的情况下删除 Worker、D1 或旧域名。
-   不要在未确认目标 Worker 的情况下运行 `wrangler deploy` 或
    `wrangler secret put`。

------------------------------------------------------------------------

**维护原则：**
先让一个新域名完整部署并验收，再把这份流程复制到下一个域名。任何自动化批量部署都必须先做目标实例校验和数据隔离测试。
