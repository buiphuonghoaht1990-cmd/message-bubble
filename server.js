const express = require('express');
const https = require('https');
const path = require('path');
const app = express();
app.use(express.json({ limit: '15mb' }));

const rooms = new Map();

function getRoom(code) {
  const id = String(code || 'CHUNG').trim().toUpperCase().slice(0, 20) || 'CHUNG';
  if (!rooms.has(id)) {
    rooms.set(id, [
      { id: 1, sender: 'Nova AI', avatar: 'nova', isAi: true, text: '🎄✨ Chào mừng bạn đến với Message Bubble! Gõ @Nova + câu hỏi để gọi mình bất cứ lúc nào, hoặc rủ bạn bè nhập cùng Mã Phòng để chat nhé!', time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }
    ]);
  }
  return rooms.get(id);
}

function askNova(promptText) {
  return new Promise((resolve) => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) return resolve('🎅 Bạn hãy thêm biến GEMINI_API_KEY trên Render để mình trả lời thông minh nhé!');
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: 'Bạn là Nova AI trong ứng dụng nhắn tin Message Bubble chủ đề Game, Anime và Giáng Sinh. Trả lời ngắn gọn, vui vẻ, thân thiện bằng tiếng Việt kèm icon sinh động.' }] },
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
    });
    const req = https.request({
      hostname: ['generativelanguage', 'googleapis', 'com'].join('.'),
      path: '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(apiKey),
      method: 'POST',
      timeout: 15000,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
    }, (res) => {
      let raw = ''; res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const d = JSON.parse(raw);
          resolve(d?.candidates?.[0]?.content?.parts?.[0]?.text || '✨ Mình đang nghe đây!');
        } catch (e) { resolve('🎄 Hệ thống đang bận một chút, thử lại nhé!'); }
      });
    });
    req.on('error', () => resolve('❄️ Lỗi kết nối tới Nova AI!'));
    req.write(payload); req.end();
  });
}

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.post('/api/messages', (req, res) => {
  res.json({ ok: true, messages: getRoom(req.body?.room) });
});

app.post('/api/send', async (req, res) => {
  const roomCode = req.body?.room;
  const list = getRoom(roomCode);
  const sender = String(req.body?.sender || 'Bạn').trim().slice(0, 24) || 'Bạn';
  const avatar = String(req.body?.avatar || 'anime');
  const text = String(req.body?.text || '').trim().slice(0, 1000);
  const img = req.body?.img ? String(req.body.img) : '';
  if (!text && !img) return res.json({ ok: false });

  const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  list.push({ id: Date.now(), sender, avatar, isAi: false, text, img, time: nowStr });
  if (list.length > 80) list.shift();

  if (/@nova/i.test(text) || String(roomCode).toUpperCase() === 'NOVA') {
    const cleanQ = text.replace(/@nova/gi, '').trim() || 'Xin chào!';
    const aiReply = await askNova(cleanQ);
    list.push({ id: Date.now() + 1, sender: 'Nova AI', avatar: 'nova', isAi: true, text: aiReply, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) });
  }
  res.json({ ok: true, messages: list });
});

app.listen(process.env.PORT || 5000, () => console.log('MESSAGE BUBBLE SERVER READY'));
