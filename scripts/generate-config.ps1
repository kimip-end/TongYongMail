param([string]$InstanceFile = ".\config\instance.local.json")
$ErrorActionPreference = "Stop"
if (-not (Test-Path $InstanceFile)) { throw "找不到 $InstanceFile。请先复制 config\instance.example.json 为 config\instance.local.json 并填写配置。" }
$config = Get-Content -Raw -Encoding UTF8 $InstanceFile | ConvertFrom-Json
foreach ($field in @("workerName","siteHostname","mailDomain","databaseName","databaseId","compatibilityDate","cron")) { if ([string]::IsNullOrWhiteSpace([string]$config.$field)) { throw "配置缺少字段：$field" } }
if ($config.databaseId -eq "REPLACE_WITH_D1_DATABASE_ID") { throw "请先填写真实 D1 databaseId。" }
if ($config.siteHostname -notmatch '^[a-z0-9.-]+$') { throw "siteHostname 格式无效。" }
if ($config.mailDomain -notmatch '^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$') { throw "mailDomain 格式无效。" }
if ($config.workerName -notmatch '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$') { throw "workerName 格式无效。" }
$wrangler = [ordered]@{ '$schema'='./node_modules/wrangler/config-schema.json'; name=[string]$config.workerName; main='src/index.js'; compatibility_date=[string]$config.compatibilityDate; preview_urls=[bool]$config.previewUrls; vars=@{MAIL_DOMAIN=[string]$config.mailDomain}; observability=@{enabled=[bool]$config.observability;logs=@{enabled=[bool]$config.observability}}; d1_databases=@(@{binding='DB';database_name=[string]$config.databaseName;database_id=[string]$config.databaseId}); triggers=@{crons=@([string]$config.cron)}; routes=@(@{pattern=[string]$config.siteHostname;custom_domain=$true}) }
$json=$wrangler | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText((Join-Path (Get-Location) "wrangler.jsonc"),$json+[Environment]::NewLine,[System.Text.UTF8Encoding]::new($false))
Write-Host "已生成 wrangler.jsonc" -ForegroundColor Green; Write-Host "Worker: $($config.workerName)"; Write-Host "网站域名: $($config.siteHostname)"; Write-Host "邮箱域名: $($config.mailDomain)"; Write-Host "D1: $($config.databaseName) / $($config.databaseId)"; Write-Host "注意：生成配置不会部署或修改 Cloudflare 资源。"
