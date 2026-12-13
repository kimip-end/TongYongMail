param([switch]$AllowProductionTarget)
$ErrorActionPreference = "Stop"
if (-not (Test-Path ".\wrangler.jsonc")) { & powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\generate-config.ps1"; if ($LASTEXITCODE -ne 0) { throw "生成 Wrangler 配置失败。" } }
$config=Get-Content -Raw -Encoding UTF8 ".\config\instance.local.json" | ConvertFrom-Json
Write-Host "`n即将部署到以下目标：" -ForegroundColor Yellow; Write-Host "Worker: $($config.workerName)"; Write-Host "网站: $($config.siteHostname)"; Write-Host "邮箱域: $($config.mailDomain)"; Write-Host "D1: $($config.databaseName)"
if ($config.workerName -eq "abzmh-email" -or $config.databaseName -eq "abzmh-mailbox-db") { if (-not $AllowProductionTarget) { throw "检测到现有生产实例目标。为避免误覆盖线上服务，脚本已阻止部署。明确要更新该生产实例时才可添加 -AllowProductionTarget。" } }
$confirm=Read-Host "确认目标完全正确并继续部署？输入 DEPLOY 继续"; if ($confirm -cne "DEPLOY") { throw "用户取消部署。" }
npm.cmd run check; if ($LASTEXITCODE -ne 0) { throw "源码检查失败。" }
npx.cmd wrangler deploy --config ".\wrangler.jsonc"; if ($LASTEXITCODE -ne 0) { throw "Wrangler 部署失败。" }
Write-Host "部署命令已成功返回。请继续执行 /health 和真实收信验收。" -ForegroundColor Green
