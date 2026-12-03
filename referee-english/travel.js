
/* Travel pilot: local exercises, separate progress namespace. */
(function(){
"use strict";
const D=window.TRAVEL_DATA;
const sections=[["vocab","Vocabulary"],["patterns","Speaking Patterns"],["builder","Sentence Builder"],["sentences","Free Translation"],["dialogues","Listening"],["quick","Quick Response"],["roles","Role Play"],["challenges","Challenge"]];
const clean=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:]/g,"").replace(/\s+/g," ").trim();
const e=s=>esc(s);
function state(){return S.travel||(S.travel={completed:{},positions:{}});}
function mark(k,i){const t=state();const a=t.completed[k]||(t.completed[k]=[]);if(!a.includes(i))a.push(i);t.positions[k]=i;markActive();save();}
function total(k){return k==="builder"?D.sentences.length:D[k].length;}
function count(k){return (state().completed[k]||[]).length;}
function complete(){return sections.every(([k])=>count(k)>=total(k));}
function speak(t){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){alertMsg("Озвучка недоступна на этом устройстве.");return;}try{audio.pause();speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.rate=.88;speechSynthesis.speak(u);}catch(err){alertMsg("Не удалось запустить озвучку.");}}
window.travelSpeak=speak;
const oldGo=window.go;const oldBack=window.back;
function stop(){try{window.speechSynthesis?.cancel();}catch(e){}}
window.go=function(...a){stop();return oldGo(...a);};window.back=function(...a){stop();return oldBack(...a);};
if(inTG){try{tg.BackButton.onClick(stop);}catch(e){}}
function button(t,fn,cls=""){return '<button class="btn '+cls+'" onclick="'+fn+'">'+e(t)+'</button>';}
const open=k=>go({name:"travelExercise",k,i:Math.max(0,Math.min(total(k)-1,(state().positions[k]??-1)+1))});
window.travelOpen=open;
const home=VIEWS.home;
VIEWS.home=function(){home();const hero=document.querySelector("#app .hero");if(hero){hero.insertAdjacentHTML("beforebegin",'<h2 style="margin-top:12px">Referee English</h2>');hero.insertAdjacentHTML("afterend",'<div class="hero" style="background:linear-gradient(135deg,#326c9b,#204969)"><div class="small muted">Travel English · Speak without fear</div><h2 style="margin:6px 0">Английский для путешествий</h2><div class="small muted">'+(complete()?"1":"0")+'/10 тем · Airport доступен</div><button class="btn" style="color:#326c9b" onclick="go({name:\'travel\'})">Открыть Travel English</button></div>');}};
VIEWS.travel=()=>{$("#app").innerHTML=topbar("Travel English","Speak without fear")+'<div class="hero" style="background:#326c9b"><h2 style="margin:0">Your journey</h2><p>'+ (complete()?1:0) +' / 10 тем пройдено</p></div><div class="card list">'+D.topics.map((t,i)=>'<div class="item"><div class="num">'+(i+1)+'</div><div class="grow"><b>'+e(t)+'</b><div class="small muted">'+(i===0?"Доступен · 8 видов практики":"В разработке")+'</div></div>'+(i===0?'<button class="opt" style="width:auto" onclick="go({name:\'airport\'})">→</button>':'🔒')+'</div>').join("")+'</div>';};
VIEWS.airport=()=>{$("#app").innerHTML=topbar("At the Airport","Travel English")+'<div class="card list">'+sections.map(([k,t])=>'<div class="item"><div class="num">'+(count(k)>=total(k)?"✓":"•")+'</div><div class="grow"><b>'+e(t)+'</b><div class="small muted">'+count(k)+' / '+total(k)+'</div></div><button class="opt" style="width:auto" onclick="travelOpen(\''+k+'\')">→</button></div>').join("")+'</div><div class="small muted">Проверка свободной речи пока по примерам и самооценке. Озвучка зависит от устройства.</div>';};
function next(r){stop();if(r.i+1>=total(r.k)){go({name:"airport"},false);return;}go({name:"travelExercise",k:r.k,i:r.i+1},false);}
function finish(r){mark(r.k,r.i);next(r);}
function actions(r){return '<div class="btns"><button id="travelPrev" class="btn line" '+(r.i===0?"disabled":"")+'>Назад</button><button id="travelNext" class="btn ghost">Далее</button></div>';}
function bindNav(r){$("#travelPrev").onclick=()=>go({name:"travelExercise",k:r.k,i:r.i-1},false);$("#travelNext").onclick=()=>next(r);}
function utter(t){const b=document.createElement("button");b.className="btn ghost";b.textContent="🔊 Прослушать";b.onclick=()=>speak(t);return b;}
function textInput(){return '<textarea id="travelInput" rows="3" placeholder="Your answer in English…" style="width:100%;font:inherit;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text)"></textarea>';}
function reveal(examples,after){const out=$("#travelFeedback");out.innerHTML='<div class="feedback ok"><b>Примеры ответа:</b><br>'+examples.map(e).join("<br>")+'</div><button id="travelAccept" class="btn">Я разобрала ответ</button>';$("#travelAccept").onclick=after;}
VIEWS.travelExercise=r=>{
const k=r.k,i=r.i, title=sections.find(x=>x[0]===k)[1], item=(k==="builder"?D.sentences:D[k])[i];
$("#app").innerHTML=topbar(title,"Airport · "+(i+1)+" / "+total(k))+'<div class="progress"><i style="width:'+((i+1)/total(k)*100)+'%"></i></div><div id="travelCard" class="card"></div>'+actions(r);
bindNav(r);
const box=$("#travelCard");
if(k==="vocab"||k==="patterns"){box.innerHTML='<h2 style="margin-top:0">'+e(item[0])+'</h2><p>'+e(item[1])+'</p><div class="exs">'+e(item[2])+'</div><div id="travelAudio"></div><button id="travelDone" class="btn">Изучено</button>';$("#travelAudio").append(utter(item[2]));$("#travelDone").onclick=()=>finish(r);}
else if(k==="builder"){let pool=shuffle(item[1].replace(/[.!?]$/,"").split(" ")).map((w,j)=>({w,j})), chosen=[];box.innerHTML='<h3>'+e(item[0])+'</h3><div id="travelChosen" class="card"></div><div id="travelPool"></div><button id="travelCheck" class="btn">Проверить</button><div id="travelFeedback"></div>';function draw(){const area=$("#travelChosen"),p=$("#travelPool");area.innerHTML="";p.innerHTML="";for(const j of chosen){let b=document.createElement("button");b.className="pill";b.style.margin="4px";b.textContent=pool[j].w;b.onclick=()=>{chosen=chosen.filter(x=>x!==j);draw();};area.append(b);}for(const x of pool){let b=document.createElement("button");b.className="opt";b.style.cssText="display:inline-block;width:auto;margin:4px;padding:8px";b.textContent=x.w;b.disabled=chosen.includes(x.j);b.onclick=()=>{chosen.push(x.j);draw();};p.append(b);}$("#travelCheck").disabled=chosen.length!==pool.length;$("#travelFeedback").textContent="";}draw();$("#travelCheck").onclick=()=>{if(clean(chosen.map(j=>pool[j].w).join(" "))===clean(item[1])){finish(r);}else{$("#travelFeedback").innerHTML='<div class="feedback bad">Попробуй ещё раз. Образец: '+e(item[1])+'</div>';}};}
else if(k==="sentences"){box.innerHTML='<h3>'+e(item[0])+'</h3>'+textInput()+'<button id="travelCheck" class="btn">Сравнить с образцами</button><div id="travelFeedback"></div>';$("#travelCheck").onclick=()=>{let value=$("#travelInput").value.trim();if(!value)return;let matched=item.slice(1).some(x=>clean(x)===clean(value));reveal(item.slice(1),()=>finish(r));$("#travelFeedback").insertAdjacentHTML("afterbegin",'<p class="small">'+(matched?"Совпадает с одним из образцов.":"Не совпадает с образцами, но может быть правильным. Сравни смысл и грамматику.")+'</p>');};}
else if(k==="dialogues"){box.innerHTML='<h3>'+e(item.title)+'</h3><div id="travelAudio"></div><details><summary>Показать текст диалога</summary>'+item.lines.map(x=>'<p>'+e(x)+'</p>').join("")+'</details><h3 style="margin-top:16px">'+e(item.q)+'</h3>'+item.opts.map((x,j)=>'<button class="opt" data-choice="'+j+'">'+e(x)+'</button>').join("")+'<div id="travelFeedback"></div>';$("#travelAudio").append(utter(item.lines.join(" ")));box.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{if(Number(b.dataset.choice)===item.a)finish(r);else $("#travelFeedback").innerHTML='<div class="feedback bad">Прослушай ещё раз.</div>';});}
else if(k==="quick"){box.innerHTML='<h3>Ответь вслух без подготовки</h3><p class="muted small">Цель — начать говорить в течение 5 секунд. Таймер не оценивает речь.</p><div id="travelAudio"></div><details><summary>Показать вопрос</summary><p>'+e(item[0])+'</p></details><div id="travelTimer" class="word">5</div><button id="travelCheck" class="btn">Я ответила</button><div id="travelFeedback"></div>';let b=utter(item[0]);$("#travelAudio").append(b);let timer; b.onclick=()=>{speak(item[0]);clearInterval(timer);let n=5;$("#travelTimer").textContent=n;timer=setInterval(()=>{let el=$("#travelTimer");if(!el||route!==r){clearInterval(timer);return;}el.textContent=String(--n);if(n<=0)clearInterval(timer);},1000);};$("#travelCheck").onclick=()=>{clearInterval(timer);reveal([item[1]],()=>finish(r));};}
else if(k==="roles"){let j=0;function draw(){box.innerHTML='<h3>'+e(item[0])+'</h3><p class="small muted">Собеседник · '+(j+1)+' / '+item[1].length+'</p><p>'+e(item[1][j])+'</p><div id="travelAudio"></div>'+textInput()+'<button id="travelCheck" class="btn">Я ответила (устно или письменно)</button><div id="travelFeedback"></div>';$("#travelAudio").append(utter(item[1][j]));$("#travelCheck").onclick=()=>reveal([item[2][j]],()=>{if(++j>=item[1].length)finish(r);else draw();});}draw();}
else if(k==="challenges"){box.innerHTML='<h3>'+e(item[0])+'</h3><p>'+e(item[1])+'</p>'+textInput()+'<button id="travelCheck" class="btn">Сравнить после ответа</button><div id="travelFeedback"></div>';$("#travelCheck").onclick=()=>reveal(item[2],()=>finish(r));}
};
})();
