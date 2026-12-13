$ErrorActionPreference = "Stop"
if (-not (Test-Path ".\config\instance.local.json")) { Copy-Item ".\config\instance.example.json" ".\config\instance.local.json"; Write-Host "已创建 config\instance.local.json，请编辑填写 Worker、域名、D1 名称和 D1 ID。" -ForegroundColor Green } else { Write-Host "检测到已有本地实例配置，不会覆盖。" }
if (-not (Test-Path ".\.dev.vars")) { Copy-Item ".\.dev.vars.example" ".\.dev.vars"; Write-Host "已创建 .dev.vars 模板，请填写本地 ADMIN_KEY。" } else { Write-Host "检测到已有 .dev.vars，不会覆盖。" }
Write-Host "下一步：编辑 config\instance.local.json，然后运行 scripts\generate-config.ps1。"
