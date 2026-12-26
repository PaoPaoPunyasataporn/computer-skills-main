/* Direct study-chatbot practice for the "Studying with AI" lesson (no assistant-building).
   Strings here are the Thai source text; English comes from _lib/i18n/<lesson>.json. */
var SB = {"noteTitle": "การสังเคราะห์ด้วยแสง", "noteBody": "พืชสีเขียวใช้แสงอาทิตย์ น้ำ และแก๊สคาร์บอนไดออกไซด์ สร้างน้ำตาลกลูโคสเป็นอาหาร แล้วปล่อยแก๊สออกซิเจนออกมา เกิดขึ้นที่คลอโรพลาสต์ ซึ่งมีคลอโรฟิลล์สีเขียวช่วยดูดแสง", "sum1": "• พืชสีเขียวสร้างอาหารเองโดยใช้แสงอาทิตย์", "sum2": "• วัตถุดิบคือ น้ำ และแก๊สคาร์บอนไดออกไซด์", "sum3": "• ได้น้ำตาลกลูโคสและออกซิเจน เกิดที่คลอโรพลาสต์", "fc1q": "พืชสร้างอาหารด้วยอะไรบ้าง?", "fc1a": "แสงอาทิตย์ น้ำ และคาร์บอนไดออกไซด์", "fc2q": "พืชปล่อยแก๊สอะไรออกมา?", "fc2a": "แก๊สออกซิเจน", "fc3q": "คลอโรฟิลล์ทำหน้าที่อะไร?", "fc3a": "ช่วยดูดแสงในคลอโรพลาสต์", "flipHint": "แตะการ์ดเพื่อพลิกดูคำตอบ", "q1": "1) พืชใช้แก๊สอะไรเป็นวัตถุดิบในการสร้างอาหาร?", "q1o": "ก) ออกซิเจน   ข) คาร์บอนไดออกไซด์   ค) ไนโตรเจน", "q1a": "เฉลย: ข) คาร์บอนไดออกไซด์", "q2": "2) การสังเคราะห์ด้วยแสงเกิดขึ้นที่ส่วนใดของเซลล์พืช?", "q2o": "ก) คลอโรพลาสต์   ข) ราก   ค) เปลือกผล", "q2a": "เฉลย: ก) คลอโรพลาสต์", "conLong": "คลอโรฟิลล์คือสารสีเขียวในใบไม้ เหมือนแผงโซลาร์เซลล์เล็ก ๆ ที่คอยดูดแสงแดด แล้วส่งพลังงานให้พืชเอาไปทำอาหาร", "conShort": "คลอโรฟิลล์ = สารสีเขียวในใบไม้ ทำหน้าที่ดูดแสงแดดให้พืชทำอาหาร", "refNote": "📎 อ้างอิงจากโน้ตที่แนบ", "extraNote": "➕ ข้อมูลเพิ่มเติมที่ไม่อยู่ในโน้ต (AI เดาเพิ่มเอง): พืชบางชนิดสังเคราะห์แสงได้แม้ในที่แสงน้อยมาก", "btnNext": "ไปสะท้อนคิด →", "rIntro": "ใช้ได้เมื่อโรงเรียนหรือผู้ปกครองอนุญาต และอายุถึงเกณฑ์ของเครื่องมือ — ไม่ใส่ข้อมูลส่วนตัวหรือรหัสผ่าน", "rOpen": "เปิด Gemini", "rStepsH": "ทำตามนี้ทีละขั้น", "rs1": "เปิด gemini.google.com แล้วเข้าสู่ระบบด้วยบัญชีที่ใช้ได้", "rPromptsH": "📋 คำสั่งสำเร็จรูปให้คัดลอก", "rCopy": "📋 คัดลอก", "rCopied": "✅ คัดลอกแล้ว", "rUseH": "💡 ใช้ AI เรียนได้อีกหลายแบบ", "ru1": "ให้ AI ถามเราแบบเกมถามตอบ แล้วให้คะแนนทีละข้อ", "ru2": "ให้ AI วางแผนอ่านหนังสือก่อนสอบ แบ่งเป็นวัน ๆ", "ru3": "ให้ AI อธิบายข้อที่เราทำผิด ว่าคิดพลาดตรงไหน", "ru4": "ให้ AI เป็นนักเรียน เราเป็นครู สอน AI เพื่อเช็กว่าเราเข้าใจจริง", "ru5": "เทียบคำตอบของ AI กับหนังสือหรือโน้ตทุกครั้ง เพราะ AI ตอบผิดได้", "rSafe": "อย่าลืม: AI คือผู้ช่วยฝึกคิด ไม่ใช่ตัวแทนทำการบ้าน — ลองคิดเองก่อนเสมอ", "rl2p": "สรุปเนื้อหาที่แนบเป็น 5 ข้อสั้น ๆ เน้นคำสำคัญ ใช้เฉพาะสิ่งที่อยู่ในเนื้อหา", "rl3p": "ทำการ์ดคำศัพท์ 10 ใบจากเนื้อหาที่แนบ ด้านหน้าเป็นคำศัพท์ ด้านหลังเป็นความหมายสั้น ๆ จัดเป็นตาราง 2 คอลัมน์", "rl4p": "ออกข้อสอบปรนัย 5 ข้อ ข้อละ 4 ตัวเลือก จากเนื้อหาที่แนบ ห้ามบอกเฉลยในข้อ ให้ใส่เฉลยพร้อมเหตุผลแยกไว้ท้ายสุด", "rl5p": "อธิบายเรื่อง [หัวข้อที่ไม่เข้าใจ] ให้เด็กอายุ 10 ขวบเข้าใจ ใช้ตัวอย่างใกล้ตัว 1 อย่าง แล้วถามฉัน 1 ข้อว่าเข้าใจไหม", "rl6p": "นี่คือคำตอบของฉัน: [วางคำตอบ] ช่วยบอกว่าถูกตรงไหน ผิดตรงไหน โดยอ้างอิงจากเอกสารที่แนบ แต่ยังไม่ต้องเฉลยทั้งหมด ให้คำใบ้ก่อน", "tag": "ขั้นที่ 3 · ฝึกสั่งแชตบอตจริง ๆ", "intro": "นี่คือแชตบอตช่วยเรียน มีโน้ตแนบอยู่แล้ว — พิมพ์คำสั่งของเราเอง แล้วดูว่าคำสั่งแบบไหนได้คำตอบดีกว่า", "noteLbl": "📎 โน้ตที่แนบไว้", "mission": "ภารกิจ", "g1": "ขอให้ AI ทำการ์ดคำศัพท์จากโน้ตที่แนบ", "g2": "ขอให้ AI ออกข้อสอบฝึกจากโน้ตที่แนบ", "g3": "ขอให้ AI สรุปโน้ตที่แนบให้สั้นลง", "g4": "ขอให้ AI อธิบายคำว่า คลอโรฟิลล์ ให้เข้าใจง่าย", "who": "💬 แชตบอตช่วยเรียน", "online": "ออนไลน์ · พร้อมช่วย", "ph": "พิมพ์คำสั่งถึงแชตบอตที่นี่…", "send": "ส่ง", "helpLbl": "💡 ตัวช่วยเขียนคำสั่ง (แตะเพื่อเติมในช่อง)", "h1": "จำนวน 3 ข้อ", "h2": "จากโน้ตที่แนบ", "h3": "ใช้ภาษาง่าย ๆ สำหรับเด็ก ป.4", "empty": "พิมพ์คำสั่งก่อนนะ", "clarify": "ยังไม่แน่ใจว่าอยากให้ช่วยอะไร ลองบอกให้ชัดว่าต้องการ สรุป การ์ดคำศัพท์ ข้อสอบฝึก หรือคำอธิบาย", "vague": "นี่คือคำตอบแบบกว้าง ๆ: พืชสร้างอาหารจากแสงแดด คำสั่งยังไม่ละเอียด จึงตอบได้เท่านี้", "wrongTask": "คำสั่งนี้ไม่ตรงกับภารกิจ ลองอ่านเป้าหมายด้านบนอีกครั้งแล้วเขียนใหม่", "coachH": "📋 เช็กคำสั่งของเรา", "cue1": "บอกจำนวนที่ต้องการ (เช่น 3 ข้อ)", "cue2": "บอกให้ใช้โน้ตที่แนบ", "cue3": "บอกระดับหรือรูปแบบ (เช่น ภาษาง่าย ๆ สำหรับเด็ก ป.4)", "coachGood": "เยี่ยม! คำสั่งชัดเจนครบ ได้คำตอบที่ตรงกับโน้ต", "coachMore": "ลองเพิ่มข้อที่ยังไม่มีเครื่องหมายถูก แล้วกดส่งใหม่ จะเห็นว่าคำตอบดีขึ้น", "exLbl": "ตัวอย่างคำสั่งที่ดี:", "ex1": "ทำการ์ดคำศัพท์ 3 ใบจากโน้ตที่แนบ ใช้ภาษาง่าย ๆ สำหรับเด็ก ป.4", "ex2": "ออกข้อสอบฝึก 2 ข้อจากโน้ตที่แนบ ใช้ภาษาง่าย ๆ สำหรับเด็ก ป.4 แล้วเฉลยแยกไว้ท้ายสุด", "ex3": "สรุปโน้ตที่แนบเป็น 3 ข้อสั้น ๆ ใช้ภาษาง่าย ๆ สำหรับเด็ก ป.4", "ex4": "อธิบายคำว่า คลอโรฟิลล์ จากโน้ตที่แนบ ให้เด็ก ป.4 เข้าใจง่าย ๆ ใน 2 ประโยค", "nextM": "ภารกิจถัดไป →", "compare": "💡 สังเกตไหม? คำสั่งที่บอกจำนวน แหล่งข้อมูล และระดับภาษา ได้คำตอบที่ตรงกว่าคำสั่งสั้น ๆ มาก — AI ไม่ได้รู้ใจเรา มันทำตามที่เราเขียน", "rTitle": "ลองใช้แชตบอตจริง ๆ ได้เลย", "rs2": "วางโน้ตหรือบทเรียนของเราลงในช่องแชต โดยไม่ใส่ข้อมูลส่วนตัว", "rs3": "วางคำสั่งสำเร็จรูปด้านล่างทีละข้อ แล้วแก้ให้เข้ากับวิชาของเรา", "rs4": "อ่านคำตอบแล้วเทียบกับโน้ตหรือหนังสือทุกครั้ง เพราะ AI ตอบผิดได้", "pl2": "สรุปบทเรียน", "pl3": "ทำการ์ดคำศัพท์", "pl4": "ออกข้อสอบฝึก", "pl5": "อธิบายแนวคิดที่ไม่เข้าใจ", "pl6": "ให้ AI ตรวจคำตอบของเรา", "score": "ฝึกสั่งแชตบอตครบ 4 แบบ: สรุป การ์ดคำศัพท์ ข้อสอบฝึก และอธิบายแนวคิด"};
var SB_CSS = '.cs-wrap{text-align:left}.cs-card{background:var(--panel,#fff);border:2px solid var(--border,#d9d2c0);border-radius:16px;padding:16px;margin:10px 0}'
+'.cs-h{font-size:19px;font-weight:700;margin:4px 0 4px}.cs-sub{font-size:14px;color:var(--text2,#555);margin-bottom:12px;line-height:1.6}'
+'.cs-lbl{font-weight:700;font-size:14px;margin:14px 0 6px}.cs-in{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 12px;border:2px solid var(--border,#bbb);border-radius:12px;background:#fff;color:inherit}'
+'.cs-chips{display:flex;flex-wrap:wrap;gap:8px}.cs-chip{font:inherit;font-size:14px;padding:8px 14px;border:2px solid var(--border,#bbb);border-radius:999px;background:#fff;cursor:pointer;color:inherit}'
+'.cs-chip.on{background:#FFC12E;border-color:#252525;font-weight:700}.cs-rule{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;font-size:14.5px;line-height:1.5;cursor:pointer}.cs-rule input{margin-top:5px;flex:none;transform:scale(1.2)}'
+'.cs-note{background:#FFF6D8;border:2px dashed #E0A800;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.6}.cs-note b{display:block}'
+'.cs-err{color:#B3261E;font-size:13.5px;margin-top:8px;min-height:18px;font-weight:600}'
+'.cs-chat{border:2px solid #252525;border-radius:18px;overflow:hidden;background:#f4f1e8}.cs-top{display:flex;gap:10px;align-items:center;background:#252525;color:#fff;padding:10px 14px}'
+'.cs-av{font-size:26px}.cs-top b{display:block;font-size:16px}.cs-top small{opacity:.8;font-size:12px}.cs-rules{background:#fff;border-bottom:1px solid #ddd;padding:8px 14px;font-size:12.5px;line-height:1.7;color:#555}'
+'.cs-rules span.cs-rt{display:inline-block;background:#E8F3D0;border-radius:999px;padding:1px 10px;margin:2px 4px 2px 0;color:#2c4a12}'
+'.cs-msgs{padding:14px;min-height:200px;max-height:420px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}'
+'.cs-b{max-width:88%;padding:10px 14px;border-radius:16px;line-height:1.65;font-size:14.5px}.cs-b div{margin:3px 0}.cs-me{align-self:flex-end;background:#38B5ED;color:#fff;border-bottom-right-radius:4px}'
+'.cs-bot{align-self:flex-start;background:#fff;border:1.5px solid #d9d2c0;border-bottom-left-radius:4px}.cs-who{font-size:12px;font-weight:700;color:#777;margin-bottom:2px}'
+'.cs-fcs{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.cs-fc{font:inherit;width:150px;min-height:74px;border:2px solid #252525;border-radius:12px;background:#FFC12E;padding:8px;cursor:pointer;font-size:13.5px;line-height:1.4;color:#252525}.cs-fc.flip{background:#A5C94B}'
+'.cs-dots span{display:inline-block;width:7px;height:7px;border-radius:50%;background:#999;margin-right:4px;animation:csb 1s infinite}.cs-dots span:nth-child(2){animation-delay:.15s}.cs-dots span:nth-child(3){animation-delay:.3s}@keyframes csb{50%{transform:translateY(-4px)}}'
+'.cs-prom{display:flex;flex-wrap:wrap;gap:8px;padding:12px 14px;background:#fff;border-top:1px solid #ddd}.cs-pb{font:inherit;font-size:14px;padding:9px 14px;border:2px solid #252525;border-radius:12px;background:#fff;cursor:pointer;color:#252525}.cs-pb:disabled{opacity:.55;cursor:default;background:#E8F3D0}'
+'.cs-go{margin-top:12px}.cs-mini{font:inherit;font-size:13px;padding:5px 12px;border:2px solid #252525;border-radius:10px;background:#fff;cursor:pointer;margin-top:6px;color:#252525}'
+'.cs-prompt{white-space:pre-wrap;word-break:break-word;background:#fff;border:1.5px solid var(--border,#d9d2c0);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.6;margin:4px 0}.cs-ol{margin:0 0 0 20px;padding:0;line-height:1.7;font-size:14.5px}'
+'.cs-link{display:inline-block;text-decoration:none;font-weight:700;background:#38B5ED;color:#fff;border:2px solid #252525;border-radius:12px;padding:9px 16px;margin:8px 0}';
(function(){
var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function line(t){ return '<div>'+esc(t)+'</div>'; }
var EXTRA = '.sb-mis{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#FFF6D8;border:2px solid #252525;border-radius:14px;padding:10px 14px;margin:12px 0;font-size:15px;line-height:1.5}'
 +'.sb-n{background:#252525;color:#fff;border-radius:999px;padding:1px 10px;font-size:13px}.sb-goal{font-weight:700}'
 +'.sb-help{padding:8px 14px 10px;background:#fff;border-top:1px solid #ddd;font-size:13px;color:#555}.sb-help .cs-chips{margin-top:6px}'
 +'.sb-in{display:flex;gap:8px;padding:12px 14px;background:#fff;border-top:1px solid #ddd;align-items:flex-end}'
 +'.sb-in textarea{flex:1;font:inherit;font-size:15px;padding:9px 12px;border:2px solid #252525;border-radius:12px;resize:vertical;min-height:46px;max-height:140px;box-sizing:border-box}'
 +'.sb-in textarea:focus-visible{outline:3px solid #38B5ED;outline-offset:1px}'
 +'.sb-coach{background:#fff;border:2px solid #252525;border-radius:14px;padding:12px 14px;margin-top:12px}'
 +'.sb-cue{display:flex;gap:8px;align-items:flex-start;padding:3px 0;font-size:14.5px;line-height:1.5}.sb-cue .ok{color:#2c7a1c;font-weight:700}.sb-cue .no{color:#999}'
 +'.sb-ex{background:#E8F3D0;border-radius:10px;padding:8px 12px;margin-top:8px;font-size:14px;line-height:1.6}'
 +'.cs-me code{font:inherit;background:none;color:inherit;white-space:pre-wrap;word-break:break-word}';
function inject(){ if ($('sbStyle')) return; var s=document.createElement('style'); s.id='sbStyle'; s.textContent=SB_CSS+EXTRA; document.head.appendChild(s); }

var MIS = [{t:'flash',g:'g1',ex:'ex1'},{t:'quiz',g:'g2',ex:'ex2'},{t:'sum',g:'g3',ex:'ex3'},{t:'exp',g:'g4',ex:'ex4'}];
var ORDER = ['flash','quiz','sum','exp'];
// What the student is asking for. Works for Thai or English, whichever language they type.
var RX = {
  flash: /การ์ด|flash|คำศัพท์|vocab/i,
  quiz:  /ข้อสอบ|โจทย์|quiz|question|ปรนัย|test me/i,
  sum:   /สรุป|summar/i,
  exp:   /อธิบาย|explain|คืออะไร|what is|ความหมาย|meaning/i
};
// The three things that make a request clear: how many, which source, what level/format.
var CUE = [
  /\d|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ|\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i,
  /โน้ต|ที่แนบ|เนื้อหา|บทเรียน|\bnotes?\b|attach|lesson|material|above/i,
  /ง่าย|เด็ก|ป\.\s?\d|ชั้น|ตาราง|สั้น|ประโยค|เฉลย|ตัวเลือก|simple|easy|kid|child|grade|short|table|sentence|answers?|choice|level/i
];
var m = 0, best = [0,0,0,0];

function detect(text){ for (var i=0;i<ORDER.length;i++) if (RX[ORDER[i]].test(text)) return ORDER[i]; return null; }
function num(text, max, def){ var d = text.match(/\d+/); if (!d) return def; var n = parseInt(d[0],10); return (n>=1 && n<=max) ? n : def; }

function reply(task, c, text, grounded){
  if (!c) return line(SB.vague);          // a short, unspecific request gets a broad, unhelpful answer
  var h = '', i, n;
  if (task === 'sum'){ n = num(text,3,3); for (i=1;i<=n;i++) h += line(SB['sum'+i]); }
  else if (task === 'flash'){
    n = num(text,3,3); h += '<div class="cs-fcs">';
    for (i=1;i<=n;i++) h += '<button type="button" class="cs-fc" data-q="'+esc(SB['fc'+i+'q'])+'" data-a="'+esc(SB['fc'+i+'a'])+'">'+esc(SB['fc'+i+'q'])+'</button>';
    h += '</div>' + line(SB.flipHint);
  }
  else if (task === 'quiz'){
    n = num(text,2,2);
    for (i=1;i<=n;i++) h += line(SB['q'+i]) + line(SB['q'+i+'o']);
    for (i=1;i<=n;i++) h += line(SB['q'+i+'a']);
  }
  else { h += line(CUE[2].test(text) ? SB.conShort : SB.conLong); }
  h += line(grounded ? SB.refNote : SB.extraNote);   // using the note = grounded; not using it = the AI may add its own facts
  return h;
}

function start(){ inject(); m = 0; best = [0,0,0,0]; window.csWrong = null; render(); }

function render(){
  var P = $('csHost'), M = MIS[m];
  P.innerHTML = '<div class="cs-wrap"><span class="stepstage">'+esc(SB.tag)+'</span><div class="cs-sub">'+esc(SB.intro)+'</div>'
   +'<div class="cs-note"><b>'+esc(SB.noteLbl)+'</b><b>'+esc(SB.noteTitle)+'</b><span>'+esc(SB.noteBody)+'</span></div>'
   +'<div class="sb-mis"><b>'+esc(SB.mission)+'</b><span class="sb-n">'+(m+1)+'/'+MIS.length+'</span><span class="sb-goal">'+esc(SB[M.g])+'</span></div>'
   +'<div class="cs-chat"><div class="cs-top"><span class="cs-av">🤖</span><div><b>'+esc(SB.who)+'</b><small>'+esc(SB.online)+'</small></div></div>'
   +'<div class="cs-msgs" id="csMsgs"></div>'
   +'<div class="sb-help"><span>'+esc(SB.helpLbl)+'</span><div class="cs-chips" id="sbChips">'
   +['h1','h2','h3'].map(function(k){ return '<button type="button" class="cs-chip">'+esc(SB[k])+'</button>'; }).join('')+'</div></div>'
   +'<div class="sb-in"><textarea id="sbIn" rows="2" placeholder="'+esc(SB.ph)+'"></textarea><button type="button" class="btn" id="sbSend">'+esc(SB.send)+'</button></div></div>'
   +'<div class="cs-err" id="csErr"></div><div id="csAfter"></div></div>';
  var ta = $('sbIn');
  [].forEach.call(P.querySelectorAll('#sbChips .cs-chip'), function(b){
    b.onclick = function(){ var t = b.textContent.replace(/\s+/g,' ').trim(); ta.value = (ta.value ? ta.value.replace(/\s+$/,'') + ' ' : '') + t; ta.focus(); };
  });
  $('sbSend').onclick = send;
  ta.onkeydown = function(e){ if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); send(); } };
}

function coach(task, cues, c, match){
  var M = MIS[m], h = '<div class="sb-coach">';
  if (task && !match) h += '<div class="cs-err" style="min-height:0;margin:0 0 8px">'+esc(SB.wrongTask)+'</div>';
  h += '<b>'+esc(SB.coachH)+'</b>';
  ['cue1','cue2','cue3'].forEach(function(k,i){
    h += '<div class="sb-cue"><span class="'+(cues[i]?'ok':'no')+'">'+(cues[i]?'✅':'⬜')+'</span><span>'+esc(SB[k])+'</span></div>';
  });
  h += '<div style="margin-top:6px">'+esc(c === 3 && match ? SB.coachGood : SB.coachMore)+'</div>';
  if (c < 3 || !match) h += '<div class="sb-ex"><b>'+esc(SB.exLbl)+'</b> <span>'+esc(SB[M.ex])+'</span></div>';
  return h + '</div>';
}

function send(){
  var ta = $('sbIn'), err = $('csErr'), text = ta.value.trim();
  if (!text){ err.textContent = SB.empty; return; }
  err.textContent = '';
  var M = MIS[m], MS = $('csMsgs');
  ta.value = '';
  MS.insertAdjacentHTML('beforeend', '<div class="cs-b cs-me"><code></code></div>');
  MS.lastChild.firstChild.textContent = text;          // <code> is skipped by the translator, so a typed request is never rewritten
  var tid = 'sbT' + Date.now();
  MS.insertAdjacentHTML('beforeend', '<div class="cs-b cs-bot" id="'+tid+'"><span class="cs-dots"><span></span><span></span><span></span></span></div>');
  MS.scrollTop = MS.scrollHeight;
  var task = detect(text), cues = CUE.map(function(r){ return r.test(text); });
  var c = cues.filter(Boolean).length, match = task === M.t;
  $('sbSend').disabled = true;
  setTimeout(function(){
    var el = $(tid); if (!el) return;
    el.innerHTML = '<div class="cs-who"></div>' + (task ? reply(task, c, text, cues[1]) : line(SB.clarify));
    el.querySelector('.cs-who').textContent = SB.who;
    [].forEach.call(el.querySelectorAll('.cs-fc'), function(b){ b.onclick = function(){ var f = b.classList.toggle('flip'); b.textContent = f ? b.dataset.a : b.dataset.q; }; });
    MS.scrollTop = MS.scrollHeight;
    $('sbSend').disabled = false;
    var pts = match ? c : 0;
    if (pts > best[m]) best[m] = pts;                   // the best attempt on a mission counts, so rewriting is rewarded
    var last = m === MIS.length - 1, after = $('csAfter');
    after.innerHTML = coach(task, cues, c, match)
      + (last ? '<div class="cs-note" style="margin-top:12px">'+esc(SB.compare)+'</div>' : '')
      + '<div class="cs-go"><button type="button" class="btn" id="sbNext">'+esc(last ? SB.btnNext : SB.nextM)+'</button></div>';
    $('sbNext').onclick = function(){
      if (last){ var total = best.reduce(function(a,b){ return a+b; }, 0); window.csWrong = 12 - total; goStep(3); }
      else { m++; render(); window.scrollTo({top:0,behavior:'smooth'}); }
    };
    after.scrollIntoView({behavior:'smooth',block:'nearest'});
  }, 900);
}
window.csStart = start;

// ---- Step 4: try a real chatbot (no assistant-building) ----
function reflect(){
  var H = $('tryReal'); if (!H) return; inject();
  var P = [['pl2','rl2p'],['pl3','rl3p'],['pl4','rl4p'],['pl5','rl5p'],['pl6','rl6p']];
  var h = '<div class="cs-card cs-wrap"><div class="cs-h">'+esc(SB.rTitle)+'</div><div class="cs-sub">'+esc(SB.rIntro)+'</div>'
   +'<a class="cs-link" href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">'+esc(SB.rOpen)+' ↗</a>'
   +'<div class="cs-lbl">'+esc(SB.rStepsH)+'</div><ol class="cs-ol">'+['rs1','rs2','rs3','rs4'].map(function(k){ return '<li>'+esc(SB[k])+'</li>'; }).join('')+'</ol>'
   +'<div class="cs-lbl">'+esc(SB.rPromptsH)+'</div>'
   +P.map(function(p,i){ return '<div class="cs-lbl" style="margin-bottom:2px">'+esc(SB[p[0]])+'</div><div class="cs-prompt" id="csp'+i+'">'+esc(SB[p[1]])+'</div><button type="button" class="cs-mini" data-c="'+i+'">'+esc(SB.rCopy)+'</button>'; }).join('')
   +'<div class="cs-lbl">'+esc(SB.rUseH)+'</div><ul class="cs-ol">'+[1,2,3,4,5].map(function(n){ return '<li>'+esc(SB['ru'+n])+'</li>'; }).join('')+'</ul>'
   +'<div class="cs-note" style="margin-top:14px">'+esc(SB.rSafe)+'</div></div>';
  H.innerHTML = h;
  [].forEach.call(H.querySelectorAll('[data-c]'), function(b){ b.onclick = function(){
    var t = $('csp'+b.dataset.c).textContent, old = b.textContent;
    try { navigator.clipboard.writeText(t).then(function(){ b.textContent = SB.rCopied; setTimeout(function(){ b.textContent = old; }, 1500); }, function(){}); } catch(e){}
  }; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reflect); else reflect();
})();
