import PostalMime from "postal-mime";

const DOMAIN = "abzmh.top";
const SESSION_COOKIE = "abzmh_admin_session";
const SESSION_HOURS = 12;
const PASSWORD_ITERATIONS = 100000; // Cloudflare Workers WebCrypto limit
const EMAIL_RETENTION_DAYS = 2;
const MAX_BODY_CHARS = 40000;
const MAX_HTML_CHARS = 120000;

const HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>ABZMH Mail 管理后台</title>
<style>
:root{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#172033;background:#f4f7fb}*{box-sizing:border-box}body{margin:0;min-height:100vh}.shell{width:min(1100px,calc(100% - 32px));margin:auto;padding:28px 0 56px}header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:25px}.brand{display:flex;align-items:center;gap:12px}.logo{width:42px;height:42px;display:grid;place-items:center;color:#fff;background:#2563eb;border-radius:13px;font-weight:800}.brand-name{font-weight:800;font-size:18px}.brand-caption{color:#718096;font-size:12px;margin-top:2px}.header-actions{display:flex;gap:8px;align-items:center}button{border:0;border-radius:10px;padding:11px 14px;font:inherit;font-size:13px;font-weight:750;cursor:pointer}button:disabled{opacity:.55;cursor:wait}.primary{background:#2563eb;color:#fff}.primary:hover:not(:disabled){background:#1d4ed8}.secondary{background:#eff6ff;color:#1e40af}.danger{background:#fff1f2;color:#be123c}.ghost{background:#f1f5f9;color:#475569}.small{padding:7px 10px;font-size:12px}.card{background:#fff;border:1px solid #e3e9f2;border-radius:17px;padding:20px;box-shadow:0 8px 28px rgba(29,50,84,.04)}.login{width:min(420px,100%);margin:8vh auto}.login h1,.force h1{font-size:22px;margin:0 0 8px}.muted{color:#718096;font-size:13px;line-height:1.6;margin:0 0 18px}label{display:block;color:#344054;font-size:13px;font-weight:700;margin:14px 0 7px}input{width:100%;border:1px solid #d7dfeb;border-radius:10px;padding:11px 12px;font:inherit;color:#172033;background:#fff;outline:none}input:focus{border-color:#6b9cff;box-shadow:0 0 0 3px rgba(37,99,235,.1)}.login button,.force button{width:100%;margin-top:14px}.status{font-size:13px;min-height:20px;margin:11px 0 0;color:#475569}.error{color:#b42318!important}.ok{color:#067647!important}#app[hidden],#login[hidden],#force[hidden],#password-panel[hidden],.panel[hidden]{display:none!important}.topline{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin:0 0 18px}.topline h1{font-size:25px;margin:0 0 5px;letter-spacing:-.5px}.topline p{margin:0;color:#718096;font-size:13px}.tabs{display:flex;gap:8px;border-bottom:1px solid #e5eaf2;margin-bottom:18px}.tab{background:transparent;color:#64748b;border-radius:9px 9px 0 0;padding:12px 15px;border-bottom:2px solid transparent}.tab.active{color:#1d4ed8;border-bottom-color:#2563eb}.panel-title{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:15px}.panel-title h2{font-size:17px;margin:0}.addbar{display:block;max-width:760px;margin:2px 0 18px}.addbar .field{width:100%;min-width:0}.add-input-row{display:grid;grid-template-columns:minmax(160px,1fr) auto auto;align-items:center;gap:10px}.add-input-row input{height:44px}.domain-suffix{color:#64748b;font-size:13px;white-space:nowrap}.add-input-row button{height:44px;min-width:112px}.field-hint{margin:7px 0 0;color:#718096;font-size:12px;line-height:1.5}.field-hint.warning{color:#b45309;font-weight:700}.global-error{margin:0 0 16px;padding:12px 14px;background:#fff1f2;border:1px solid #fecdd3;color:#9f1239;border-radius:10px;font-size:13px;line-height:1.5}.global-error[hidden]{display:none!important}.table-wrap{overflow-x:auto;border:1px solid #edf0f5;border-radius:12px}table{width:100%;border-collapse:collapse;min-width:620px}th,td{text-align:left;padding:12px 13px;border-bottom:1px solid #edf0f5;font-size:13px}th{color:#64748b;background:#f8fafc;font-weight:700}tr:last-child td{border-bottom:0}.address{font-weight:750;overflow-wrap:anywhere}.sub{display:block;color:#94a3b8;font-size:11px;margin-top:4px}.empty{color:#94a3b8;text-align:center;padding:28px 12px;font-size:13px}.mail-layout{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:16px}.mailbox-select{display:grid;gap:7px;max-height:600px;overflow:auto}.mailbox-choice{text-align:left;background:#f8fafc;border:1px solid #e5eaf2;color:#334155;padding:12px;border-radius:10px}.mailbox-choice.active{border-color:#93b4ff;background:#eff6ff;color:#1d4ed8}.mailbox-choice strong{display:block;overflow-wrap:anywhere}.mailbox-choice span{display:block;color:#94a3b8;font-size:11px;margin-top:5px}.messages{display:grid;gap:9px}.message{border:1px solid #e5eaf2;border-radius:12px;padding:13px}.message-head{display:flex;justify-content:space-between;gap:12px;color:#64748b;font-size:11px}.message-subject{font-weight:800;margin:8px 0 5px;font-size:14px;overflow-wrap:anywhere}.message-sender{color:#64748b;font-size:12px;overflow-wrap:anywhere}.message-body{white-space:pre-wrap;overflow-wrap:anywhere;color:#344054;background:#f8fafc;padding:11px;border-radius:8px;font:12px/1.6 ui-monospace,Consolas,monospace;margin:11px 0 0;max-height:280px;overflow:auto}.message-open{display:block;width:100%;text-align:left;background:#fff;border:1px solid #e5eaf2;border-radius:12px;padding:14px;color:inherit;box-shadow:0 2px 8px rgba(29,50,84,.025)}.message-open:hover{border-color:#93b4ff;background:#fbfdff}.message-preview{display:block;color:#64748b;font-size:12px;line-height:1.55;margin-top:8px;overflow-wrap:anywhere}.message-open .message-subject{margin:8px 0 4px}.email-detail{background:#fff;border:1px solid #e5eaf2;border-radius:14px;overflow:hidden}.email-detail[hidden]{display:none!important}.email-detail-toolbar{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px 14px;background:#f8fafc;border-bottom:1px solid #e5eaf2}.email-detail-meta{padding:20px;border-bottom:1px solid #edf0f5}.email-detail-meta h2{font-size:21px;line-height:1.35;margin:0 0 14px;overflow-wrap:anywhere}.email-meta-row{font-size:13px;color:#475569;line-height:1.7;overflow-wrap:anywhere}.email-frame{display:block;width:100%;height:72vh;min-height:560px;border:0;background:#fff}.email-text-fallback{white-space:pre-wrap;overflow-wrap:anywhere;padding:22px;font:14px/1.7 system-ui,sans-serif;color:#253047}.email-format-badge{display:inline-block;background:#eff6ff;color:#1d4ed8;border-radius:99px;padding:4px 8px;font-size:11px;font-weight:750;margin-top:10px}.note{margin-top:15px;color:#94a3b8;font-size:11px;line-height:1.6}.summary{display:flex;gap:12px;flex-wrap:wrap;color:#64748b;font-size:12px;margin-bottom:14px}.summary b{color:#172033}@media(max-width:700px){.shell{padding-top:20px}.topline{align-items:flex-start;flex-direction:column}.mail-layout{grid-template-columns:1fr}.mailbox-select{max-height:220px}.addbar{align-items:stretch;flex-direction:column}.add-input-row{grid-template-columns:minmax(0,1fr) auto}.domain-suffix{grid-column:1;grid-row:2;margin-top:-7px}.add-input-row input{grid-column:1;grid-row:1}.add-input-row button{grid-column:2;grid-row:1 / span 2;height:44px}.header-actions{flex-wrap:wrap}}
</style></head><body><div class="shell">
<header><div class="brand"><div class="logo">A</div><div><div class="brand-name">ABZMH Mail</div><div class="brand-caption">邮箱与收件管理</div></div></div><div class="header-actions"><button id="change-password-button" class="ghost small" hidden>修改密码</button><button id="logout" class="ghost small" hidden>退出登录</button></div></header>
<div id="global-error" class="global-error" role="alert" hidden></div>
<section id="login" class="card login"><h1>管理员登录</h1><p class="muted">请输入管理员账号和密码，管理邮箱地址及收到的邮件。</p><p class="field-hint">账号不区分大小写；密码区分大小写，请留意 Caps Lock。</p><form id="login-form"><label for="username">账号</label><input id="username" value="admin" maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false" required><label for="login-password">密码</label><input id="login-password" type="password" autocomplete="current-password" required><p id="caps-hint" class="field-hint">账号不区分大小写；密码区分大小写。</p><button id="login-submit" class="primary" type="submit">登录</button><p id="login-status" class="status" role="status"></p></form></section>
<section id="force" class="card login force" hidden><h1>请先修改初始密码</h1><p class="muted">首次登录使用的是临时初始密码。为了保护邮箱内容，请设置一个至少 12 位的新密码后继续。</p><form id="force-form"><label for="force-current">当前密码</label><input id="force-current" type="password" autocomplete="current-password" required><label for="force-new">新密码（至少 12 位）</label><input id="force-new" type="password" minlength="12" autocomplete="new-password" required><label for="force-confirm">确认新密码</label><input id="force-confirm" type="password" minlength="12" autocomplete="new-password" required><button class="primary" type="submit">保存新密码</button><p id="force-status" class="status"></p></form></section>
<section id="password-panel" class="card login" hidden><div class="panel-title"><h2>修改管理员密码</h2><button id="close-password" class="ghost small" type="button">返回</button></div><form id="password-form"><label for="old-password">当前密码</label><input id="old-password" type="password" autocomplete="current-password" required><label for="new-password">新密码（至少 12 位）</label><input id="new-password" type="password" minlength="12" autocomplete="new-password" required><label for="confirm-password">确认新密码</label><input id="confirm-password" type="password" minlength="12" autocomplete="new-password" required><button class="primary" type="submit">修改密码</button><p id="password-status" class="status"></p></form></section>
<main id="app" hidden><div class="topline"><div><h1>邮箱管理中心</h1><p>仅列表中存在的邮箱地址接收邮件；删除邮箱会同时永久删除该邮箱的邮件。</p></div></div><nav class="tabs"><button class="tab active" data-tab="mailboxes">已创建邮箱</button><button class="tab" data-tab="messages">收件信息</button></nav>
<section id="mailboxes-panel" class="panel card"><div class="panel-title"><h2>已创建邮箱</h2><button id="reload-mailboxes" class="secondary small">刷新列表</button></div><form id="add-form" class="addbar"><div class="field"><label for="prefix">新增邮箱前缀</label><div class="add-input-row"><input id="prefix" maxlength="64" placeholder="例如：sales 或 test001" required><span class="domain-suffix">@abzmh.top</span><button id="add-button" class="primary" type="submit">增加邮箱</button></div><p class="field-hint">支持英文字母、数字、点、下划线、加号和连字符。</p></div></form><p id="mailbox-status" class="status"></p><div class="summary" id="mailbox-summary"></div><div id="mailbox-table" class="table-wrap"></div><p class="note">删除为永久删除：邮箱地址和该邮箱所有历史邮件会一起从 D1 删除，无法在后台恢复。</p></section>
<section id="messages-panel" class="panel card" hidden><div class="panel-title"><h2>收件信息</h2><button id="reload-messages" class="secondary small">刷新邮件</button></div><div class="mail-layout"><div><label>选择邮箱</label><div id="mailbox-select" class="mailbox-select"></div></div><div><div id="selected-address" class="muted">请先选择一个邮箱。</div><div id="messages-list" class="messages"><div class="empty">尚未选择邮箱。</div></div><section id="email-detail" class="email-detail" hidden><div class="email-detail-toolbar"><button id="email-back" class="secondary small" type="button">← 返回邮件列表</button><button id="email-images" class="ghost small" type="button" hidden>加载外部图片</button></div><div class="email-detail-meta"><h2 id="detail-subject"></h2><div id="detail-from" class="email-meta-row"></div><div id="detail-to" class="email-meta-row"></div><div id="detail-date" class="email-meta-row"></div><span id="detail-format" class="email-format-badge"></span></div><iframe id="email-frame" class="email-frame" title="邮件正文" sandbox="" referrerpolicy="no-referrer" loading="lazy"></iframe></section></div></div><p class="note">只显示最近 48 小时内收到的邮件。超过 48 小时的邮件会自动从数据库删除，清理任务每 15 分钟运行一次。</p></section></main>
</div>
<script src="/app.js" defer></script></body></html>`;

const APP_JS = "(function(){\nconst $=id=>document.getElementById(id);let mailboxes=[];let selectedMailboxId=\"\";let mustChange=false;\nfunction status(id,text,kind){const e=$(id);if(!e){console.error(\"Missing status element:\",id);return;}e.textContent=text||\"\";e.className=\"status\"+(kind?\" \"+kind:\"\")}\nfunction showGlobalError(message){const box=$(\"global-error\");if(box){box.hidden=false;box.textContent=message;}console.error(message);}\nwindow.addEventListener(\"error\",event=>showGlobalError(\"页面脚本异常：\"+(event.message||\"未知错误\")));\nwindow.addEventListener(\"unhandledrejection\",event=>showGlobalError(\"异步操作异常：\"+(event.reason?.message||String(event.reason||\"未知错误\"))));\nasync function api(path,options={}){const headers=Object.assign({},options.headers||{});if(options.body)headers[\"Content-Type\"]=\"application/json\";let r;try{r=await fetch(path,Object.assign({credentials:\"same-origin\",cache:\"no-store\"},options,{headers}))}catch(e){throw new Error(\"网络请求失败：\"+(e.message||String(e)))}const raw=await r.text();let data={};try{data=raw?JSON.parse(raw):{}}catch(_){data={error:raw.slice(0,500)||(\"服务器返回非 JSON 内容（HTTP \"+r.status+\"）\")}}if(r.status===401){showLogin();throw new Error(data.error||\"登录已过期，请重新登录。\")}if(!r.ok)throw new Error(data.error||data.message||(\"请求失败（HTTP \"+r.status+\"）\"));return data}\nfunction hideAll(){[\"login\",\"force\",\"password-panel\",\"app\"].forEach(id=>$(id).hidden=true)}\nfunction showLogin(){hideAll();$(\"login\").hidden=false;$(\"logout\").hidden=true;$(\"change-password-button\").hidden=true}\nfunction showApp(){hideAll();$(\"app\").hidden=false;$(\"logout\").hidden=false;$(\"change-password-button\").hidden=false;loadMailboxes()}\nfunction showTab(tab){document.querySelectorAll(\".tab\").forEach(b=>b.classList.toggle(\"active\",b.dataset.tab===tab));$(\"mailboxes-panel\").hidden=tab!==\"mailboxes\";$(\"messages-panel\").hidden=tab!==\"messages\";if(tab===\"messages\")loadMailboxChoices()}\nfunction el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}\nasync function loadMailboxes(){status(\"mailbox-status\",\"正在读取邮箱列表…\",\"\");try{const data=await api(\"/api/admin/mailboxes\");mailboxes=data.mailboxes||[];$ (\"mailbox-summary\").replaceChildren(el(\"span\",\"\",\"当前邮箱：\"),el(\"b\",\"\",String(mailboxes.length)),el(\"span\",\"\",\"个\"));renderMailboxTable();status(\"mailbox-status\",\"邮箱列表已更新。\",\"ok\")}catch(e){status(\"mailbox-status\",e.message,\"error\")}}\nfunction renderMailboxTable(){const host=$(\"mailbox-table\");host.replaceChildren();if(!mailboxes.length){host.appendChild(el(\"div\",\"empty\",\"目前还没有创建邮箱。请在上方输入前缀并点击“增加邮箱”。\"));return}const table=el(\"table\");const thead=el(\"thead\");const hr=el(\"tr\");[\"邮箱地址\",\"最近 48 小时邮件数\",\"最近收件时间\",\"操作\"].forEach(t=>hr.appendChild(el(\"th\",\"\",t)));thead.appendChild(hr);table.appendChild(thead);const body=el(\"tbody\");mailboxes.forEach(m=>{const tr=el(\"tr\");const addr=el(\"td\");addr.appendChild(el(\"span\",\"address\",m.email_address));addr.appendChild(el(\"span\",\"sub\",\"创建于 \"+(m.created_at||\"\")));tr.appendChild(addr);tr.appendChild(el(\"td\",\"\",String(m.email_count||0)));tr.appendChild(el(\"td\",\"\",m.last_received||\"—\"));const actions=el(\"td\");const view=el(\"button\",\"secondary small\",\"查看邮件\");view.type=\"button\";view.addEventListener(\"click\",()=>{selectedMailboxId=m.id;showTab(\"messages\")});const del=el(\"button\",\"danger small\",\"删除\");del.type=\"button\";del.style.marginLeft=\"6px\";del.addEventListener(\"click\",()=>deleteMailbox(m));actions.append(view,del);tr.appendChild(actions);body.appendChild(tr)});table.appendChild(body);host.appendChild(table)}\nasync function addMailbox(event){event.preventDefault();const prefix=$(\"prefix\").value.trim().toLowerCase();$(\"add-button\").disabled=true;status(\"mailbox-status\",\"正在创建邮箱…\",\"\");try{const data=await api(\"/api/admin/mailboxes\",{method:\"POST\",body:JSON.stringify({prefix})});$(\"prefix\").value=\"\";status(\"mailbox-status\",\"已创建：\"+data.email,\"ok\");await loadMailboxes()}catch(e){status(\"mailbox-status\",e.message,\"error\")}finally{$(\"add-button\").disabled=false}}\nasync function deleteMailbox(m){if(!confirm(\"确定永久删除 \"+m.email_address+\"？该邮箱的全部邮件也会一起删除，无法恢复。\"))return;try{await api(\"/api/admin/mailboxes/\"+encodeURIComponent(m.id),{method:\"DELETE\"});if(selectedMailboxId===m.id)selectedMailboxId=\"\";status(\"mailbox-status\",\"邮箱及其邮件已永久删除。\",\"ok\");await loadMailboxes()}catch(e){status(\"mailbox-status\",e.message,\"error\")}}\nasync function loadMailboxChoices(){try{const data=await api(\"/api/admin/mailboxes\");mailboxes=data.mailboxes||[];const host=$(\"mailbox-select\");host.replaceChildren();if(!mailboxes.length){host.appendChild(el(\"div\",\"empty\",\"当前没有邮箱。\"));$(\"selected-address\").textContent=\"\";$(\"messages-list\").replaceChildren(el(\"div\",\"empty\",\"请先创建邮箱。\"));return}if(!mailboxes.some(m=>m.id===selectedMailboxId))selectedMailboxId=mailboxes[0].id;mailboxes.forEach(m=>{const b=el(\"button\",\"mailbox-choice\"+(m.id===selectedMailboxId?\" active\":\"\"));b.type=\"button\";b.append(el(\"strong\",\"\",m.email_address),el(\"span\",\"\",String(m.email_count||0)+\" 封（近 48 小时）\"));b.addEventListener(\"click\",()=>{selectedMailboxId=m.id;loadMailboxChoices();loadMessages()});host.appendChild(b)});await loadMessages()}catch(e){$(\"mailbox-select\").textContent=e.message}}\nfunction escapeHtml(value){return String(value==null?\"\":value).replace(/[&<>\\\"']/g,ch=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\\\"':\"&quot;\",\"'\":\"&#39;\"}[ch]))}\nfunction buildEmailDocument(rawHtml, allowRemoteImages){\n  const parser=new DOMParser();\n  const doc=parser.parseFromString(String(rawHtml||\"\"),\"text/html\");\n  doc.querySelectorAll(\"script,iframe,frame,frameset,object,embed,form,input,button,textarea,select,option,meta,base,link,applet,portal,audio,video,source,track\").forEach(node=>node.remove());\n  doc.querySelectorAll(\"*\").forEach(node=>{\n    Array.from(node.attributes).forEach(attr=>{\n      const name=attr.name.toLowerCase();\n      const value=attr.value.trim();\n      if(name.startsWith(\"on\")||[\"srcdoc\",\"action\",\"formaction\"].includes(name)){\n        node.removeAttribute(attr.name);return;\n      }\n      if(name===\"href\"||name===\"xlink:href\"){\n        if(!/^(https:\\/\\/|mailto:|tel:|#)/i.test(value))node.removeAttribute(attr.name);\n      }\n      if([\"src\",\"poster\",\"background\"].includes(name)){\n        const safeData=/^data:image\\/(png|jpeg|gif|webp|avif);base64,/i.test(value);\n        const safeHttps=/^https:\\/\\//i.test(value);\n        if(!safeData&&!safeHttps)node.removeAttribute(attr.name);\n      }\n    });\n  });\n  const policy=\"default-src 'none'; img-src data:\"+(allowRemoteImages?\" https:\":\"\")+\"; style-src 'unsafe-inline'; font-src data:; media-src 'none'; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'\";\n  const csp=doc.createElement(\"meta\");csp.httpEquiv=\"Content-Security-Policy\";csp.content=policy;doc.head.prepend(csp);\n  const responsive=doc.createElement(\"style\");\n  responsive.textContent=\"html{background:#fff}body{max-width:100%;margin:0;padding:18px;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}pre{white-space:pre-wrap;overflow-wrap:anywhere}*{max-width:100%}\";\n  doc.head.append(responsive);\n  return \"<!doctype html>\"+doc.documentElement.outerHTML;\n}\nfunction showEmailList(){$(\"email-detail\").hidden=true;$(\"messages-list\").hidden=false;$(\"email-frame\").srcdoc=\"\"}\nasync function openEmail(emailId){\n  $(\"messages-list\").hidden=true;\n  $(\"email-detail\").hidden=false;\n  $(\"detail-subject\").textContent=\"正在加载邮件…\";\n  $(\"detail-from\").textContent=\"\";$(\"detail-to\").textContent=\"\";$(\"detail-date\").textContent=\"\";\n  $(\"detail-format\").textContent=\"\";$(\"email-images\").hidden=true;\n  $(\"email-frame\").srcdoc=\"<!doctype html><html><body style='font-family:system-ui;padding:24px;color:#64748b'>正在加载邮件正文…</body></html>\";\n  try{\n    const data=await api(\"/api/admin/emails/\"+encodeURIComponent(emailId)+\"?mailbox_id=\"+encodeURIComponent(selectedMailboxId));\n    $(\"detail-subject\").textContent=data.subject||\"（无主题）\";\n    $(\"detail-from\").textContent=\"发件人：\"+(data.sender||\"未知发件人\");\n    $(\"detail-to\").textContent=\"收件人：\"+(data.recipient||\"\");\n    $(\"detail-date\").textContent=\"收件时间：\"+(data.received_at||\"\");\n    const hasHtml=typeof data.html_body===\"string\"&&data.html_body.trim().length>0;\n    $(\"detail-format\").textContent=hasHtml?\"HTML 邮件\":\"纯文本邮件\";\n    const frame=$(\"email-frame\");\n    if(hasHtml){\n      let allowRemote=false;\n      const render=()=>{frame.srcdoc=buildEmailDocument(data.html_body,allowRemote)};\n      render();\n      $(\"email-images\").hidden=false;\n      $(\"email-images\").textContent=\"加载外部图片\";\n      $(\"email-images\").onclick=()=>{allowRemote=!allowRemote;$(\"email-images\").textContent=allowRemote?\"已允许外部图片（点击关闭）\":\"加载外部图片\";render()};\n    }else{\n      $(\"email-images\").hidden=true;\n      const plain=escapeHtml(data.text_body||\"这封邮件没有可显示的正文。\");\n      frame.srcdoc=\"<!doctype html><html lang='zh-CN'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta http-equiv='Content-Security-Policy' content=\\\"default-src 'none'; style-src 'unsafe-inline'\\\"><style>body{margin:0;padding:24px;font:14px/1.8 system-ui;color:#253047}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}</style></head><body><pre>\"+plain+\"</pre></body></html>\";\n    }\n  }catch(error){\n    $(\"detail-subject\").textContent=\"无法打开邮件\";\n    $(\"email-frame\").srcdoc=\"<!doctype html><html><body style='font-family:system-ui;padding:24px;color:#b42318'>\"+escapeHtml(error.message)+\"</body></html>\";\n  }\n}\nasync function loadMessages(){\n  if(!selectedMailboxId)return;\n  showEmailList();\n  const m=mailboxes.find(x=>x.id===selectedMailboxId);\n  $(\"selected-address\").textContent=m?m.email_address:\"\";\n  $(\"messages-list\").replaceChildren(el(\"div\",\"empty\",\"正在加载邮件…\"));\n  try{\n    const data=await api(\"/api/admin/emails?mailbox_id=\"+encodeURIComponent(selectedMailboxId));\n    const list=$(\"messages-list\");list.replaceChildren();\n    if(!data.emails.length){list.appendChild(el(\"div\",\"empty\",\"这个邮箱最近 48 小时没有收到邮件。\"));return;}\n    data.emails.forEach(mail=>{\n      const open=el(\"button\",\"message-open\");open.type=\"button\";\n      const head=el(\"div\",\"message-head\");\n      head.append(el(\"span\",\"\",mail.received_at||\"\"),el(\"span\",\"\",String(mail.size_bytes||0)+\" bytes\"));\n      const subject=el(\"div\",\"message-subject\",mail.subject||\"（无主题）\");\n      const sender=el(\"div\",\"message-sender\",\"发件人：\"+(mail.sender||\"未知\"));\n      const preview=el(\"span\",\"message-preview\",(mail.has_html?\"HTML 邮件 · \":\"纯文本 · \")+(mail.text_body||\"点击查看邮件正文。\").slice(0,180));\n      open.append(head,subject,sender,preview);\n      open.addEventListener(\"click\",()=>openEmail(mail.id));\n      list.appendChild(open);\n    });\n  }catch(e){$(\"messages-list\").replaceChildren(el(\"div\",\"empty\",e.message));}\n}\n$(\"email-back\").addEventListener(\"click\",showEmailList);\nfunction updateCapsLock(event){const hint=$(\"caps-hint\");if(!hint)return;const on=event.getModifierState&&event.getModifierState(\"CapsLock\");hint.textContent=on?\"Caps Lock 已开启：密码区分大小写，请检查大小写。\":\"账号不区分大小写；密码区分大小写。\";hint.className=\"field-hint\"+(on?\" warning\":\"\");}\n$(\"login-password\").addEventListener(\"keydown\",updateCapsLock);\n$(\"login-password\").addEventListener(\"keyup\",updateCapsLock);\n$(\"login-password\").addEventListener(\"focus\",updateCapsLock);\nasync function changePassword(currentPassword,newPassword){return api(\"/api/auth/change-password\",{method:\"POST\",body:JSON.stringify({currentPassword,newPassword})})}\n$(\"login-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const button=$(\"login-submit\");button.disabled=true;button.textContent=\"正在登录…\";status(\"login-status\",\"正在登录…\",\"\");const username=$(\"username\").value.trim();const password=$(\"login-password\").value;try{const data=await api(\"/api/auth/login\",{method:\"POST\",body:JSON.stringify({username,password})});$(\"login-password\").value=\"\";mustChange=!!data.mustChangePassword;if(mustChange){hideAll();$(\"force\").hidden=false;$(\"force-current\").value=password}else{showApp()}}catch(err){status(\"login-status\",\"登录失败：\"+err.message,\"error\")}finally{button.disabled=false;button.textContent=\"登录\"}});\n$(\"force-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const old=$(\"force-current\").value;const one=$(\"force-new\").value;const two=$(\"force-confirm\").value;if(one!==two){status(\"force-status\",\"两次输入的新密码不一致。\",\"error\");return}try{await changePassword(old,one);$(\"force-form\").reset();mustChange=false;showApp()}catch(err){status(\"force-status\",err.message,\"error\")}});\n$(\"password-form\").addEventListener(\"submit\",async e=>{e.preventDefault();const old=$(\"old-password\").value;const one=$(\"new-password\").value;const two=$(\"confirm-password\").value;if(one!==two){status(\"password-status\",\"两次输入的新密码不一致。\",\"error\");return}try{await changePassword(old,one);$(\"password-form\").reset();status(\"password-status\",\"密码修改成功。\",\"ok\");$(\"password-panel\").hidden=true;$(\"app\").hidden=false}catch(err){status(\"password-status\",err.message,\"error\")}});\n$(\"change-password-button\").addEventListener(\"click\",()=>{hideAll();$(\"password-panel\").hidden=false});$(\"close-password\").addEventListener(\"click\",()=>{$(\"password-panel\").hidden=true;$ (\"app\").hidden=false});\n$(\"logout\").addEventListener(\"click\",async()=>{try{await api(\"/api/auth/logout\",{method:\"POST\"})}catch(_){}showLogin()});$(\"add-form\").addEventListener(\"submit\",addMailbox);$(\"reload-mailboxes\").addEventListener(\"click\",loadMailboxes);$(\"reload-messages\").addEventListener(\"click\",loadMessages);document.querySelectorAll(\".tab\").forEach(b=>b.addEventListener(\"click\",()=>showTab(b.dataset.tab)));\n(async()=>{try{const me=await api(\"/api/auth/me\");if(me.mustChangePassword){hideAll();$(\"force\").hidden=false}else showApp()}catch(_){showLogin()}})();\n})();";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

function randomBytes(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function randomToken() {
  return bytesToBase64(randomBytes(32)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function passwordHash(password, saltBase64, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: base64ToBytes(saltBase64), iterations, hash: "SHA-256" },
    key,
    256
  );
  return bytesToBase64(new Uint8Array(bits));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function parseCookies(request) {
  const raw = request.headers.get("Cookie") || "";
  const cookies = {};
  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index > 0) cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return cookies;
}

function cookieHeader(request, token, maxAge) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}

function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

async function getSession(request, env) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(`
    SELECT s.token_hash, s.username, u.must_change_password
    FROM admin_sessions s
    JOIN admin_users u ON u.username = s.username
    WHERE s.token_hash = ? AND s.expires_at > CURRENT_TIMESTAMP
    LIMIT 1
  `).bind(tokenHash).first();
  return row || null;
}

async function requireAdmin(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "登录已过期，请重新登录。" }, 401) };
  if (Number(session.must_change_password) === 1) {
    const url = new URL(request.url);
    const allowedDuringForcedChange =
      (request.method === "POST" && url.pathname === "/api/auth/change-password") ||
      (request.method === "GET" && url.pathname === "/api/auth/me");
    if (!allowedDuringForcedChange) {
      return { response: json({ error: "首次登录必须先修改初始密码。" }, 403) };
    }
  }
  return { session };
}

async function bootstrapAdmin(request, env) {
  if (!env.ADMIN_KEY) return json({ error: "未配置一次性初始化密钥。" }, 503);
  const header = request.headers.get("Authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!safeEqual(supplied, env.ADMIN_KEY)) return json({ error: "初始化授权失败。" }, 401);

  const count = await env.DB.prepare("SELECT COUNT(*) AS count FROM admin_users").first();
  if (Number(count?.count || 0) > 0) return json({ error: "管理员已经初始化，不能重复创建。" }, 409);

  let body;
  try { body = await request.json(); } catch { return json({ error: "请求格式无效。" }, 400); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-z][a-z0-9_-]{2,31}$/.test(username)) return json({ error: "管理员账号格式无效。" }, 400);
  if (password.length < 6 || password.length > 128) return json({ error: "初始密码长度无效。" }, 400);

  const salt = bytesToBase64(randomBytes(16));
  const hash = await passwordHash(password, salt, PASSWORD_ITERATIONS);
  await env.DB.prepare(`
    INSERT INTO admin_users (username, password_salt, password_hash, password_iterations, must_change_password)
    VALUES (?, ?, ?, ?, 1)
  `).bind(username, salt, hash, PASSWORD_ITERATIONS).run();

  return json({ success: true, username, mustChangePassword: true });
}

async function ipHash(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown-ip";
  const pepper = env.ADMIN_KEY || "abzmh-login-rate-limit";
  return sha256Hex(pepper + ":" + ip);
}

async function login(request, env) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "请求格式无效。" }, 400); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!username || password.length > 128) return json({ error: "账号或密码错误。" }, 401);

  const hashIp = await ipHash(request, env);
  await env.DB.prepare("DELETE FROM admin_login_attempts WHERE created_at < datetime('now', '-1 day')").run();
  const attempts = await env.DB.prepare(`
    SELECT COUNT(*) AS count FROM admin_login_attempts
    WHERE ip_hash = ? AND created_at >= datetime('now', '-15 minutes')
  `).bind(hashIp).first();
  if (Number(attempts?.count || 0) >= 10) return json({ error: "登录尝试次数过多，请 15 分钟后再试。" }, 429);

  const user = await env.DB.prepare(`
    SELECT username, password_salt, password_hash, password_iterations, must_change_password
    FROM admin_users WHERE username = ? COLLATE NOCASE LIMIT 1
  `).bind(username).first();

  const salt = user?.password_salt || bytesToBase64(new Uint8Array(16));
  const iterations = Number(user?.password_iterations || PASSWORD_ITERATIONS);
  const calculated = await passwordHash(password || "invalid-password-placeholder", salt, iterations);
  if (!user || !safeEqual(calculated, user.password_hash)) {
    await env.DB.prepare("INSERT INTO admin_login_attempts (id, ip_hash) VALUES (?, ?)")
      .bind(crypto.randomUUID(), hashIp).run();
    return json({ error: "账号或密码错误。" }, 401);
  }

  await env.DB.prepare("DELETE FROM admin_login_attempts WHERE ip_hash = ?").bind(hashIp).run();
  const rawToken = randomToken();
  const tokenHash = await sha256Hex(rawToken);
  await env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at <= CURRENT_TIMESTAMP").run();
  await env.DB.prepare(`
    INSERT INTO admin_sessions (token_hash, username, expires_at)
    VALUES (?, ?, datetime('now', '+${SESSION_HOURS} hours'))
  `).bind(tokenHash, user.username).run();

  return json({
    success: true,
    username: user.username,
    mustChangePassword: Number(user.must_change_password) === 1
  }, 200, { "Set-Cookie": cookieHeader(request, rawToken, SESSION_HOURS * 3600) });
}

async function changePassword(request, env, session) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "请求格式无效。" }, 400); }
  const currentPassword = String(body.currentPassword || "");
  const newPassword = String(body.newPassword || "");
  if (newPassword.length < 12 || newPassword.length > 128) {
    return json({ error: "新密码必须为 12 至 128 个字符。" }, 400);
  }
  if (newPassword === currentPassword) return json({ error: "新密码不能与当前密码相同。" }, 400);

  const user = await env.DB.prepare(`
    SELECT password_salt, password_hash, password_iterations
    FROM admin_users WHERE username = ? LIMIT 1
  `).bind(session.username).first();
  if (!user) return json({ error: "管理员账号不存在。" }, 404);
  const currentHash = await passwordHash(currentPassword, user.password_salt, Number(user.password_iterations));
  if (!safeEqual(currentHash, user.password_hash)) return json({ error: "当前密码不正确。" }, 401);

  const salt = bytesToBase64(randomBytes(16));
  const hash = await passwordHash(newPassword, salt, PASSWORD_ITERATIONS);
  await env.DB.batch([
    env.DB.prepare(`UPDATE admin_users SET password_salt = ?, password_hash = ?, password_iterations = ?, must_change_password = 0, updated_at = CURRENT_TIMESTAMP WHERE username = ?`)
      .bind(salt, hash, PASSWORD_ITERATIONS, session.username),
    env.DB.prepare("DELETE FROM admin_sessions WHERE username = ? AND token_hash <> ?")
      .bind(session.username, session.token_hash)
  ]);
  return json({ success: true });
}

async function logout(request, env, session) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(session.token_hash).run();
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ success: true }, 200, {
    "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`
  });
}

function validPrefix(prefix) {
  return typeof prefix === "string" && prefix.length <= 64 &&
    /^(?!.*\.\.)[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/.test(prefix) &&
    !["admin", "administrator", "postmaster", "abuse", "webmaster", "hostmaster", "mailer-daemon", "support", "security"].includes(prefix);
}

async function pruneData(env) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM emails WHERE received_at < datetime('now', '-2 days')"),
    env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at <= CURRENT_TIMESTAMP"),
    env.DB.prepare("DELETE FROM admin_login_attempts WHERE created_at < datetime('now', '-1 day')")
  ]);
}

async function listMailboxes(env) {
  await pruneData(env);
  const result = await env.DB.prepare(`
    SELECT m.id, m.email_address, m.created_at,
      COUNT(e.id) AS email_count,
      MAX(e.received_at) AS last_received
    FROM mailboxes m
    LEFT JOIN emails e
      ON e.mailbox_id = m.id
      AND e.received_at >= datetime('now', '-2 days')
    WHERE m.is_active = 1
    GROUP BY m.id
    ORDER BY m.created_at DESC
  `).all();
  return result.results || [];
}

async function createMailbox(request, env) {
  if (!sameOrigin(request)) return json({ error: "请求来源无效。" }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "请求格式无效。" }, 400); }
  const prefix = String(body.prefix || "").trim().toLowerCase();
  if (!validPrefix(prefix)) return json({ error: "邮箱前缀无效。请使用英文字母、数字、点、下划线、加号或连字符。" }, 400);
  const address = prefix + "@" + DOMAIN;

  const old = await env.DB.prepare("SELECT id, is_active FROM mailboxes WHERE email_address = ? COLLATE NOCASE LIMIT 1").bind(address).first();
  if (old && Number(old.is_active) === 1) return json({ error: "这个邮箱已经存在。" }, 409);
  if (old) {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM emails WHERE mailbox_id = ?").bind(old.id),
      env.DB.prepare("DELETE FROM mailboxes WHERE id = ?").bind(old.id)
    ]);
  }

  const id = crypto.randomUUID();
  const accessHash = await sha256Hex(randomToken());
  await env.DB.prepare(`
    INSERT INTO mailboxes (id, email_address, access_token_hash, is_active)
    VALUES (?, ?, ?, 1)
  `).bind(id, address, accessHash).run();
  return json({ success: true, email: address }, 201);
}

async function deleteMailbox(id, env) {
  const mailbox = await env.DB.prepare("SELECT id FROM mailboxes WHERE id = ? AND is_active = 1 LIMIT 1").bind(id).first();
  if (!mailbox) return json({ error: "邮箱不存在。" }, 404);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM emails WHERE mailbox_id = ?").bind(id),
    env.DB.prepare("DELETE FROM mailboxes WHERE id = ?").bind(id)
  ]);
  return json({ success: true, deleted: true });
}

async function listEmails(url, env) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  if (!mailboxId || mailboxId.length > 100) return json({ error: "请选择邮箱。" }, 400);
  const mailbox = await env.DB.prepare("SELECT email_address FROM mailboxes WHERE id = ? AND is_active = 1 LIMIT 1").bind(mailboxId).first();
  if (!mailbox) return json({ error: "邮箱不存在。" }, 404);
  const result = await env.DB.prepare(`
    SELECT id, sender, subject, text_body, received_at, size_bytes,
      CASE WHEN html_body IS NOT NULL AND length(html_body) > 0 THEN 1 ELSE 0 END AS has_html
    FROM emails
    WHERE mailbox_id = ? AND received_at >= datetime('now', '-2 days')
    ORDER BY received_at DESC LIMIT 100
  `).bind(mailboxId).all();
  return json({ mailbox: mailbox.email_address, emails: result.results || [] });
}

async function getEmailDetail(url, env, emailId) {
  await pruneData(env);
  const mailboxId = url.searchParams.get("mailbox_id") || "";
  if (!mailboxId || mailboxId.length > 100) return json({ error: "请选择邮箱。" }, 400);
  const result = await env.DB.prepare(`
    SELECT e.id, e.sender, e.subject, e.recipient, e.text_body, e.html_body,
      e.received_at, e.size_bytes, m.email_address
    FROM emails e
    INNER JOIN mailboxes m ON m.id = e.mailbox_id
    WHERE e.id = ? AND e.mailbox_id = ? AND m.is_active = 1
      AND e.received_at >= datetime('now', '-2 days')
    LIMIT 1
  `).bind(emailId, mailboxId).first();
  if (!result) return json({ error: "邮件不存在，或已超过 48 小时保留期限。" }, 404);
  return json({
    id: result.id,
    sender: result.sender,
    subject: result.subject,
    recipient: result.recipient || result.email_address,
    text_body: result.text_body,
    html_body: result.html_body,
    received_at: result.received_at,
    size_bytes: result.size_bytes
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === "GET" && url.pathname === "/") return homePage();
      if (request.method === "GET" && url.pathname === "/favicon.ico") {
        return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=86400" } });
      }
      if (request.method === "GET" && url.pathname === "/app.js") {
        return new Response(APP_JS, { headers: {
          "Content-Type": "application/javascript; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }});
      }
      if (request.method === "GET" && url.pathname === "/health") {
        return json({ success: true, worker: "abzmh-email", database: Boolean(env.DB) });
      }
      if (request.method === "POST" && url.pathname === "/api/setup/bootstrap") {
        return await bootstrapAdmin(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/auth/login") return await login(request, env);

      if (url.pathname.startsWith("/api/auth/")) {
        const auth = await requireAdmin(request, env);
        if (auth.response) return auth.response;
        if (request.method === "GET" && url.pathname === "/api/auth/me") {
          return json({ username: auth.session.username, mustChangePassword: Number(auth.session.must_change_password) === 1 });
        }
        if (request.method === "POST" && url.pathname === "/api/auth/change-password") {
          return await changePassword(request, env, auth.session);
        }
        if (request.method === "POST" && url.pathname === "/api/auth/logout") return await logout(request, env, auth.session);
      }

      if (url.pathname.startsWith("/api/admin/")) {
        const auth = await requireAdmin(request, env);
        if (auth.response) return auth.response;
        if (request.method !== "GET" && !sameOrigin(request)) {
          return json({ error: "请求来源无效。" }, 403);
        }
        if (request.method === "GET" && url.pathname === "/api/admin/mailboxes") {
          return json({ mailboxes: await listMailboxes(env) });
        }
        if (request.method === "POST" && url.pathname === "/api/admin/mailboxes") {
          return await createMailbox(request, env);
        }
        const emailDetailMatch = url.pathname.match(/^\/api\/admin\/emails\/([0-9a-f-]+)$/i);
        if (request.method === "GET" && emailDetailMatch) {
          return await getEmailDetail(url, env, emailDetailMatch[1]);
        }
        if (request.method === "GET" && url.pathname === "/api/admin/emails") {
          return await listEmails(url, env);
        }
        const match = url.pathname.match(/^\/api\/admin\/mailboxes\/([0-9a-f-]+)$/i);
        if (request.method === "DELETE" && match) return await deleteMailbox(match[1], env);
      }
      return json({ error: "Not found." }, 404);
    } catch (error) {
      console.error("Request failed:", error);
      const detail = String(error?.message || error || "未知异常").slice(0, 600);
      const message = url.pathname.startsWith("/api/")
        ? "服务器异常：" + detail
        : "服务器内部异常，请稍后重试。";
      return json({ error: message }, 500);
    }
  },

  async email(message, env) {
    const recipient = String(message.to || "").trim().toLowerCase();
    if (!recipient.endsWith("@" + DOMAIN)) {
      message.setReject("Recipient domain not accepted.");
      return;
    }

    await pruneData(env);
    const mailbox = await env.DB.prepare(`
      SELECT id FROM mailboxes
      WHERE email_address = ? COLLATE NOCASE AND is_active = 1
      LIMIT 1
    `).bind(recipient).first();

    if (!mailbox) {
      message.setReject("This address is not in the active mailbox list.");
      return;
    }

    const parsed = await PostalMime.parse(message.raw, {
      maxNestingDepth: 30,
      maxPartCount: 100,
      maxRfc822NestingDepth: 2
    });
    await env.DB.prepare(`
      INSERT INTO emails (
        id, mailbox_id, recipient, sender, subject,
        text_body, html_body, message_id, size_bytes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      crypto.randomUUID(), mailbox.id, recipient,
      String(parsed.from?.address || message.from || "").slice(0, 320),
      String(parsed.subject || "").slice(0, 500),
      String(parsed.text || "").slice(0, MAX_BODY_CHARS),
      typeof parsed.html === "string" && parsed.html.trim()
        ? parsed.html.slice(0, MAX_HTML_CHARS)
        : null,
      parsed.messageId ? String(parsed.messageId).slice(0, 255) : null,
      Math.max(0, Number(message.rawSize || 0))
    ).run();
    console.log("Email stored for active mailbox:", recipient);
  },

  async scheduled(controller, env) {
    await pruneData(env);
    console.log("Retention cleanup completed", controller.cron || "scheduled");
  }
};

function homePage() {
  return new Response(HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; connect-src 'self'; " +
        "style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self'; " +
        "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    }
  });
}
