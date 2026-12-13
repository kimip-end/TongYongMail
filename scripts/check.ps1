$ErrorActionPreference = "Stop"
npm.cmd run check; if ($LASTEXITCODE -ne 0) { throw "Node.js 语法检查失败。" }
if (-not (Test-Path ".\local-schema.sql")) { throw "缺少 local-schema.sql。" }
$sql=Get-Content -Raw -Encoding UTF8 ".\local-schema.sql"; if ($sql -match '(?im)^\s*DROP\s+TABLE') { throw "初始化 schema 中不允许出现 DROP TABLE。" }
if (-not (Test-Path ".\config\instance.example.json")) { throw "缺少实例配置模板。" }
Write-Host "基础检查通过。此检查不替代真实收信和 Cloudflare 部署验收。" -ForegroundColor Green
