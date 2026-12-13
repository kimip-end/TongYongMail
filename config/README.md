# 实例配置

`instance.local.json` 是当前本地实例配置，仅供本机使用，已加入 `.gitignore`。不要把它提交到 GitHub。`instance.example.json` 是无密钥模板。

修改 `config/instance.local.json` 后运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\generate-config.ps1
```

脚本生成根目录 `wrangler.jsonc`（已忽略，不提交 Git）。每个独立实例应使用独立配置/工作目录、Worker、D1 和 ADMIN_KEY。
