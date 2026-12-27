const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.sendFile(path.join(__dirname, 'index.html')); });

app.post('/api/export-nova', (req, res) => {
  const theme = String(req.body?.theme || 'game');
  const userAva = String(req.body?.userAva || '');
  const aiAva = String(req.body?.aiAva || '');
  const map = {
    game: { bg: '#0f172a', sb: '#1e293b', txt: '#f8fafc', uBub: 'linear-gradient(135deg,#fe2c55,#ff4d79)', uTxt: '#fff', aBub: '#1e293b', aTxt: '#f8fafc', bd: '#334155', snow: false },
    anime: { bg: '#fdf2f8', sb: '#fce7f3', txt: '#1e293b', uBub: 'linear-gradient(135deg,#ec4899,#8b5cf6)', uTxt: '#fff', aBub: '#ffffff', aTxt: '#0f172a', bd: '#f9a8d4', snow: false },
    xmas: { bg: '#064e3b', sb: '#065f46', txt: '#ecfdf5', uBub: 'linear-gradient(135deg,#dc2626,#ef4444)', uTxt: '#fff', aBub: '#ecfdf5', aTxt: '#064e3b', bd: '#047857', snow: true }
  };
  const st = map[theme] || map.game;
  const bt = String.fromCharCode(96, 96, 96);

  const outHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>Nova AI ✨</title><style>
  *{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',Arial,sans-serif}
  body{background:${st.bg};color:${st.txt};display:flex;height:100vh;overflow:hidden}
  #sidebar{width:250px;background:${st.sb};border-right:1px solid ${st.bd};display:flex;flex-direction:column;padding:12px;flex-shrink:0}
  #sidebar.closed{width:0;padding:0;overflow:hidden;border:none}
  .sb-btn{padding:10px;border:none;background:transparent;color:inherit;border-radius:10px;cursor:pointer;font-size:14px;text-align:left}
  .main{flex:1;display:flex;flex-direction:column;height:100vh;min-width:0}
  header{padding:12px 18px;border-bottom:1px solid ${st.bd};display:flex;align-items:center;gap:10px}
  .icon-btn{width:36px;height:36px;border-radius:50%;border:none;background:rgba(148,163,184,.2);color:inherit;cursor:pointer;font-size:16px}
  #chat{flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:14px;max-width:840px;width:100%;margin:0 auto;z-index:2}
  .bub-row{display:flex;align-items:flex-end;gap:10px;max-width:85%}
  .bub-row.user-row{align-self:flex-end;flex-direction:row-reverse}
  .bub-row.ai-row{align-self:flex-start;width:100%}
  .ava-pic{width:38px;height:38px;border-radius:50%;border:2px solid #fff;object-fit:cover;flex-shrink:0;background:#fff}
  .msg{padding:12px 16px;border-radius:20px;line-height:1.55;font-size:15px;white-space:pre-wrap;word-wrap:break-word}
  .user{background:${st.uBub};color:${st.uTxt};border-bottom-right-radius:5px}
  .ai{background:${st.aBub};color:${st.aTxt};border:1px solid ${st.bd};border-bottom-left-radius:5px;flex:1}
  .gray-code{background:#0f172a;border:1px solid #334155;border-radius:14px;margin:10px 0;overflow:hidden;color:#f8fafc;font-family:Consolas,monospace;font-size:13.5px}
  .gray-code pre{padding:14px;overflow-x:auto;margin:0;white-space:pre}
  .gray-foot{background:#1e293b;padding:7px 14px;display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1}
  .gray-copy{background:#38bdf8;color:#0f172a;border:none;padding:4px 10px;border-radius:6px;font-weight:700;cursor:pointer}
  .bar-wrap{max-width:840px;width:95%;margin:10px auto 16px;z-index:2}
  .bar{display:flex;align-items:center;gap:8px;background:${st.sb};border:1px solid ${st.bd};border-radius:26px;padding:6px 10px}
  .bar input{flex:1;border:none;background:transparent;color:inherit;padding:8px;font-size:15px;outline:none}
  .snow{position:fixed;top:-20px;color:#fff;pointer-events:none;z-index:1;animation:fall linear infinite}
  @keyframes fall{to{transform:translateY(105vh) rotate(360deg)}}
  </style></head><body>
  <aside id="sidebar"><b style="font-size:18px;color:#38bdf8;margin-bottom:10px">✨ Nova AI</b><button class="sb-btn" onclick="newThread()">✏️ Cuộc trò chuyện mới</button></aside>
  <div class="main"><header><button class="icon-btn" onclick="document.getElementById('sidebar').classList.toggle('closed')">☰</button><b>Nova AI (${theme.toUpperCase()})</b></header>
  <div id="chat"></div>
  <div class="bar-wrap"><form class="bar" id="form"><input id="inp" placeholder="Nhắn tin với Nova AI..." autocomplete="off"/><button type="submit" class="icon-btn" style="background:#fe2c55;color:#fff">➤</button></form></div></div>
  <script>
  const USER_AVA=${JSON.stringify(userAva)}, AI_AVA=${JSON.stringify(aiAva)}, HAS_SNOW=${st.snow ? 'true' : 'false'};
  if(HAS_SNOW){for(let i=0;i<22;i++){const s=document.createElement('div');s.className='snow';s.textContent='❄️';s.style.left=Math.random()*100+'vw';s.style.fontSize=(12+Math.random()*14)+'px';s.style.animationDuration=(4+Math.random()*5)+'s';document.body.appendChild(s);}}
  const chat=document.getElementById('chat'),form=document.getElementById('form'),inp=document.getElementById('inp');let history=[];
  function fmt(t){let s=String(t||'').trim();const bt='${bt}';if((s.split(bt).length-1)%2===1)s+='\\n'+bt;const blocks=[];let st=s.indexOf(bt);while(st!==-1){let en=s.indexOf(bt,st+3);if(en===-1)break;let raw=s.slice(st+3,en),nl=raw.indexOf('\\n'),code=nl!==-1?raw.slice(nl+1):raw,safe=code.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');blocks.push('<div class="gray-code"><pre>'+safe+'</pre><div class="gray-foot"><span>Hãy thận trọng khi sử dụng mã.</span><button type="button" class="gray-copy" onclick="navigator.clipboard.writeText(this.parentElement.previousElementSibling.textContent);this.textContent=\\'✅ Đã chép\\'">📋 Sao chép</button></div></div>');s=s.slice(0,st)+'___CB_'+(blocks.length-1)+'___'+s.slice(en+3);st=s.indexOf(bt);}s=s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\\*\\*(.+?)\\*\\*/g,'<b>$1</b>');blocks.forEach((b,i)=>{s=s.replace('___CB_'+i+'___',b);});return s;}
  function addBub(who,txt){const r=document.createElement('div');r.className='bub-row '+(who==='user'?'user-row':'ai-row');const im=document.createElement('img');im.className='ava-pic';im.src=(who==='user')?USER_AVA:AI_AVA;const m=document.createElement('div');m.className='msg '+(who==='user'?'user':'ai');m.textContent=txt;r.appendChild(im);r.appendChild(m);chat.appendChild(r);chat.scrollTop=chat.scrollHeight;return m;}
  function newThread(){history=[];chat.innerHTML='';addBub('ai','✨ Xin chào! Giao diện bong bóng tin nhắn mới đã sẵn sàng!');}
  form.onsubmit=async(e)=>{e.preventDefault();const q=inp.value.trim();if(!q)return;inp.value='';addBub('user',q);history.push({role:'user',parts:[{text:q}]});const w=addBub('ai','⏳ Đang suy nghĩ...');try{const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({history})});const d=await r.json();history.push({role:'model',parts:[{text:d.reply}]});w.innerHTML=fmt(d.reply);chat.scrollTop=chat.scrollHeight;}catch(err){w.textContent='❌ Lỗi kết nối!';}};
  newThread();
  <\/script></body></html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(outHtml);
});

app.listen(process.env.PORT || 5000, () => console.log('MESSAGE BUBBLE STUDIO READY'));
