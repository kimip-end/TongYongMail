import PostalMime from "postal-mime";

const SESSION_COOKIE = "abzmh_admin_session";
const SESSION_HOURS = 12;
const PASSWORD_ITERATIONS = 100000; // Supported by Cloudflare Workers WebCrypto.
const EMAIL_RETENTION_HOURS = 48;
const MAX_EMAIL_BYTES = 10 * 1024 * 1024; // Conservative Free-plan per-message cap for parsing and D1 reads.
const CHUNK_BYTES = 600000; // Base64 text chunk is at most 800,000 bytes, under D1 2 MB row limit.
const PARSER_OPTIONS = { maxNestingDepth: 30, maxPartCount: 500, maxRfc822NestingDepth: 3 };

const HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>ABZMH Mail 管理后台</title>
<style>
:root{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#172033;background:#f4f7fb}*{box-sizing:border-box}body{margin:0;min-height:100vh}.shell{width:min(1800px,calc(100% - 48px));margin:auto;padding:28px 0 56px}header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:25px}.brand{display:flex;align-items:center;gap:12px}.logo{width:42px;height:42px;display:grid;place-items:center;color:#fff;background:#2563eb;border-radius:13px;font-weight:800}.brand-name{font-weight:800;font-size:18px}.brand-caption{color:#718096;font-size:12px;margin-top:2px}.header-actions{display:flex;gap:8px;align-items:center}button{border:0;border-radius:10px;padding:11px 14px;font:inherit;font-size:13px;font-weight:750;cursor:pointer}button:disabled{opacity:.55;cursor:wait}.primary{background:#2563eb;color:#fff}.primary:hover:not(:disabled){background:#1d4ed8}.secondary{background:#eff6ff;color:#1e40af}.danger{background:#fff1f2;color:#be123c}.ghost{background:#f1f5f9;color:#475569}.small{padding:7px 10px;font-size:12px}.card{background:#fff;border:1px solid #e3e9f2;border-radius:17px;padding:20px;box-shadow:0 8px 28px rgba(29,50,84,.04)}.login{width:min(420px,100%);margin:8vh auto}.login h1,.force h1{font-size:22px;margin:0 0 8px}.muted{color:#718096;font-size:13px;line-height:1.6;margin:0 0 18px}label{display:block;color:#344054;font-size:13px;font-weight:700;margin:14px 0 7px}input{width:100%;border:1px solid #d7dfeb;border-radius:10px;padding:11px 12px;font:inherit;color:#172033;background:#fff;outline:none}input:focus{border-color:#6b9cff;box-shadow:0 0 0 3px rgba(37,99,235,.1)}.login button,.force button{width:100%;margin-top:14px}.status{font-size:13px;min-height:20px;margin:11px 0 0;color:#475569}.error{color:#b42318!important}.ok{color:#067647!important}#app[hidden],#login[hidden],#force[hidden],#password-panel[hidden],.panel[hidden]{display:none!important}.topline{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin:0 0 18px}.topline h1{font-size:25px;margin:0 0 5px;letter-spacing:-.5px}.topline p{margin:0;color:#718096;font-size:13px}.tabs{display:flex;gap:8px;border-bottom:1px solid #e5eaf2;margin-bottom:18px}.tab{background:transparent;color:#64748b;border-radius:9px 9px 0 0;padding:12px 15px;border-bottom:2px solid transparent}.tab.active{color:#1d4ed8;border-bottom-color:#2563eb}.panel-title{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:15px}.panel-title h2{font-size:17px;margin:0}.addbar{display:block;max-width:760px;margin:2px 0 18px}.addbar .field{width:100%;min-width:0}.add-input-row{display:grid;grid-template-columns:minmax(160px,1fr) auto auto;align-items:center;gap:10px}.add-input-row input{height:44px}.domain-suffix{color:#64748b;font-size:13px;white-space:nowrap}.add-input-row button{height:44px;min-width:112px}.field-hint{margin:7px 0 0;color:#718096;font-size:12px;line-height:1.5}.field-hint.warning{color:#b45309;font-weight:700}.global-error{margin:0 0 16px;padding:12px 14px;background:#fff1f2;border:1px solid #fecdd3;color:#9f1239;border-radius:10px;font-size:13px;line-height:1.5}.global-error[hidden]{display:none!important}.table-wrap{overflow-x:auto;border:1px solid #edf0f5;border-radius:12px}table{width:100%;border-collapse:collapse;min-width:620px}th,td{text-align:left;padding:12px 13px;border-bottom:1px solid #edf0f5;font-size:13px}th{color:#64748b;background:#f8fafc;font-weight:700}tr:last-child td{border-bottom:0}.address{font-weight:750;overflow-wrap:anywhere}.sub{display:block;color:#94a3b8;font-size:11px;margin-top:4px}.empty{color:#94a3b8;text-align:center;padding:28px 12px;font-size:13px}.mail-layout{display:grid;grid-template-columns:minmax(210px,.72fr) minmax(300px,1.08fr) minmax(440px,2.2fr);gap:16px;align-items:start}.mail-sidebar,.mail-list-column,.mail-detail-column{min-width:0}.mail-sidebar,.mail-list-column,.mail-detail-column{background:#fff;border:1px solid #e5eaf2;border-radius:14px;padding:14px}.mailbox-select{max-height:calc(100vh - 300px)}.mail-list-column{max-height:calc(100vh - 260px);overflow:auto}.mail-detail-column{max-height:calc(100vh - 260px);overflow:auto}.mail-search{margin:0 0 12px}.mail-search input{height:42px}.message-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:stretch}.message-delete{align-self:center;white-space:nowrap}.message-open{min-width:0}.email-detail-empty{padding:40px 18px;text-align:center;color:#94a3b8;font-size:13px;line-height:1.7}.email-detail-empty[hidden]{display:none!important}.mailbox-select{display:grid;gap:7px;max-height:600px;overflow:auto}.mailbox-choice{text-align:left;background:#f8fafc;border:1px solid #e5eaf2;color:#334155;padding:12px;border-radius:10px}.mailbox-choice.active{border-color:#93b4ff;background:#eff6ff;color:#1d4ed8}.mailbox-choice strong{display:block;overflow-wrap:anywhere}.mailbox-choice span{display:block;color:#94a3b8;font-size:11px;margin-top:5px}.messages{display:grid;gap:9px}.message{border:1px solid #e5eaf2;border-radius:12px;padding:13px}.message-head{display:flex;justify-content:space-between;gap:12px;color:#64748b;font-size:11px}.message-subject{font-weight:800;margin:8px 0 5px;font-size:14px;overflow-wrap:anywhere}.message-sender{color:#64748b;font-size:12px;overflow-wrap:anywhere}.message-body{white-space:pre-wrap;overflow-wrap:anywhere;color:#344054;background:#f8fafc;padding:11px;border-radius:8px;font:12px/1.6 ui-monospace,Consolas,monospace;margin:11px 0 0;max-height:280px;overflow:auto}.message-open{display:block;width:100%;text-align:left;background:#fff;border:1px solid #e5eaf2;border-radius:12px;padding:14px;color:inherit;box-shadow:0 2px 8px rgba(29,50,84,.025)}.message-open:hover{border-color:#93b4ff;background:#fbfdff}.message-preview{display:block;color:#64748b;font-size:12px;line-height:1.55;margin-top:8px;overflow-wrap:anywhere}.message-open .message-subject{margin:8px 0 4px}.email-detail{background:#fff;border:1px solid #e5eaf2;border-radius:14px;overflow:hidden}.email-detail[hidden]{display:none!important}.email-detail-toolbar{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px 14px;background:#f8fafc;border-bottom:1px solid #e5eaf2}.email-detail-meta{padding:20px;border-bottom:1px solid #edf0f5}.email-detail-meta h2{font-size:21px;line-height:1.35;margin:0 0 14px;overflow-wrap:anywhere}.email-meta-row{font-size:13px;color:#475569;line-height:1.7;overflow-wrap:anywhere}.email-frame{display:block;width:100%;height:72vh;min-height:560px;border:0;background:#fff}.email-text-fallback{white-space:pre-wrap;overflow-wrap:anywhere;padding:22px;font:14px/1.7 system-ui,sans-serif;color:#253047}.email-format-badge{display:inline-block;background:#eff6ff;color:#1d4ed8;border-radius:99px;padding:4px 8px;font-size:11px;font-weight:750;margin-top:10px}.email-toolbar-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.email-extra{font-size:13px;color:#475569;line-height:1.7;overflow-wrap:anywhere;margin-top:4px}.email-headers{margin:12px 20px 16px;border:1px solid #e5eaf2;border-radius:10px;padding:10px 12px}.email-headers summary{cursor:pointer;font-size:12px;font-weight:750;color:#475569}.email-header-row{display:grid;grid-template-columns:minmax(110px,180px) 1fr;gap:10px;padding:6px 0;border-top:1px solid #f1f4f8;font-size:11px;overflow-wrap:anywhere}.email-header-key{color:#64748b;font-weight:700}.email-header-value{color:#334155;white-space:pre-wrap;overflow-wrap:anywhere}.email-attachments{padding:14px 20px;border-bottom:1px solid #edf0f5}.email-attachments h3{font-size:13px;margin:0 0 10px}.attachment-list{display:grid;gap:8px}.attachment-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px;border:1px solid #e5eaf2;border-radius:10px}.attachment-info{min-width:0;display:grid;gap:3px}.attachment-name{font-size:12px;font-weight:750;overflow-wrap:anywhere}.attachment-meta{font-size:11px;color:#718096}@media(max-width:600px){.email-header-row{grid-template-columns:1fr;gap:3px}.email-detail-toolbar{align-items:flex-start;flex-direction:column}}.note{margin-top:15px;color:#94a3b8;font-size:11px;line-height:1.6}.summary{display:flex;gap:12px;flex-wrap:wrap;color:#64748b;font-size:12px;margin-bottom:14px}.summary b{color:#172033}@media(max-width:1100px){.mail-layout{grid-template-columns:minmax(190px,.7fr) minmax(280px,1.3fr)}.mail-detail-column{grid-column:1/-1;max-height:none}.mail-list-column{max-height:620px}}@media(max-width:700px){.shell{width:calc(100% - 24px);padding-top:20px}.topline{align-items:flex-start;flex-direction:column}.mail-layout{grid-template-columns:1fr}.mail-sidebar,.mail-list-column,.mail-detail-column{padding:12px}.mailbox-select{max-height:220px}.mail-list-column{max-height:500px}.mail-detail-column{grid-column:auto;max-height:none}.addbar{align-items:stretch;flex-direction:column}.add-input-row{grid-template-columns:minmax(0,1fr) auto}.domain-suffix{grid-column:1;grid-row:2;margin-top:-7px}.add-input-row input{grid-column:1;grid-row:1}.add-input-row button{grid-column:2;grid-row:1 / span 2;height:44px}.header-actions{flex-wrap:wrap}}
</style></head><body><div class="shell">
<header><div class="brand"><div class="logo">A</div><div><div class="brand-name">ABZMH Mail</div><div class="brand-caption">邮箱与收件管理</div></div></div><div class="header-actions"><button id="change-password-button" class="ghost small" hidden>修改密码</button><button id="logout" class="ghost small" hidden>退出登录</button></div></header>
<div id="global-error" class="global-error" role="alert" hidden></div>
<section id="login" class="card login"><h1>管理员登录</h1><p class="muted">请输入管理员账号和密码，管理邮箱地址及收到的邮件。</p><p class="field-hint">账号不区分大小写；密码区分大小写，请留意 Caps Lock。</p><form id="login-form"><label for="username">账号</label><input id="username" value="admin" maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false" required><label for="login-password">密码</label><input id="login-password" type="password" autocomplete="current-password" required><p id="caps-hint" class="field-hint">账号不区分大小写；密码区分大小写。</p><button id="login-submit" class="primary" type="submit">登录</button><p id="login-status" class="status" role="status"></p></form></section>
<section id="force" class="card login force" hidden><h1>请先修改初始密码</h1><p class="muted">首次登录使用的是临时初始密码。为了保护邮箱内容，请设置一个至少 12 位的新密码后继续。</p><form id="force-form"><label for="force-current">当前密码</label><input id="force-current" type="password" autocomplete="current-password" required><label for="force-new">新密码（至少 12 位）</label><input id="force-new" type="password" minlength="12" autocomplete="new-password" required><label for="force-confirm">确认新密码</label><input id="force-confirm" type="password" minlength="12" autocomplete="new-password" required><button class="primary" type="submit">保存新密码</button><p id="force-status" class="status"></p></form></section>
<section id="password-panel" class="card login" hidden><div class="panel-title"><h2>修改管理员密码</h2><button id="close-password" class="ghost small" type="button">返回</button></div><form id="password-form"><label for="old-password">当前密码</label><input id="old-password" type="password" autocomplete="current-password" required><label for="new-password">新密码（至少 12 位）</label><input id="new-password" type="password" minlength="12" autocomplete="new-password" required><label for="confirm-password">确认新密码</label><input id="confirm-password" type="password" minlength="12" autocomplete="new-password" required><button class="primary" type="submit">修改密码</button><p id="password-status" class="status"></p></form></section>
<main id="app" hidden><div class="topline"><div><h1>邮箱管理中心</h1><p>仅列表中存在的邮箱地址接收邮件；删除邮箱会同时永久删除该邮箱的邮件。</p></div></div><nav class="tabs"><button class="tab active" data-tab="mailboxes">已创建邮箱</button><button class="tab" data-tab="messages">收件信息</button></nav>
<section id="mailboxes-panel" class="panel card"><div class="panel-title"><h2>已创建邮箱</h2><button id="reload-mailboxes" class="secondary small">刷新列表</button></div><form id="add-form" class="addbar"><div class="field"><label for="prefix">新增邮箱前缀</label><div class="add-input-row"><input id="prefix" maxlength="64" placeholder="例如：sales 或 test001" required><span class="domain-suffix" id="domain-suffix">正在读取域名…</span><button id="add-button" class="primary" type="submit">增加邮箱</button></div><p class="field-hint">支持英文字母、数字、点、下划线、加号和连字符。</p></div></form><p id="mailbox-status" class="status"></p><div class="summary" id="mailbox-summary"></div><p class="field-hint">邮件保留规则：超过 48 小时自动删除；全系统最多保留最近 25 封，超出时优先删除最早收到的邮件。</p><div id="mailbox-table" class="table-wrap"></div><p class="note">删除为永久删除：邮箱地址和该邮箱所有历史邮件会一起从 D1 删除，无法在后台恢复。</p></section>
<section id="messages-panel" class="panel card" hidden><div class="panel-title"><h2>收件信息</h2><button id="reload-messages" class="secondary small">刷新邮件</button></div><div class="mail-layout"><aside class="mail-sidebar"><label>选择邮箱</label><div id="mailbox-select" class="mailbox-select"></div></aside><section class="mail-list-column"><div id="selected-address" class="muted">请先选择一个邮箱。</div><div class="mail-search"><input id="email-search" type="search" maxlength="100" placeholder="搜索发件人、主题、正文摘要或 Message-ID…" autocomplete="off"></div><div id="messages-list" class="messages"><div class="empty">尚未选择邮箱。</div></div></section><section class="mail-detail-column"><div id="email-detail-empty" class="email-detail-empty">选择左侧邮箱，再点击中间的邮件，即可在这里查看正文、图片和附件。</div><section id="email-detail" class="email-detail" hidden><div class="email-detail-toolbar"><button id="email-back" class="secondary small" type="button">← 返回邮件列表</button><div class="email-toolbar-actions"><button id="email-raw-download" class="ghost small" type="button">下载原始邮件（.eml）</button><button id="email-images" class="ghost small" type="button" hidden>加载外部图片</button></div></div><div class="email-detail-meta"><h2 id="detail-subject"></h2><div id="detail-from" class="email-meta-row"></div><div id="detail-to" class="email-meta-row"></div><div id="detail-cc" class="email-extra"></div><div id="detail-replyto" class="email-extra"></div><div id="detail-date" class="email-meta-row"></div><span id="detail-format" class="email-format-badge"></span></div><section id="email-attachments" class="email-attachments" hidden><h3>附件</h3><div id="attachment-list" class="attachment-list"></div></section><details id="email-header-details" class="email-headers"><summary>查看完整邮件头信息</summary><div id="detail-headers-list"></div></details><iframe id="email-frame" class="email-frame" title="邮件正文" sandbox="" referrerpolicy="no-referrer" loading="lazy"></iframe></section></section></div><p class="note">只显示最近 48 小时内收到的邮件。超过 48 小时的邮件会自动从数据库删除，清理任务每 15 分钟运行一次。</p></section></main>
</div>
<script src="/app.js" defer></script></body></html>`;
const APP_JS = "(function(){\nconst $=id=>document.getElementById(id);let mailboxes=[];let selectedMailboxId=\"\";let currentEmailId=\"\";let mustChange=false;\nfunction status(id,text,kind){const e=$(id);if(!e){console.error(\"Missing status element:\",id);return;}e.textContent=text||\"\";e.className=\"status\"+(kind?\" \"+kind:\"\")}\nfunction showGlobalError(message){const box=$(\"global-error\");if(box){box.hidden=false;box.textContent=message;}console.error(message);}\nfunction clearGlobalError(){const box=$(\"global-error\");if(box){box.hidden=true;box.textContent=\"\"}}\nasync function loadInstanceConfig(){const config=await api(\"/api/config\");$(\"domain-suffix\").textContent=\"@\"+config.mailDomain;return config}\nwindow.addEventListener(\"error\",event=>showGlobalError(\"页面脚本异常：\"+(event.message||\"未知错误\")));\nwindow.addEventListener(\"unhandledrejection\",event=>showGlobalError(\"异步操作异常：\"+(event.reason?.message||String(event.reason||\"未知错误\"))));\nasync function api(path,options={}){const headers=Object.assign({},options.headers||{});if(options.body)headers[\"Content-Type\"]=\"application/json\";let r;try{r=await fetch(path,Object.assign({credentials:\"same-origin\",cache:\"no-store\"},options,{headers}))}catch(e){throw new Error(\"网络请求失败：\"+(e.message||String(e)))}const raw=await r.text();let data={};try{data=raw?JSON.parse(raw):{}}catch(_){data={error:raw.slice(0,500)||(\"服务器返回非 JSON 内容（HTTP \"+r.status+\"）\")}}if(r.status===401){showLogin();throw new Error(data.error||\"登录已过期，请重新登录。\")}if(!r.ok)throw new Error(data.error||data.message||(\"请求失败（HTTP \"+r.status+\"）\"));return data}\nfunction hideAll(){[\"login\",\"force\",\"password-panel\",\"app\"].forEach(id=>$(id).hidden=true)}\nfunction showLogin(){hideAll();$(\"login\").hidden=false;$(\"logout\").hidden=true;$(\"change-password-button\").hidden=true}\nfunction showApp(){hideAll();$(\"app\").hidden=false;$(\"logout\").hidden=false;$(\"change-password-button\").hidden=false;loadMailboxes()}\nfunction showTab(tab){document.querySelectorAll(\".tab\").forEach(b=>b.classList.toggle(\"active\",b.dataset.tab===tab));$(\"mailboxes-panel\").hidden=tab!==\"mailboxes\";$(\"messages-panel\").hidden=tab!==\"messages\";if(tab===\"messages\")loadMailboxChoices()}\nfunction el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}\nasync function loadMailboxes(){status(\"mailbox-status\",\"正在读取邮箱列表…\",\"\");try{const data=await api(\"/api/admin/mailboxes\");mailboxes=data.mailboxes||[];$ (\"mailbox-summary\").replaceChildren(el(\"span\",\"\",\"当前邮箱：\"),el(\"b\",\"\",String(mailboxes.length)),el(\"span\",\"\",\"个；全系统邮件：\"),el(\"b\",\"\",String(data.totalEmailCount||0)),el(\"span\",\"\",\" / 25 封\"));renderMailboxTable();status(\"mailbox-status\",\"邮箱列表已更新。\",\"ok\")}catch(e){status(\"mailbox-status\",e.message,\"error\")}}\nfunction renderMailboxTable(){const host=$(\"mailbox-table\");host.replaceChildren();if(!mailboxes.length){host.appendChild(el(\"div\",\"empty\",\"目前还没有创建邮箱。请在上方输入前缀并点击“增加邮箱”。\"));return}const table=el(\"table\");const thead=el(\"thead\");const hr=el(\"tr\");[\"邮箱地址\",\"最近 48 小时邮件数\",\"最近收件时间\",\"操作\"].forEach(t=>hr.appendChild(el(\"th\",\"\",t)));thead.appendChild(hr);table.appendChild(thead);const body=el(\"tbody\");mailboxes.forEach(m=>{const tr=el(\"tr\");const addr=el(\"td\");addr.appendChild(el(\"span\",\"address\",m.email_address));addr.appendChild(el(\"span\",\"sub\",\"创建于 \"+(m.created_at||\"\")));tr.appendChild(addr);tr.appendChild(el(\"td\",\"\",String(m.email_count||0)));tr.appendChild(el(\"td\",\"\",m.last_received||\"—\"));const actions=el(\"td\");const view=el(\"button\",\"secondary small\",\"查看邮件\");view.type=\"button\";view.addEventListener(\"click\",()=>{selectedMailboxId=m.id;showTab(\"messages\")});const del=el(\"button\",\"danger small\",\"删除\");del.type=\"button\";del.style.marginLeft=\"6px\";del.addEventListener(\"click\",()=>deleteMailbox(m));actions.append(view,del);tr.appendChild(actions);body.appendChild(tr)});table.appendChild(body);host.appendChild(table)}\nasync function addMailbox(event){event.preventDefault();const prefix=$(\"prefix\").value.trim().toLowerCase();$(\"add-button\").disabled=true;status(\"mailbox-status\",\"正在创建邮箱…\",\"\");try{const data=await api(\"/api/admin/mailboxes\",{method:\"POST\",body:JSON.stringify({prefix})});$(\"prefix\").value=\"\";status(\"mailbox-status\",\"已创建：\"+data.email,\"ok\");await loadMailboxes()}catch(e){status(\"mailbox-status\",e.message,\"error\")}finally{$(\"add-button\").disabled=false}}\nasync function deleteMailbox(m){if(!confirm(\"确定永久删除 \"+m.email_address+\"？该邮箱的全部邮件也会一起删除，无法恢复。\"))return;try{await api(\"/api/admin/mailboxes/\"+encodeURIComponent(m.id),{method:\"DELETE\"});if(selectedMailboxId===m.id)selectedMailboxId=\"\";status(\"mailbox-status\",\"邮箱及其邮件已永久删除。\",\"ok\");await loadMailboxes()}catch(e){status(\"mailbox-status\",e.message,\"error\")}}\nasync function loadMailboxChoices(){try{const data=await api(\"/api/admin/mailboxes\");mailboxes=data.mailboxes||[];$ (\"mailbox-summary\").replaceChildren(el(\"span\",\"\",\"当前邮箱：\"),el(\"b\",\"\",String(mailboxes.length)),el(\"span\",\"\",\"个；全系统邮件：\"),el(\"b\",\"\",String(data.totalEmailCount||0)),el(\"span\",\"\",\" / 25 封\"));const host=$(\"mailbox-select\");host.replaceChildren();if(!mailboxes.length){host.appendChild(el(\"div\",\"empty\",\"当前没有邮箱。\"));$(\"selected-address\").textContent=\"\";$(\"messages-list\").replaceChildren(el(\"div\",\"empty\",\"请先创建邮箱。\"));return}if(!mailboxes.some(m=>m.id===selectedMailboxId))selectedMailboxId=mailboxes[0].id;mailboxes.forEach(m=>{const b=el(\"button\",\"mailbox-choice\"+(m.id===selectedMailboxId?\" active\":\"\"));b.type=\"button\";b.append(el(\"strong\",\"\",m.email_address),el(\"span\",\"\",String(m.email_count||0)+\" 封（近 48 小时）\"));b.addEventListener(\"click\",()=>{selectedMailboxId=m.id;loadMailboxChoices();loadMessages()});host.appendChild(b)});await loadMessages()}catch(e){$(\"mailbox-select\").textContent=e.message}}\nfunction escapeHtml(value){return String(value==null?\"\":value).replace(/[&<>\\\"']/g,ch=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\\\"':\"&quot;\",\"'\":\"&#39;\"}[ch]))}\nfunction buildEmailDocument(rawHtml, allowRemoteImages){\n  const parser=new DOMParser();\n  const doc=parser.parseFromString(String(rawHtml||\"\"),\"text/html\");\n  doc.querySelectorAll(\"script,iframe,frame,frameset,object,embed,form,input,button,textarea,select,option,meta,base,link,applet,portal,audio,video,source,track\").forEach(node=>node.remove());\n  doc.querySelectorAll(\"*\").forEach(node=>{\n    Array.from(node.attributes).forEach(attr=>{\n      const name=attr.name.toLowerCase();\n      const value=attr.value.trim();\n      if(name.startsWith(\"on\")||[\"srcdoc\",\"action\",\"formaction\"].includes(name)){\n        node.removeAttribute(attr.name);return;\n      }\n      if(name===\"href\"||name===\"xlink:href\"){\n        if(!/^(https:\\/\\/|mailto:|tel:|#)/i.test(value))node.removeAttribute(attr.name);\n      }\n      if([\"src\",\"poster\",\"background\"].includes(name)){\n        const safeData=/^data:image\\/(png|jpeg|gif|webp|avif);base64,/i.test(value);\n        const safeHttps=/^https:\\/\\//i.test(value);\n        if(!safeData&&!safeHttps)node.removeAttribute(attr.name);\n      }\n    });\n  });\n  const policy=\"default-src 'none'; img-src data:\"+(allowRemoteImages?\" https:\":\"\")+\"; style-src 'unsafe-inline'; font-src data:; media-src 'none'; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'\";\n  const csp=doc.createElement(\"meta\");csp.httpEquiv=\"Content-Security-Policy\";csp.content=policy;doc.head.prepend(csp);\n  const responsive=doc.createElement(\"style\");\n  responsive.textContent=\"html{background:#fff}body{max-width:100%;margin:0;padding:18px;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}pre{white-space:pre-wrap;overflow-wrap:anywhere}*{max-width:100%}\";\n  doc.head.append(responsive);\n  return \"<!doctype html>\"+doc.documentElement.outerHTML;\n}\nfunction showEmailList(){$(\"email-detail\").hidden=true;$(\"email-detail-empty\").hidden=false;$(\"email-frame\").srcdoc=\"\"}\nasync function downloadProtectedFile(url, suggestedName){\n  let response;\n  try{response=await fetch(url,{credentials:\"same-origin\",cache:\"no-store\"})}\n  catch(error){throw new Error(\"下载失败：\"+(error.message||String(error)))}\n  if(!response.ok){let message=\"下载失败（HTTP \"+response.status+\"）\";try{const payload=await response.json();message=payload.error||message}catch(_){}throw new Error(message)}\n  const blob=await response.blob();const objectUrl=URL.createObjectURL(blob);\n  const link=document.createElement(\"a\");link.href=objectUrl;link.download=suggestedName||\"download\";link.style.display=\"none\";\n  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);\n}\nfunction humanBytes(value){const n=Number(value||0);if(n<1024)return n+\" B\";if(n<1024*1024)return (n/1024).toFixed(1)+\" KB\";return (n/(1024*1024)).toFixed(2)+\" MB\"}\nfunction renderAttachmentList(attachments){\n  const section=$(\"email-attachments\"),host=$(\"attachment-list\");host.replaceChildren();\n  if(!attachments||!attachments.length){section.hidden=true;return}\n  section.hidden=false;\n  attachments.forEach(att=>{\n    const item=el(\"div\",\"attachment-item\"),info=el(\"div\",\"attachment-info\");\n    info.append(el(\"div\",\"attachment-name\",att.filename||(\"附件 \"+(att.index+1))));\n    info.append(el(\"div\",\"attachment-meta\",(att.mimeType||\"未知类型\")+\" · \"+humanBytes(att.size_bytes)+(att.related?\" · 邮件内嵌资源\":\"\")));\n    const button=el(\"button\",\"secondary small\",\"下载\");button.type=\"button\";\n    button.addEventListener(\"click\",async()=>{\n      button.disabled=true;button.textContent=\"下载中…\";\n      try{await downloadProtectedFile(\"/api/admin/emails/\"+encodeURIComponent(currentEmailId)+\"/attachments/\"+att.index+\"?mailbox_id=\"+encodeURIComponent(selectedMailboxId),att.filename||(\"attachment-\"+(att.index+1)))}\n      catch(error){status(\"mailbox-status\",error.message,\"error\")}\n      finally{button.disabled=false;button.textContent=\"下载\"}\n    });\n    item.append(info,button);host.appendChild(item);\n  });\n}\nfunction renderHeaderList(headers){\n  const host=$(\"detail-headers-list\");host.replaceChildren();\n  if(!headers||!headers.length){host.appendChild(el(\"div\",\"empty\",\"没有解析到邮件头。\"));return}\n  headers.forEach(header=>{\n    const row=el(\"div\",\"email-header-row\");\n    row.append(el(\"div\",\"email-header-key\",header.originalKey||header.key||\"Header\"),el(\"div\",\"email-header-value\",header.value||\"\"));\n    host.appendChild(row);\n  });\n}\nasync function openEmail(emailId){\n  currentEmailId=emailId;\n  $(\"email-detail-empty\").hidden=true;$(\"email-detail\").hidden=false;\n  $(\"detail-subject\").textContent=\"正在读取完整邮件…\";\n  [\"detail-from\",\"detail-to\",\"detail-cc\",\"detail-replyto\",\"detail-date\",\"detail-format\"].forEach(id=>$(id).textContent=\"\");\n  $(\"detail-headers-list\").replaceChildren();$(\"email-header-details\").open=false;\n  $(\"email-images\").hidden=true;$(\"email-attachments\").hidden=true;\n  $(\"email-frame\").srcdoc=\"<!doctype html><html><body style='font-family:system-ui;padding:24px;color:#64748b'>正在从 D1 读取原始 MIME 邮件并解析正文…</body></html>\";\n  try{\n    const data=await api(\"/api/admin/emails/\"+encodeURIComponent(emailId)+\"?mailbox_id=\"+encodeURIComponent(selectedMailboxId));\n    $(\"detail-subject\").textContent=data.subject||\"（无主题）\";\n    $(\"detail-from\").textContent=\"发件人：\"+(data.sender||\"未知发件人\");\n    $(\"detail-to\").textContent=\"收件人：\"+(data.to||data.recipient||\"\");\n    $(\"detail-cc\").textContent=data.cc?\"抄送：\"+data.cc:\"\";\n    $(\"detail-replyto\").textContent=data.replyTo?\"回复地址：\"+data.replyTo:\"\";\n    $(\"detail-date\").textContent=\"发件时间：\"+(data.sent_at||\"未知\")+\" · 收件时间：\"+(data.received_at||\"\");\n    const hasHtml=typeof data.html_body===\"string\"&&data.html_body.trim().length>0;\n    $(\"detail-format\").textContent=(hasHtml?\"HTML 邮件\":\"纯文本邮件\")+\" · 原始 MIME 已保存在 D1\";\n    renderAttachmentList(data.attachments||[]);renderHeaderList(data.headers||[]);\n    const frame=$(\"email-frame\");\n    if(hasHtml){\n      let allowRemote=false;\n      const render=()=>{frame.srcdoc=buildEmailDocument(data.html_body,allowRemote)};\n      render();$(\"email-images\").hidden=false;$(\"email-images\").textContent=\"加载外部图片\";\n      $(\"email-images\").onclick=()=>{allowRemote=!allowRemote;$(\"email-images\").textContent=allowRemote?\"已允许外部图片（点击关闭）\":\"加载外部图片\";render()};\n    }else{\n      $(\"email-images\").hidden=true;\n      const plain=escapeHtml(data.text_body||\"这封邮件没有可显示的正文。\");\n      frame.srcdoc=\"<!doctype html><html lang='zh-CN'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta http-equiv='Content-Security-Policy' content=\\\"default-src 'none'; style-src 'unsafe-inline'\\\"><style>body{margin:0;padding:24px;font:14px/1.8 system-ui;color:#253047}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}</style></head><body><pre>\"+plain+\"</pre></body></html>\";\n    }\n  }catch(error){\n    $(\"detail-subject\").textContent=\"无法打开邮件\";\n    $(\"email-frame\").srcdoc=\"<!doctype html><html><body style='font-family:system-ui;padding:24px;color:#b42318'>\"+escapeHtml(error.message)+\"</body></html>\";\n  }\n}\nasync function loadMessages(){\n  if(!selectedMailboxId)return;\n  showEmailList();\n  const m=mailboxes.find(x=>x.id===selectedMailboxId);\n  $(\"selected-address\").textContent=m?m.email_address:\"\";\n  $(\"messages-list\").replaceChildren(el(\"div\",\"empty\",\"正在加载邮件…\"));\n  try{\n    const query=$(\"email-search\").value.trim();\n    const data=await api(\"/api/admin/emails?mailbox_id=\"+encodeURIComponent(selectedMailboxId)+\"&q=\"+encodeURIComponent(query));\n    const list=$(\"messages-list\");list.replaceChildren();\n    if(!data.emails.length){list.appendChild(el(\"div\",\"empty\",query?\"没有找到匹配的邮件。\":\"这个邮箱最近 48 小时内没有邮件，或邮件已因全系统 25 封上限被清理。\"));return;}\n    data.emails.forEach(mail=>{\n      const item=el(\"div\",\"message-item\");\n      const open=el(\"button\",\"message-open\");open.type=\"button\";\n      const head=el(\"div\",\"message-head\");\n      head.append(el(\"span\",\"\",mail.received_at||\"\"),el(\"span\",\"\",String(mail.size_bytes||0)+\" bytes\"));\n      const subject=el(\"div\",\"message-subject\",mail.subject||\"（无主题）\");\n      const sender=el(\"div\",\"message-sender\",\"发件人：\"+(mail.sender||\"未知\"));\n      const preview=el(\"span\",\"message-preview\",(mail.has_html?\"HTML 邮件 · \":\"纯文本 · \")+(mail.preview||\"点击查看完整邮件。\").slice(0,180));\n      open.append(head,subject,sender,preview);\n      open.addEventListener(\"click\",()=>openEmail(mail.id));\n      const del=el(\"button\",\"danger small message-delete\",\"永久删除\");del.type=\"button\";\n      del.addEventListener(\"click\",async()=>{if(!confirm(\"确定永久删除这封邮件？邮件正文、附件和原始邮件数据都会立即删除，无法恢复。\"))return;del.disabled=true;try{await api(\"/api/admin/emails/\"+encodeURIComponent(mail.id)+\"?mailbox_id=\"+encodeURIComponent(selectedMailboxId),{method:\"DELETE\"});if(currentEmailId===mail.id){currentEmailId=\"\";showEmailList()}await loadMessages();await loadMailboxChoices()}catch(error){alert(\"删除失败：\"+error.message)}finally{del.disabled=false}});\n      item.append(open,del);list.appendChild(item);\n    });\n  }catch(e){$(\"messages-list\").replaceChildren(el(\"div\",\"empty\",e.message));}\n}\nlet emailSearchTimer;$(\"email-search\").addEventListener(\"input\",()=>{clearTimeout(emailSearchTimer);emailSearchTimer=setTimeout(loadMessages,300)});\n$(\"email-back\").addEventListener(\"click\",showEmailList);$(\"email-raw-download\").addEventListener(\"click\",async()=>{if(!currentEmailId)return;try{await downloadProtectedFile(\"/api/admin/emails/\"+encodeURIComponent(currentEmailId)+\"/raw?mailbox_id=\"+encodeURIComponent(selectedMailboxId),\"abzmh-email-\"+currentEmailId+\".eml\")}catch(error){status(\"mailbox-status\",error.message,\"error\")}});\nfunction updateCapsLock(event){const hint=$(\"caps-hint\");if(!hint)return;const on=event.getModifierState&&event.getModifierState(\"CapsLock\");hint.textContent=on?\"Caps Lock 已开启：密码区分大小写，请检查大小写。\":\"账号不区分大小写；密码区分大小写。\";hint.className=\"field-hint\"+(on?\" warning\":\"\");}\n$(\"login-password\").addEventListener(\"keydown\",updateCapsLock);\n$(\"login-password\").addEventListener(\"keyup\",updateCapsLock);\n$(\"login-password\").addEventListener(\"focus\",updateCapsLock);\nasync function changePassword(currentPassword,newPassword){return api(\"/api/auth/change-password\",{method:\"POST\",body:JSON.stringify({currentPassword,newPassword})})}\n$(\"login-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const button=$(\"login-submit\");button.disabled=true;button.textContent=\"正在登录…\";status(\"login-status\",\"正在登录…\",\"\");const username=$(\"username\").value.trim();const password=$(\"login-password\").value;try{const data=await api(\"/api/auth/login\",{method:\"POST\",body:JSON.stringify({username,password})});$(\"login-password\").value=\"\";clearGlobalError();try{await loadInstanceConfig()}catch(configError){showGlobalError(\"实例配置刷新失败：\"+(configError.message||String(configError)))}mustChange=!!data.mustChangePassword;if(mustChange){hideAll();$(\"force\").hidden=false;$(\"force-current\").value=password}else{showApp()}}catch(err){status(\"login-status\",\"登录失败：\"+err.message,\"error\")}finally{button.disabled=false;button.textContent=\"登录\"}});\n$(\"force-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const old=$(\"force-current\").value;const one=$(\"force-new\").value;const two=$(\"force-confirm\").value;if(one!==two){status(\"force-status\",\"两次输入的新密码不一致。\",\"error\");return}try{await changePassword(old,one);$(\"force-form\").reset();mustChange=false;showApp()}catch(err){status(\"force-status\",err.message,\"error\")}});\n$(\"password-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const old=$(\"old-password\").value;const one=$(\"new-password\").value;const two=$(\"confirm-password\").value;if(one!==two){status(\"password-status\",\"两次输入的新密码不一致。\",\"error\");return}try{await changePassword(old,one);$(\"password-form\").reset();status(\"password-status\",\"密码修改成功。\",\"ok\");$(\"password-panel\").hidden=true;$(\"app\").hidden=false}catch(err){status(\"password-status\",err.message,\"error\")}});\n$(\"change-password-button\").addEventListener(\"click\",()=>{hideAll();$(\"password-panel\").hidden=false});$(\"close-password\").addEventListener(\"click\",()=>{$(\"password-panel\").hidden=true;$ (\"app\").hidden=false});\n$(\"logout\").addEventListener(\"click\",async()=>{try{await api(\"/api/auth/logout\",{method:\"POST\"})}catch(_){}showLogin()});$(\"add-form\").addEventListener(\"submit\",addMailbox);$(\"reload-mailboxes\").addEventListener(\"click\",loadMailboxes);$(\"reload-messages\").addEventListener(\"click\",loadMessages);document.querySelectorAll(\".tab\").forEach(b=>b.addEventListener(\"click\",()=>showTab(b.dataset.tab)));\n(async()=>{try{await loadInstanceConfig();const me=await api(\"/api/auth/me\");if(me.mustChangePassword){hideAll();$(\"force\").hidden=false}else showApp()}catch(e){showLogin();showGlobalError(\"实例域名配置读取失败：\"+(e.message||String(e)))}})();\n})();";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}
function randomBytes(length) { return crypto.getRandomValues(new Uint8Array(length)); }
function bytesToBase64(bytes) { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); }
function base64ToBytes(value) { const s = atob(value); return Uint8Array.from(s, c => c.charCodeAt(0)); }
function randomToken() { return bytesToBase64(randomBytes(32)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, ""); }
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
async function passwordHash(password, saltBase64, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: base64ToBytes(saltBase64), iterations, hash: "SHA-256" }, key, 256);
  return bytesToBase64(new Uint8Array(bits));
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return diff === 0;
}
function parseCookies(request) {
  const out = {};
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const i = part.indexOf("="); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function cookieHeader(request, token, maxAge) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}
function sameOrigin(request) {
  const origin = request.headers.get("Origin"); if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
async function getSession(request, env) {
  const token = parseCookies(request)[SESSION_COOKIE]; if (!token) return null;
  const tokenHash = await sha256Hex(token);
  return await env.DB.prepare(`SELECT s.token_hash, s.username, u.must_change_password
    FROM admin_sessions s JOIN admin_users u ON u.username = s.username
    WHERE s.token_hash = ? AND s.expires_at > CURRENT_TIMESTAMP LIMIT 1`).bind(tokenHash).first();
}
async function requireAdmin(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "登录已过期，请重新登录。" }, 401) };
  if (Number(session.must_change_password) === 1) {
    const url = new URL(request.url);
    const allowed = (request.method === "POST" && url.pathname === "/api/auth/change-password") ||
      (request.method === "GET" && url.pathname === "/api/auth/me");
    if (!allowed) return { response: json({ error: "首次登录必须先修改初始密码。" }, 403) };
  }
  return { session };
}
async function bootstrapAdmin(request, env) {
  if (!env.ADMIN_KEY) return json({ error: "未配置初始化密钥 ADMIN_KEY。" }, 503);
  const auth = request.headers.get("Authorization") || "";
  if (!safeEqual(auth.startsWith("Bearer ") ? auth.slice(7) : "", env.ADMIN_KEY)) return json({ error: "初始化授权失败。" }, 401);
  const count = await env.DB.prepare("SELECT COUNT(*) AS count FROM admin_users").first();
  if (Number(count?.count || 0) > 0) return json({ error: "管理员已经初始化，不能重复创建。" }, 409);
  let body; try { body = await request.json(); } catch { return json({ error: "请求 JSON 格式无效。" }, 400); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-z][a-z0-9_-]{2,31}$/.test(username)) return json({ error: "管理员账号格式无效。" }, 400);
  if (password.length < 6 || password.length > 128) return json({ error: "初始密码长度无效。" }, 400);
  const salt = bytesToBase64(randomBytes(16));
  const hash = await passwordHash(password, salt, PASSWORD_ITERATIONS);
  await env.DB.prepare(`INSERT INTO admin_users (username, password_salt, password_hash, password_iterations, must_change_password)
    VALUES (?, ?, ?, ?, 1)`).bind(username, salt, hash, PASSWORD_ITERATIONS).run();
  return json({ success: true, username, mustChangePassword: true });
}
async function ipHash(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown-ip";
  return sha256Hex((env.ADMIN_KEY || "abzmh-login-rate-limit") + ":" + ip);
}
async function login(request, env) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body; try { body = await request.json(); } catch { return json({ error: "请求 JSON 格式无效。" }, 400); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!username || password.length > 128) return json({ error: "账号或密码错误。" }, 401);
  const hashIp = await ipHash(request, env);
  await env.DB.prepare("DELETE FROM admin_login_attempts WHERE created_at < datetime('now', '-1 day')").run();
  const attempts = await env.DB.prepare("SELECT COUNT(*) AS count FROM admin_login_attempts WHERE ip_hash = ? AND created_at >= datetime('now', '-15 minutes')").bind(hashIp).first();
  if (Number(attempts?.count || 0) >= 10) return json({ error: "登录尝试次数过多，请 15 分钟后再试。" }, 429);
  const user = await env.DB.prepare(`SELECT username, password_salt, password_hash, password_iterations, must_change_password
    FROM admin_users WHERE username = ? COLLATE NOCASE LIMIT 1`).bind(username).first();
  const salt = user?.password_salt || bytesToBase64(new Uint8Array(16));
  const iterations = Number(user?.password_iterations || PASSWORD_ITERATIONS);
  const calculated = await passwordHash(password || "invalid-password-placeholder", salt, iterations);
  if (!user || !safeEqual(calculated, user.password_hash)) {
    await env.DB.prepare("INSERT INTO admin_login_attempts (id, ip_hash) VALUES (?, ?)").bind(crypto.randomUUID(), hashIp).run();
    return json({ error: "账号或密码错误。" }, 401);
  }
  await env.DB.prepare("DELETE FROM admin_login_attempts WHERE ip_hash = ?").bind(hashIp).run();
  const rawToken = randomToken(); const tokenHash = await sha256Hex(rawToken);
  await env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at <= CURRENT_TIMESTAMP").run();
  await env.DB.prepare(`INSERT INTO admin_sessions (token_hash, username, expires_at)
    VALUES (?, ?, datetime('now', '+${SESSION_HOURS} hours'))`).bind(tokenHash, user.username).run();
  return json({ success: true, username: user.username, mustChangePassword: Number(user.must_change_password) === 1 },
    200, { "Set-Cookie": cookieHeader(request, rawToken, SESSION_HOURS * 3600) });
}
async function changePassword(request, env, session) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body; try { body = await request.json(); } catch { return json({ error: "请求 JSON 格式无效。" }, 400); }
  const currentPassword = String(body.currentPassword || "");
  const newPassword = String(body.newPassword || "");
  if (newPassword.length < 12 || newPassword.length > 128) return json({ error: "新密码必须为 12 至 128 个字符。" }, 400);
  if (newPassword === currentPassword) return json({ error: "新密码不能与当前密码相同。" }, 400);
  const user = await env.DB.prepare("SELECT password_salt, password_hash, password_iterations FROM admin_users WHERE username = ? LIMIT 1").bind(session.username).first();
  if (!user) return json({ error: "管理员账号不存在。" }, 404);
  const currentHash = await passwordHash(currentPassword, user.password_salt, Number(user.password_iterations));
  if (!safeEqual(currentHash, user.password_hash)) return json({ error: "当前密码不正确。" }, 401);
  const salt = bytesToBase64(randomBytes(16)); const hash = await passwordHash(newPassword, salt, PASSWORD_ITERATIONS);
  await env.DB.batch([
    env.DB.prepare("UPDATE admin_users SET password_salt = ?, password_hash = ?, password_iterations = ?, must_change_password = 0, updated_at = CURRENT_TIMESTAMP WHERE username = ?").bind(salt, hash, PASSWORD_ITERATIONS, session.username),
    env.DB.prepare("DELETE FROM admin_sessions WHERE username = ? AND token_hash <> ?").bind(session.username, session.token_hash)
  ]);
  return json({ success: true });
}
async function logout(request, env, session) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(session.token_hash).run();
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ success: true }, 200, { "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}` });
}
function getMailDomain(env) {
  const domain = String(env.MAIL_DOMAIN || "").trim().toLowerCase().replace(/\.$/, "");
  const labels = domain.split(".");
  if (domain.length > 253 || labels.length < 2 || labels.some(label =>
    label.length < 1 || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) {
    throw new Error("MAIL_DOMAIN 未配置或格式无效。请在 Wrangler vars 中设置有效的邮箱域名，例如 example.com。");
  }
  return domain;
}

function validPrefix(prefix) {
  return typeof prefix === "string" && prefix.length <= 64 &&
    /^(?!.*\.\.)[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/.test(prefix) &&
    !["admin", "administrator", "postmaster", "abuse", "webmaster", "hostmaster", "mailer-daemon", "support", "security"].includes(prefix);
}

async function pruneData(env) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM email_raw_chunks WHERE email_id IN (SELECT id FROM emails WHERE received_at < datetime('now', '-48 hours'))"),
    env.DB.prepare("DELETE FROM emails WHERE received_at < datetime('now', '-48 hours')"),
    env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at <= CURRENT_TIMESTAMP"),
    env.DB.prepare("DELETE FROM admin_login_attempts WHERE created_at < datetime('now', '-1 day')"),
    env.DB.prepare("DELETE FROM email_raw_chunks WHERE email_id NOT IN (SELECT id FROM emails)")
  ]);
}
async function trimEmailCountToLimit(env, keepCount) {
  const countRow = await env.DB.prepare("SELECT COUNT(*) AS count FROM emails").first();
  const count = Number(countRow?.count || 0);
  const removeCount = Math.max(0, count - keepCount);
  if (!removeCount) return count;

  let remaining = removeCount;
  let removed = 0;
  while (remaining > 0) {
    const batchSize = Math.min(80, remaining);
    const oldestResult = await env.DB.prepare(`SELECT id FROM emails
      ORDER BY received_at ASC, id ASC LIMIT ?`).bind(batchSize).all();
    const ids = (oldestResult.results || []).map(row => row.id);
    if (!ids.length) break;
    const placeholders = ids.map(() => "?").join(", ");
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM email_raw_chunks WHERE email_id IN (${placeholders})`).bind(...ids),
      env.DB.prepare(`DELETE FROM emails WHERE id IN (${placeholders})`).bind(...ids)
    ]);
    removed += ids.length;
    remaining -= ids.length;
  }
  console.log("Global email retention limit cleanup:", removed, "oldest emails removed.");
  return count - removed;
}
async function acquireEmailRetentionLock(env) {
  const token = crypto.randomUUID();
  const result = await env.DB.prepare(`INSERT INTO storage_capacity_lock (lock_id, owner_token, expires_at)
    VALUES (1, ?, datetime('now', '+5 minutes'))
    ON CONFLICT(lock_id) DO UPDATE SET owner_token = excluded.owner_token, expires_at = excluded.expires_at
    WHERE storage_capacity_lock.expires_at <= CURRENT_TIMESTAMP`).bind(token).run();
  return Number(result?.meta?.changes || 0) === 1 ? token : null;
}
async function releaseEmailRetentionLock(env, token) {
  await env.DB.prepare("DELETE FROM storage_capacity_lock WHERE lock_id = 1 AND owner_token = ?").bind(token).run();
}
async function withEmailRetentionLock(env, operation) {
  let token = null;
  for (let attempt = 0; attempt < 60 && !token; attempt++) {
    token = await acquireEmailRetentionLock(env);
    if (!token && attempt < 59) await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!token) {
    console.error("Could not acquire the global email-retention lock.");
    return false;
  }
  try {
    await operation();
    return true;
  } finally {
    try { await releaseEmailRetentionLock(env, token); }
    catch (error) { console.error("Could not release the global email-retention lock; it will expire automatically:", error?.message || error); }
  }
}
async function ensureEmailCountCapacity(env, storeEmail) {
  // The lock makes global count enforcement and insertion one serialized operation.
  return await withEmailRetentionLock(env, async () => {
    await trimEmailCountToLimit(env, 24);
    await storeEmail();
  });
}
async function enforceScheduledEmailCountLimit(env) {
  return await withEmailRetentionLock(env, async () => {
    await trimEmailCountToLimit(env, 25);
  });
}
async function listMailboxes(env) {
  await pruneData(env);
  const result = await env.DB.prepare(`SELECT m.id, m.email_address, m.created_at, COUNT(e.id) AS email_count,
    MAX(e.received_at) AS last_received
    FROM mailboxes m LEFT JOIN emails e ON e.mailbox_id = m.id
      AND e.received_at >= datetime('now', '-48 hours')
    GROUP BY m.id ORDER BY m.created_at DESC`).all();
  const totalRow = await env.DB.prepare("SELECT COUNT(*) AS count FROM emails").first();
  return { mailboxes: result.results || [], totalEmailCount: Number(totalRow?.count || 0), maxEmailCount: 25 };
}
async function createMailbox(request, env) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body; try { body = await request.json(); } catch { return json({ error: "请求 JSON 格式无效。" }, 400); }
  const prefix = String(body.prefix || "").trim().toLowerCase();
  if (!validPrefix(prefix)) return json({ error: "邮箱前缀无效。请使用英文字母、数字、点、下划线、加号或连字符。" }, 400);
  const address = prefix + "@" + getMailDomain(env);
  const existing = await env.DB.prepare("SELECT id FROM mailboxes WHERE email_address = ? COLLATE NOCASE LIMIT 1").bind(address).first();
  if (existing) return json({ error: "这个邮箱已经存在。" }, 409);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO mailboxes (id, email_address) VALUES (?, ?)").bind(id, address).run();
  return json({ success: true, email: address }, 201);
}
async function deleteMailbox(id, env) {
  const mailbox = await env.DB.prepare("SELECT id FROM mailboxes WHERE id = ? LIMIT 1").bind(id).first();
  if (!mailbox) return json({ error: "邮箱不存在。" }, 404);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM email_raw_chunks WHERE email_id IN (SELECT id FROM emails WHERE mailbox_id = ?)").bind(id),
    env.DB.prepare("DELETE FROM emails WHERE mailbox_id = ?").bind(id),
    env.DB.prepare("DELETE FROM mailboxes WHERE id = ?").bind(id)
  ]);
  return json({ success: true, deleted: true });
}
async function listEmails(url, env) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  if (!mailboxId || mailboxId.length > 100) return json({ error: "请选择邮箱。" }, 400);
  const mailbox = await env.DB.prepare("SELECT email_address FROM mailboxes WHERE id = ? LIMIT 1").bind(mailboxId).first();
  if (!mailbox) return json({ error: "邮箱不存在。" }, 404);
  const query = String(url.searchParams.get("q") || "").trim().slice(0, 100);
  const pattern = "%" + query.replace(/[\\%_]/g, "\\$&") + "%";
  const result = await env.DB.prepare(`SELECT id, sender, subject, text_preview AS preview, received_at,
    raw_size AS size_bytes, attachment_count, has_html
    FROM emails WHERE mailbox_id = ? AND received_at >= datetime('now', '-48 hours')
      AND (? = '' OR sender LIKE ? ESCAPE '\\' COLLATE NOCASE
        OR subject LIKE ? ESCAPE '\\' COLLATE NOCASE
        OR text_preview LIKE ? ESCAPE '\\' COLLATE NOCASE
        OR message_id LIKE ? ESCAPE '\\' COLLATE NOCASE)
    ORDER BY received_at DESC LIMIT 100`).bind(mailboxId, query, pattern, pattern, pattern, pattern).all();
  return json({ mailbox: mailbox.email_address, emails: result.results || [] });
}
async function deleteEmail(url, env, emailId) {
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  if (!mailboxId || mailboxId.length > 100) return json({ error: "邮箱参数无效。" }, 400);
  const email = await env.DB.prepare(`SELECT id FROM emails
    WHERE id = ? AND mailbox_id = ? AND received_at >= datetime('now', '-48 hours') LIMIT 1`)
    .bind(emailId, mailboxId).first();
  if (!email) return json({ error: "邮件不存在或已被删除。" }, 404);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM email_raw_chunks WHERE email_id = ?").bind(emailId),
    env.DB.prepare("DELETE FROM emails WHERE id = ? AND mailbox_id = ?").bind(emailId, mailboxId)
  ]);
  return json({ success: true, deleted: true });
}
async function getRawEmail(env, emailId, mailboxId) {
  const row = await env.DB.prepare(`SELECT e.id, e.mailbox_id, e.recipient, e.envelope_from, e.sender,
    e.subject, e.sent_at, e.received_at, e.message_id, e.raw_size, e.attachment_count
    FROM emails e JOIN mailboxes m ON m.id = e.mailbox_id
    WHERE e.id = ? AND e.mailbox_id = ? AND e.received_at >= datetime('now', '-48 hours') LIMIT 1`)
    .bind(emailId, mailboxId).first();
  if (!row) return null;
  const chunks = await env.DB.prepare("SELECT chunk_index, chunk_base64, raw_chunk_size FROM email_raw_chunks WHERE email_id = ? ORDER BY chunk_index").bind(emailId).all();
  const list = chunks.results || [];
  if (!list.length) throw new Error("邮件原始数据块缺失，请检查 D1 的 email_raw_chunks 表。");
  const raw = new Uint8Array(Number(row.raw_size)); let offset = 0;
  for (let i = 0; i < list.length; i++) {
    const part = base64ToBytes(String(list[i].chunk_base64 || ""));
    if (part.byteLength !== Number(list[i].raw_chunk_size)) throw new Error("邮件数据块长度校验失败。");
    if (offset + part.byteLength > raw.byteLength) throw new Error("邮件数据块长度超过记录长度。");
    raw.set(part, offset); offset += part.byteLength;
  }
  if (offset !== raw.byteLength) throw new Error("邮件原始数据不完整，无法还原。");
  return { row, raw };
}
function formatAddress(address) {
  if (!address) return "";
  if (address.group) return `${address.name || "群组"}: ${address.group.map(formatAddress).join(", ")};`;
  return address.name ? `${address.name} <${address.address || ""}>` : (address.address || "");
}
function formatAddressList(list) { return (list || []).map(formatAddress).filter(Boolean).join(", "); }
function safeFilename(input, fallback = "attachment") {
  let name = String(input || fallback).replace(/\\/g, "/").split("/").pop();
  name = name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "_").replace(/[\r\n\";]/g, "_").trim();
  if (!name || name === "." || name === "..") name = fallback;
  return name.slice(0, 180);
}
function contentDisposition(filename) {
  const safe = safeFilename(filename, "download");
  const fallback = safe.replace(/[^\x20-\x7E]/g, "_").replace(/[\\"]/g, "_");
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}
function cidInlineHtml(html, attachments) {
  if (typeof html !== "string" || !html) return html || "";
  const map = new Map();
  for (const att of attachments || []) {
    if (!att.related || !att.contentId || !/^image\/(png|jpeg|gif|webp|avif)$/i.test(String(att.mimeType || "")) || typeof att.content !== "string") continue;
    const cid = String(att.contentId).replace(/^<|>$/g, "").trim().toLowerCase();
    if (cid) map.set(cid, `data:${att.mimeType};base64,${att.content}`);
  }
  return html.replace(/cid:([^"'\s)>]+)/gi, (match, rawCid) => {
    let cid = String(rawCid).replace(/^<|>$/g, "").toLowerCase();
    try { cid = decodeURIComponent(cid); } catch (_) {}
    return map.get(cid) || match;
  });
}
async function parseRaw(raw, attachmentEncoding = "arraybuffer") {
  return PostalMime.parse(raw, { ...PARSER_OPTIONS, attachmentEncoding });
}
async function getEmailDetail(url, env, emailId) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  if (!mailboxId || mailboxId.length > 100) return json({ error: "请选择邮箱。" }, 400);
  const stored = await getRawEmail(env, emailId, mailboxId);
  if (!stored) return json({ error: "邮件不存在，或已超过 48 小时保留期限。" }, 404);
  const parsed = await parseRaw(stored.raw, "base64");
  const attachments = (parsed.attachments || []).map((att, index) => {
    const content = typeof att.content === "string" ? att.content : "";
    const padding = content.endsWith("==") ? 2 : content.endsWith("=") ? 1 : 0;
    return {
      index,
      filename: safeFilename(att.filename, `attachment-${index + 1}`),
      mimeType: String(att.mimeType || "application/octet-stream").slice(0, 160),
      disposition: att.disposition || "attachment",
      related: !!att.related,
      size_bytes: Math.max(0, Math.floor(content.length * 3 / 4) - padding)
    };
  });
  const headers = (parsed.headers || []).slice(0, 150).map(h => ({
    key: String(h.key || "").slice(0, 200),
    originalKey: String(h.originalKey || h.key || "").slice(0, 200),
    value: String(h.value || "").slice(0, 8000)
  }));
  return json({
    id: stored.row.id,
    sender: formatAddress(parsed.from) || stored.row.sender || stored.row.envelope_from,
    recipient: stored.row.recipient,
    to: formatAddressList(parsed.to) || stored.row.recipient,
    cc: formatAddressList(parsed.cc),
    bcc: formatAddressList(parsed.bcc),
    replyTo: formatAddressList(parsed.replyTo),
    subject: parsed.subject || stored.row.subject || "",
    sent_at: parsed.date || stored.row.sent_at || "未知",
    received_at: stored.row.received_at,
    messageId: parsed.messageId || stored.row.message_id || "",
    text_body: parsed.text || "",
    html_body: cidInlineHtml(parsed.html || "", parsed.attachments || []),
    attachments,
    headers,
    raw_size: stored.row.raw_size
  });
}
async function downloadRawEmail(url, env, emailId) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  const stored = await getRawEmail(env, emailId, mailboxId);
  if (!stored) return json({ error: "邮件不存在，或已超过 48 小时保留期限。" }, 404);
  return new Response(stored.raw, { headers: {
    "Content-Type": "message/rfc822",
    "Content-Disposition": contentDisposition(`abzmh-email-${emailId}.eml`),
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"
  }});
}
async function downloadAttachment(url, env, emailId, index) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  const stored = await getRawEmail(env, emailId, mailboxId);
  if (!stored) return json({ error: "邮件不存在，或已超过 48 小时保留期限。" }, 404);
  const parsed = await parseRaw(stored.raw, "arraybuffer");
  const attachment = (parsed.attachments || [])[index];
  if (!attachment) return json({ error: "附件不存在。" }, 404);
  const bytes = attachment.content instanceof Uint8Array ? attachment.content : new Uint8Array(attachment.content);
  return new Response(bytes, { headers: {
    "Content-Type": String(attachment.mimeType || "application/octet-stream").slice(0, 160),
    "Content-Disposition": contentDisposition(attachment.filename || `attachment-${index + 1}`),
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"
  }});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === "GET" && url.pathname === "/api/config") return json({ mailDomain: getMailDomain(env) });
      if (request.method === "GET" && url.pathname === "/") return homePage();
      if (request.method === "GET" && url.pathname === "/favicon.ico") return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=86400" } });
      if (request.method === "GET" && url.pathname === "/app.js") return new Response(APP_JS, {
        headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
      });
      if (request.method === "GET" && url.pathname === "/health") return json({ success: true, worker: "abzmh-email-v3", database: Boolean(env.DB), mailDomain: getMailDomain(env) });
      if (request.method === "POST" && url.pathname === "/api/setup/bootstrap") return await bootstrapAdmin(request, env);
      if (request.method === "POST" && url.pathname === "/api/auth/login") return await login(request, env);

      if (url.pathname.startsWith("/api/auth/")) {
        const auth = await requireAdmin(request, env); if (auth.response) return auth.response;
        if (request.method === "GET" && url.pathname === "/api/auth/me") return json({ username: auth.session.username, mustChangePassword: Number(auth.session.must_change_password) === 1 });
        if (request.method === "POST" && url.pathname === "/api/auth/change-password") return await changePassword(request, env, auth.session);
        if (request.method === "POST" && url.pathname === "/api/auth/logout") return await logout(request, env, auth.session);
      }
      if (url.pathname.startsWith("/api/admin/")) {
        const auth = await requireAdmin(request, env); if (auth.response) return auth.response;
        if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
        if (request.method === "GET" && url.pathname === "/api/admin/mailboxes") return json(await listMailboxes(env));
        if (request.method === "POST" && url.pathname === "/api/admin/mailboxes") return await createMailbox(request, env);
        const attachmentMatch = url.pathname.match(/^\/api\/admin\/emails\/([0-9a-f-]+)\/attachments\/(\d+)$/i);
        if (request.method === "GET" && attachmentMatch) return await downloadAttachment(url, env, attachmentMatch[1], Number(attachmentMatch[2]));
        const rawMatch = url.pathname.match(/^\/api\/admin\/emails\/([0-9a-f-]+)\/raw$/i);
        if (request.method === "GET" && rawMatch) return await downloadRawEmail(url, env, rawMatch[1]);
        const detailMatch = url.pathname.match(/^\/api\/admin\/emails\/([0-9a-f-]+)$/i);
        if (request.method === "DELETE" && detailMatch) return await deleteEmail(url, env, detailMatch[1]);
        if (request.method === "GET" && detailMatch) return await getEmailDetail(url, env, detailMatch[1]);
        if (request.method === "GET" && url.pathname === "/api/admin/emails") return await listEmails(url, env);
        const deleteMatch = url.pathname.match(/^\/api\/admin\/mailboxes\/([0-9a-f-]+)$/i);
        if (request.method === "DELETE" && deleteMatch) return await deleteMailbox(deleteMatch[1], env);
      }
      return json({ error: "Not found." }, 404);
    } catch (error) {
      console.error("Request failed:", error);
      const detail = String(error?.message || error || "未知异常").slice(0, 600);
      return json({ error: "服务器异常：" + detail }, 500);
    }
  },

  async email(message, env) {
    const recipient = String(message.to || "").trim().toLowerCase();
    let domain;
    try { domain = getMailDomain(env); }
    catch (error) { console.error("Email domain configuration error:", error?.message || error); message.setReject("Email domain configuration error."); return; }
    if (!recipient.endsWith("@" + domain)) { message.setReject("Recipient domain not accepted."); return; }
    if (Number(message.rawSize || 0) > MAX_EMAIL_BYTES) { message.setReject("This mailbox accepts messages up to 10 MiB."); return; }
    await pruneData(env);
    const mailbox = await env.DB.prepare("SELECT id FROM mailboxes WHERE email_address = ? COLLATE NOCASE LIMIT 1").bind(recipient).first();
    if (!mailbox) { message.setReject("This address is not in the active mailbox list."); return; }

    // message.raw is a single-use stream: read once, then parse and store the same bytes.
    const rawBuffer = await new Response(message.raw).arrayBuffer();
    const raw = new Uint8Array(rawBuffer);
    if (!raw.byteLength || raw.byteLength > MAX_EMAIL_BYTES) { message.setReject("Invalid or oversized message."); return; }
    let parsed;
    try { parsed = await parseRaw(raw, "arraybuffer"); }
    catch (error) {
      console.error("MIME parse rejected:", error?.code || error?.message || error);
      message.setReject("The email MIME structure could not be parsed safely.");
      return;
    }
    const emailId = crypto.randomUUID();
    const attachmentCount = (parsed.attachments || []).length;
    const preview = String(parsed.text || "").replace(/\s+/g, " ").trim().slice(0, 240);
    const headersJson = JSON.stringify((parsed.headers || []).slice(0, 150).map(h => ({
      key: h.key, originalKey: h.originalKey, value: String(h.value || "").slice(0, 8000)
    })));
    const statements = [env.DB.prepare(`INSERT INTO emails (
      id, mailbox_id, recipient, envelope_from, sender, subject, sent_at, received_at,
      message_id, raw_size, raw_chunk_count, attachment_count, has_html, text_preview, headers_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(emailId, mailbox.id, recipient, String(message.from || "").slice(0, 320),
        formatAddress(parsed.from).slice(0, 500), String(parsed.subject || "").slice(0, 500),
        parsed.date ? String(parsed.date).slice(0, 100) : null,
        parsed.messageId ? String(parsed.messageId).slice(0, 500) : null,
        raw.byteLength, Math.ceil(raw.byteLength / CHUNK_BYTES), attachmentCount,
        parsed.html ? 1 : 0, preview, headersJson)];
    for (let offset = 0, index = 0; offset < raw.byteLength; offset += CHUNK_BYTES, index++) {
      const chunk = raw.subarray(offset, Math.min(offset + CHUNK_BYTES, raw.byteLength));
      statements.push(env.DB.prepare("INSERT INTO email_raw_chunks (email_id, chunk_index, chunk_base64, raw_chunk_size) VALUES (?, ?, ?, ?)")
        .bind(emailId, index, bytesToBase64(chunk), chunk.byteLength));
    }
    // Enforce one global 25-email limit while holding the retention lock.
    // The 48-hour pruning rule remains independent and continues to run as well.
    const stored = await ensureEmailCountCapacity(env, async () => {
      await env.DB.batch(statements);
    });
    if (!stored) {
      message.setReject("Mailbox storage is busy; please retry later.");
      return;
    }
    console.log("Full MIME email stored in D1:", recipient, "raw bytes:", raw.byteLength, "attachments:", attachmentCount);
  },

  async scheduled(controller, env) {
    await pruneData(env);
    const limited = await enforceScheduledEmailCountLimit(env);
    console.log("V3 48-hour retention and global 25-email limit cleanup completed", controller.cron || "scheduled", "limit enforcement:", limited);
  }
};

function homePage() {
  return new Response(HTML, { headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  }});
}
