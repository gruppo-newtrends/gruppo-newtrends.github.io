
(function(){
var C=window.NT||{};var L=C.i18n||{};
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function store(k,v){try{if(v===undefined){return JSON.parse(localStorage.getItem(k)||"null")}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
// 04.12.2026 provenienza della visita (punto 2.17, ok Emanuela): src / utm_* dell'indirizzo, oppure il sito da cui si arriva (solo il nome, es. instagram.com).
// Solo il primo ingresso della visita, solo in questa scheda (sessionStorage): niente cookie, niente dati della persona, nessun invio.
// Arriva al CRM soltanto dentro il messaggio di un modulo che la persona invia («Provenienza: ...»).
var NTSRC=(function(){var K="nt_src",o=null;try{o=JSON.parse(sessionStorage.getItem(K)||"null")}catch(e){}if(o&&o.s)return o;o=null;
 try{var q=new URLSearchParams(location.search),u=[],v1="";["src","utm_source","utm_medium","utm_campaign","utm_content"].forEach(function(k){var v=q.get(k);if(v){v=String(v).replace(/[^\w .:\/-]/g,"").slice(0,60);if(v){u.push(k+"="+v);if(!v1)v1=v}}});
  if(!u.length&&document.referrer){var h="";try{h=new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./,"")}catch(e){}if(h&&h!==location.hostname){u.push("da "+h.slice(0,60));v1=h}}
  if(u.length){o={s:u.join("; "),v:v1.toLowerCase().replace(/[^a-z0-9-]+/g,"-").slice(0,40),p:location.pathname.replace(/^.*\/newtrends\//,"/").slice(0,80)};sessionStorage.setItem(K,JSON.stringify(o))}}catch(e){}
 return o})();
// header
var hdr=$(".hdr");function onS(){if(hdr&&document.body.classList.contains("home")){hdr.classList.toggle("solid",window.scrollY>40)}}
window.addEventListener("scroll",onS,{passive:true});onS();
// drawer
/* 02.12.2026 sera: apertura e chiusura del menu in telefono.py (pannello da destra) */
$$(".langs a").forEach(function(a){a.addEventListener("click",function(){try{localStorage.setItem("nt_lang",a.getAttribute("hreflang"))}catch(e){}})});
// image fallback
$$("img[data-fallback]").forEach(function(im){function fb(){if(im.dataset.done)return;im.dataset.done=1;im.src=im.dataset.fallback;var t=im.parentNode.querySelector(".zph");if(t)t.hidden=false}
 im.addEventListener("error",fb);if(im.complete&&im.naturalWidth===0)fb()});
$$("img[data-hide-on-error]").forEach(function(im){function h(){im.hidden=true;var f=im.parentNode.querySelector(".fallback");if(f)f.hidden=false}im.addEventListener("error",h);if(im.complete&&im.naturalWidth===0)h()});
// tabs generic
$$("[data-tabs]").forEach(function(g){var bs=$$("button[role=tab]",g);bs.forEach(function(b){b.addEventListener("click",function(){bs.forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false")});
 var grp=g.getAttribute("data-tabs");$$("[data-panel-of='"+grp+"']").forEach(function(p){p.hidden=(" "+p.getAttribute("data-panel")+" ").indexOf(" "+b.getAttribute("data-key")+" ")<0});
 if(grp==="search"&&b.getAttribute("data-key")!=="sell"){var f=$("#hero-search");if(f){f.elements.c.value=b.getAttribute("data-key");var ps=f.elements.p;$$("option",ps).forEach(function(o){o.hidden=o.dataset.c&&o.dataset.c!==b.getAttribute("data-key")});ps.value=""}}
})})});
// hero search -> listings
var hs=$("#hero-search");if(hs){hs.addEventListener("submit",function(e){e.preventDefault();var q={};["c","z","t","r","p"].forEach(function(k){if(hs.elements[k]&&hs.elements[k].value)q[k]=hs.elements[k].value});
 try{sessionStorage.setItem("nt_q",JSON.stringify(q))}catch(x){}
 var s=Object.keys(q).map(function(k){return k+"="+encodeURIComponent(q[k])}).join("&");location.href=hs.getAttribute("action")+(s?"?"+s:"")})}
$$("a[data-q]").forEach(function(a){a.addEventListener("click",function(){try{sessionStorage.setItem("nt_q",a.getAttribute("data-q"))}catch(x){}})});
// favourites
var favs=store("nt_favs")||[];
function paintFav(){$$(".fav").forEach(function(b){var on=favs.indexOf(b.dataset.id)>-1;b.setAttribute("aria-pressed",on?"true":"false");b.setAttribute("aria-label",on?L.saved:L.save)})}
$$(".fav").forEach(function(b){b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var i=favs.indexOf(b.dataset.id);if(i>-1)favs.splice(i,1);else favs.push(b.dataset.id);store("nt_favs",favs);paintFav();if(window.ntFilter)ntFilter()})});paintFav();
// listings filter (02.12.2026 percorsi: Comprare / Affittare / Uffici e negozi, Rif. o comune, budget da-a, disponibilità, filtri nell'indirizzo, punto della lista ricordato)
var lg=$("#lgrid");if(lg){var fm=$("#lfilters"),FE=fm.elements,KEYS=["c","q","z","r","pmin","p","a","t","f","s"],H=JSON.parse(fm.getAttribute("data-h")||"{}");
 function nrm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9.]+/g," ").trim()}
 var q={};try{var sp0=new URLSearchParams(location.search);sp0.forEach(function(v,k){q[k]=v})}catch(x){}
 if(!Object.keys(q).length){try{q=JSON.parse(sessionStorage.getItem("nt_q")||"{}")||{}}catch(x){q={}}}
 try{sessionStorage.removeItem("nt_q")}catch(x){}
 if(q.t==="commercial"){q.c="com";delete q.t}
 FE.c.value=["sale","rent","com"].indexOf(q.c)>-1?q.c:"sale";
 KEYS.forEach(function(k){if(k!=="c"&&q[k]&&FE[k]){FE[k].value=q[k];if(FE[k].tagName==="SELECT"&&FE[k].value!==q[k])FE[k].value=""}});
 var onlyFav=false;var fb=$("#onlyfav");
 if(fb)fb.addEventListener("click",function(){onlyFav=!onlyFav;fb.setAttribute("aria-pressed",onlyFav);ntFilter()});
 var cards=$$(".card",lg),segs=$$(".lseg button",fm),fn=$(".fopen .fn",fm),fshow=$("#fshow"),h1=$("#lh1");
 function paint(){var c=FE.c.value;segs.forEach(function(b){b.setAttribute("aria-pressed",b.dataset.c===c?"true":"false")});
  document.body.classList.toggle("is-rent",c==="rent");document.body.setAttribute("data-c",c);
  $$(".nav a[data-q]").forEach(function(a){var on=a.getAttribute("data-q").indexOf('"'+(c==="rent"?"rent":"sale")+'"')>-1&&c!=="com";if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  $$("[data-only]",fm).forEach(function(el){el.hidden=el.getAttribute("data-only").split(" ").indexOf(c)<0});
  ["p","pmin"].forEach(function(k){$$("option[data-c]",FE[k]).forEach(function(o){o.hidden=o.dataset.c!==c;o.disabled=o.dataset.c!==c});if(FE[k].selectedOptions[0]&&FE[k].selectedOptions[0].disabled)FE[k].value=""})}
 window.ntFilter=function(){paint();var c=FE.c.value,z=FE.z.value,t=FE.t.value,r=parseFloat(FE.r.value||0),p=parseFloat(FE.p.value||0),pm=parseFloat(FE.pmin.value||0),s=FE.s.value,f=FE.f.value,a=FE.a.value;
  if(c==="com"){r=0;t="";p=0;pm=0}if(c!=="rent")a="";
  var lim="";if(a){var dd=new Date();if(a!=="now")dd.setMonth(dd.getMonth()+(+a));lim=dd.toISOString().slice(0,10)}
  var qq=nrm(FE.q.value),qr=qq.replace(/^(rif|ref)\.?\s*/,"").replace(/\s/g,"");var isRef=/^\d/.test(qr);
  var n=0;cards.forEach(function(el){var d=el.dataset;var ok=(c==="com"?d.k==="com":(d.k!=="com"&&d.c===c))&&(!z||d.z===z)&&(!t||d.t===t)&&(!r||parseFloat(d.r||0)>=r)&&(!p||parseFloat(d.p)<=p)&&(!pm||parseFloat(d.p)>=pm)&&(!f||(" "+d.f+" ").indexOf(" "+f+" ")>-1)&&(!onlyFav||favs.indexOf(d.id)>-1);
   if(ok&&qq)ok=isRef?(d.ref.indexOf(qr)===0||d.ref.replace(/\./g,"").indexOf(qr.replace(/\./g,""))===0):(d.town.indexOf(qq)>-1||d.zn.indexOf(qq)>-1);
   if(ok&&lim)ok=!!d.d&&(d.d==="now"||d.d<=lim);
   el.hidden=!ok;if(ok)n++});
  if(!n&&isRef&&!window.ntRefJump){var hit=cards.filter(function(el){var d=el.dataset;return d.ref.indexOf(qr)===0||d.ref.replace(/\./g,"").indexOf(qr.replace(/\./g,""))===0})[0];
   if(hit){var c2=hit.dataset.k==="com"?"com":hit.dataset.c;if(c2!==c){window.ntRefJump=1;FE.c.value=c2;["p","pmin","a","t","r","z","f"].forEach(function(k){FE[k].value=""});ntFilter();window.ntRefJump=0;return}}}
  var byP=(p||pm)&&!s;
  var srt=cards.slice().sort(function(A,B){A=A.dataset;B=B.dataset;if(A.res!==B.res)return A.res==="1"?1:-1;
   if(s==="pa"||byP)return A.p-B.p;if(s==="pd")return B.p-A.p;if(s==="area")return (B.a||0)-(A.a||0);return A.o-B.o});
  srt.forEach(function(el){lg.appendChild(el)});
  $("#lcount").textContent=n+" "+(n==1&&L.result1?L.result1:L.results);$("#lempty").hidden=n>0;if(h1&&H[c])h1.textContent=H[c];
  var act=["z","r","pmin","p","a","t","f"].filter(function(k){return FE[k].value&&!(c==="com"&&"r t p pmin".split(" ").indexOf(k)>-1)&&!(c!=="rent"&&k==="a")}).length+(onlyFav?1:0);
  if(fn)fn.textContent=act?String(act):"";if(fshow)fshow.textContent=((n==1&&fshow.getAttribute("data-t1"))||fshow.getAttribute("data-t")||"{n}").replace("{n}",n);
  var sp=new URLSearchParams();KEYS.forEach(function(k){var v=FE[k].value;if(v)sp.set(k,v)});var qs=sp.toString();
  try{history.replaceState(history.state,"",location.pathname+(qs?"?"+qs:""))}catch(x){}
  $$(".langs a, .ftr-langs a").forEach(function(a){a.href=a.href.split("?")[0].split("#")[0]+(qs?"?"+qs:"")});
  try{localStorage.setItem("nt_c",c==="rent"?"rent":"sale")}catch(x){}};
 fm.addEventListener("change",function(e){if(e.target.name!=="q")ntFilter()});fm.addEventListener("submit",function(e){e.preventDefault();ntFilter()});
 var qt;FE.q.addEventListener("input",function(){clearTimeout(qt);qt=setTimeout(ntFilter,200)});
 segs.forEach(function(b){b.addEventListener("click",function(){if(FE.c.value===b.dataset.c)return;FE.c.value=b.dataset.c;["p","pmin","a","t","r"].forEach(function(k){FE[k].value=""});ntFilter();var y=lg.getBoundingClientRect().top+scrollY-140;if(scrollY>y)scrollTo(0,Math.max(0,y))})});
 $("#lreset").addEventListener("click",function(){["q","z","r","pmin","p","a","t","f","s"].forEach(function(k){FE[k].value=""});onlyFav=false;fb&&fb.setAttribute("aria-pressed","false");ntFilter()});
 // telefono: pannello «Filtri»
 var fw=fm.closest(".filters"),fo=$(".fopen",fm);function fset(o){fw.classList.toggle("open",o);document.documentElement.classList.toggle("fp-on",o);if(fo)fo.setAttribute("aria-expanded",o?"true":"false");if(o){var x=$(".fp-head button",fm);x&&x.focus()}else if(fo)fo.focus()}
 if(fo)fo.addEventListener("click",function(){fset(!fw.classList.contains("open"))});$$("[data-fclose]",fm).forEach(function(b){b.addEventListener("click",function(){fset(false)})});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&fw.classList.contains("open"))fset(false)});
 // punto della lista: si torna dove si era (anche con «Mostra altri» aperto)
 var PK="nt_lst_pos",anc=null;function save(){try{var a=anc||cards.filter(function(c){return !c.hidden&&c.getBoundingClientRect().bottom>0})[0];sessionStorage.setItem(PK,JSON.stringify({u:location.search,y:scrollY,m:!!window.ntMoreIsOpen,id:a?a.dataset.id:"",t:a?Math.round(a.getBoundingClientRect().top):0}))}catch(x){}}
 addEventListener("pagehide",save);lg.addEventListener("click",function(e){var a=e.target.closest("a.card");if(a){anc=a;save()}},true);
 try{if("scrollRestoration" in history)history.scrollRestoration="manual"}catch(x){}
 ntFilter();
 try{var ps=JSON.parse(sessionStorage.getItem(PK)||"null");if(ps&&ps.u===location.search&&ps.y>0){var go=function(){var a=ps.id&&lg.querySelector('.card[data-id="'+ps.id+'"]');scrollTo({top:a&&!a.hidden?a.getBoundingClientRect().top+scrollY-ps.t:ps.y,behavior:"instant"})};setTimeout(function(){if(ps.m&&window.ntMoreOpen)ntMoreOpen();go();setTimeout(go,350)},20)}}catch(x){}}
// gold switch
$$("[data-switch]").forEach(function(g){var bs=$$("button",g);bs.forEach(function(b){b.addEventListener("click",function(){bs.forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false")});$$("[data-gpanel]").forEach(function(p){p.hidden=p.dataset.gpanel!==b.dataset.key})})})});
// copy
function copyText(txt,btn){function ok(){var o=btn.textContent;btn.textContent=L.copied;setTimeout(function(){btn.textContent=o},1600)}
 try{navigator.clipboard.writeText(txt).then(ok,function(){sel(btn)})}catch(e){sel(btn)}}
function sel(btn){var t=btn.parentNode.querySelector("[data-copy-src]");if(!t)return;var r=document.createRange();r.selectNodeContents(t);var s=window.getSelection();s.removeAllRanges();s.addRange(r)}
$$("[data-copy]").forEach(function(b){b.addEventListener("click",function(){copyText(b.getAttribute("data-copy"),b)})});
// forms
function code(){var d=new Date();return "NT-"+String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"+Math.random().toString(36).slice(2,6).toUpperCase()}
function fe(x,msg){var l=x.closest("label")||x.parentNode,m=l.querySelector(".fe");if(!msg){if(m)m.remove();x.removeAttribute("aria-invalid");return}if(!m){m=document.createElement("span");m.className="fe";l.appendChild(m)}m.textContent=msg;x.setAttribute("aria-invalid","true")}
function chk1(x){if(x.type==="checkbox")return x.checked||!x.required?"":L.req;var v=String(x.value||"").trim();if(x.required&&!v)return L.req;if(x.type==="email"&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))return L.bad;return ""}
$$("form[data-form]").forEach(function(f){$$("input,select,textarea",f).forEach(function(x){if(x.name==="website")return;x.addEventListener("blur",function(){if(x.dataset.t||String(x.value).trim())fe(x,chk1(x));x.dataset.t=1});x.addEventListener("input",function(){if(x.getAttribute("aria-invalid"))fe(x,chk1(x))});x.addEventListener("change",function(){if(x.type==="checkbox")fe(x,chk1(x))})})});
$$("form[data-form]").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var bad=[];
 $$("[aria-invalid]",f).forEach(function(x){x.removeAttribute("aria-invalid")});
 $$("input,select,textarea",f).forEach(function(x){if(x.name==="website")return;var m=chk1(x);fe(x,m);if(m)bad.push(x)});
 var one=f.elements.contatto;if(one){var ov=String(one.value).trim(),isE=ov.indexOf("@")>-1;if(ov&&(isE?!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ov):ov.replace(/\D/g,"").length<7)){fe(one,L.bad1||L.bad);bad.push(one)}}
 var em=f.elements.email,ph=f.elements.phone;if(em&&ph&&!String(em.value).trim()&&!String(ph.value).trim()){bad.push(ph);ph.setAttribute("aria-invalid","true");em.setAttribute("aria-invalid","true")}
 var er=$(".err",f);if(bad.length){if(er){er.hidden=false;er.textContent=L.err}bad[0].focus();return}if(er)er.hidden=true;
 var data={form:f.getAttribute("data-form"),page:location.pathname,lang:document.documentElement.lang,code:code()};
 $$("input,select,textarea",f).forEach(function(x){if(!x.name||x.type==="checkbox")return;var lab=x.closest("label");data[x.name]=x.value});
 if(one){var cv=String(one.value).trim();if(cv.indexOf("@")>-1)data.email=cv;else data.phone=cv;delete data.contatto}
 var lines=[L.waHead+" ("+data.code+")"];Object.keys(data).forEach(function(k){if(["form","page","lang","code","website"].indexOf(k)>-1||!data[k])return;var lab=f.querySelector("[name='"+k+"']");if(!lab||k==="message"){lines.push(k==="email"?"Email: "+data[k]:k==="phone"?"Tel: "+data[k]:data[k]);return}var name=lab&&lab.closest("label")?lab.closest("label").firstChild.textContent.trim():k;var val=data[k];if(lab&&lab.tagName==="SELECT"){val=lab.options[lab.selectedIndex].text}lines.push(name+": "+val)});
 var txt=lines.join("\n");var wa="https://wa.me/"+C.wa+"?text="+encodeURIComponent(txt);
 var box=document.createElement("div");box.className="done";box.setAttribute("role","status");
 function render(live){var w2=live?(f.getAttribute("data-wa")||wa):wa;box.innerHTML="<h3>"+L.okT2+"</h3>"+(live?"<p>"+L.ok2+"</p><p>"+L.okWa2+"</p><div class='acts'><a class='btn btn-line' target='_blank' rel='noopener' href='"+w2+"'>WhatsApp</a></div>":"<p role='alert'>"+L.ko2+"</p><div class='acts'><a class='btn btn-gold' target='_blank' rel='noopener' href='"+wa+"'>WhatsApp</a></div>")}
 // al CRM del gruppo (campi che accetta: name, email, phone, kind, town, message, consent, newsletter, website); se non risponde resta WhatsApp
 var it=f.elements.intent,kind=it&&it.options?it.options[it.selectedIndex].text:"";if(f.dataset.kind)kind=f.dataset.kind+(kind?" · "+kind:"");if(!kind)kind=data.form;var extra=lines.slice(1).filter(function(l){return !/^(Nome|Name|Nom|Email|E-Mail|E-mail|Telefono|Telefon|Phone|Téléphone)\b/.test(l)});
 var crm={company:C.company||"newtrends",name:data.name||"",email:data.email||"",phone:data.phone||"",kind:kind,town:data.town||"",message:["Modulo: "+data.form+" · "+data.page+" · "+data.lang+" · "+data.code].concat(extra).concat(NTSRC&&!(f.elements.utm&&f.elements.utm.value)?[("Provenienza: "+NTSRC.s+" (entrata "+NTSRC.p+")").replace(/(immobile|property|objekt|bien)-/gi,"$1 ")]:[]).join("\n"),consent:true,newsletter:false,website:data.website||""};
 if(C.endpoint){fetch(C.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(crm)}).then(function(r){render(r.ok)},function(){render(false)})}else{render(false)}
 f.replaceWith(box);box.scrollIntoView({behavior:"smooth",block:"center"})})});
// scheda immobile: foto ingrandita (Esc, clic fuori o pulsante chiudono), condividi (menu del telefono o copia del link)
$$("[data-lightbox]").forEach(function(b){b.addEventListener("click",function(){var im=b.querySelector("img");var d=document.createElement("div");d.className="lbox";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",im.alt);
 d.innerHTML="<img alt=''><button type='button' class='lbx'>"+L.close+" ✕</button>";var big=(im.getAttribute("srcset")||"").split(",").pop().trim().split(" ")[0];d.querySelector("img").src=big||im.currentSrc||im.src;d.querySelector("img").alt=im.alt;document.body.appendChild(d);document.documentElement.classList.add("lbox-on");if(window.LENIS)LENIS.stop();
 var x=d.querySelector(".lbx");x.focus();function close(){d.remove();document.documentElement.classList.remove("lbox-on");if(window.LENIS)LENIS.start();b.focus();removeEventListener("keydown",k)}function k(e){if(e.key==="Escape")close();if(e.key==="Tab"){e.preventDefault();x.focus()}}
 addEventListener("keydown",k);d.addEventListener("click",function(e){if(e.target!==d.querySelector("img"))close()});
 var sx=null;d.addEventListener("touchstart",function(e){sx=e.touches[0].clientY},{passive:true});d.addEventListener("touchend",function(e){if(sx!==null&&Math.abs(e.changedTouches[0].clientY-sx)>80)close();sx=null})})});
$$("[data-share]").forEach(function(b){b.addEventListener("click",function(){var u=location.href.split("#")[0];if(navigator.share){navigator.share({title:b.dataset.title,url:u}).catch(function(){})}else{try{navigator.clipboard.writeText(u).then(function(){var sp=b.querySelector("span"),o=sp.textContent;sp.textContent=L.linkCopied;setTimeout(function(){sp.textContent=o},1800)})}catch(e){prompt("",u)}}})});
$$("[data-flip]").forEach(function(b){b.addEventListener("click",function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true")})});
// v3: la tessera si inclina leggermente seguendo il puntatore (solo mouse, niente con «riduci animazioni»)
if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)$$("[data-tilt]").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transition="transform .15s";c.style.setProperty("--ry",(x*14).toFixed(1)+"deg");c.style.setProperty("--rx",(-y*10).toFixed(1)+"deg")});c.addEventListener("pointerleave",function(){c.style.transition="";c.style.setProperty("--ry","0deg");c.style.setProperty("--rx","0deg")});c.addEventListener("click",function(){c.style.transition=""})});
// telefono: filtri dell'elenco ripiegabili; descrizione lunga della scheda con «Leggi tutta la descrizione»
/* 02.12.2026: il pulsante «Filtri» dell'elenco è gestito sopra (pannello verticale) */
$$("[data-more]").forEach(function(d){var p=d.querySelector(".prose");if(!p||!matchMedia("(max-width:700px)").matches||p.scrollHeight<420)return;d.classList.add("cut");var b=document.createElement("button");b.type="button";b.className="pp-more";b.textContent=d.dataset.more;b.setAttribute("aria-expanded","false");b.addEventListener("click",function(){d.classList.remove("cut");b.remove()});d.appendChild(b)});
$$("[data-lreset]").forEach(function(b){b.addEventListener("click",function(){var r=$("#lreset");if(r)r.click()})});
// affordability
var cf=$("#calc");if(cf){var pr=parseFloat(cf.dataset.price);var sl=$("#own");function fmt(n){return "CHF "+Math.round(n).toLocaleString(C.numLocale).replace(/,/g,C.sep)}
 function upd(){var ownP=parseFloat(sl.value)/100;var own=pr*ownP,mort=pr-own;var second=Math.max(0,mort-pr*2/3);var cost=mort*.05+pr*.01+second/15;
  $("#c_own").textContent=fmt(own)+" ("+Math.round(ownP*100)+"%)";$("#c_mort").textContent=fmt(mort);$("#c_cost").textContent=fmt(cost);$("#c_inc").textContent=fmt(cost*3)}
 sl.addEventListener("input",upd);upd()}
})();

// menu a tendina: apre dopo 80 ms al passaggio del mouse, chiude 220 ms dopo l'uscita (si può scendere sul pannello), anche da tastiera; Esc chiude
(function(){var items=document.querySelectorAll("[data-mega]");if(!items.length)return;var hdr=document.querySelector(".hdr"),cur=null,ot,ct;
 function set(it,on){it.classList.toggle("open",on);it.firstElementChild.setAttribute("aria-expanded",on?"true":"false")}
 function open(it){clearTimeout(ct);if(cur&&cur!==it)set(cur,false);cur=it;set(it,true);if(hdr)hdr.classList.add("mega-open")}
 function close(it){set(it,false);if(cur===it)cur=null;if(!cur&&hdr)hdr.classList.remove("mega-open")}
 items.forEach(function(it){
  it.addEventListener("mouseenter",function(){clearTimeout(ct);clearTimeout(ot);ot=setTimeout(function(){open(it)},cur?0:80)});
  it.addEventListener("mouseleave",function(){clearTimeout(ot);ct=setTimeout(function(){close(it)},220)});
  it.addEventListener("focusin",function(){open(it)});
  it.addEventListener("focusout",function(e){if(!it.contains(e.relatedTarget))close(it)});
  it.querySelectorAll(".mega a").forEach(function(a){a.addEventListener("click",function(){close(it)})})});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&cur){var a=cur.firstElementChild;close(cur);a.focus()}});
})();

// 5 nov: entrate allo scroll, contatori, parallasse leggera, barra di avanzamento, barre di conversione, bottoni "magnetici"
(function(){var rm=matchMedia("(prefers-reduced-motion: reduce)").matches,H=document.documentElement,lite=H.classList.contains("lite");
 var sel=".sec-head,.card,.path,.stat,.zone,.sit,.quote,.oitem,.step,.gpoint,.team-photo,.score,.alert,.val,.olist,.calc,.contact>div,.two>div,.gold-grid>div,main h2,main .lead,main li,main figure,.cinfo>*,.ccard,.crow,.cpoints li,.ftr-top>div";
 var els=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return !e.closest(".hdr,.mega,.drawer,.hero,form,.done,.cg5")});els=els.filter(function(e){return !els.some(function(o){return o!==e&&o.contains(e)})});
 if(!rm&&"IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  els.forEach(function(e){var sib=[].slice.call(e.parentNode.children).filter(function(x){return els.indexOf(x)>-1});var k=sib.indexOf(e);e.style.setProperty("--d",(Math.min(k,6)*0.075)+"s");e.classList.add("rv");if(e.tagName==="FIGURE"||e.classList.contains("zone")||e.classList.contains("team-photo"))e.classList.add("rvi");io.observe(e)});
  var tm=0;function chk(){tm=0;var left=0;els.forEach(function(e){if(e.classList.contains("in"))return;left++;if(e.getBoundingClientRect().top<innerHeight){e.classList.add("in");io.unobserve(e)}});if(!left)removeEventListener("scroll",sc)}
  function sc(){if(!tm)tm=setTimeout(chk,250)}addEventListener("scroll",sc,{passive:true})}
 // scorrimento a inerzia leggero (Lenis) solo con mouse: mai su touch, in modalità leggera o con "riduci animazioni"
 if(!rm&&!lite&&!matchMedia("(pointer: coarse)").matches){var ls=document.createElement("script");ls.src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js";ls.async=true;
  ls.onload=function(){if(!window.Lenis)return;var Ln=window.LENIS=new Lenis({lerp:.1,smoothWheel:true});(function r(t){Ln.raf(t);requestAnimationFrame(r)})(performance.now());
   document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href*='#']");if(!a)return;var u=a.getAttribute("href"),k=u.indexOf("#"),path=u.slice(0,k);if(path&&path!==location.pathname.split("/").pop())return;var el=document.getElementById(u.slice(k+1));if(!el)return;e.preventDefault();Ln.scrollTo(el,{offset:-84})})};document.head.appendChild(ls)}
 /* 02.12.2026 sera (Emanuela «mentre i numeri cambiano la pagina glitcha»): niente conteggio animato, le cifre sono già quelle finali */
 var hb=document.querySelector(".hero-bg"),pr=document.querySelector(".sprog i"),cb=document.querySelector(".convbar"),mb=document.querySelector(".mobbar");
 var forms=[].slice.call(document.querySelectorAll("form.f,.done")),formVis=false,ticking=false;
 function upd(){ticking=false;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;if(pr)pr.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")";
  if(hb&&!rm&&!lite&&y<innerHeight*1.3)hb.style.transform="translateY("+(y*0.22)+"px)";
  formVis=[].slice.call(document.querySelectorAll("form.f,.done,[data-barhide]")).some(function(f){var r=f.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
  var ft=document.querySelector(".ftr"),ftVis=ft&&ft.getBoundingClientRect().top<innerHeight-40;
  if(cb)cb.classList.toggle("show",y>innerHeight*0.75&&!formVis&&!ftVis);if(mb)mb.classList.toggle("show",!formVis&&!ftVis);var wa=document.querySelector(".wa");if(wa)wa.classList.toggle("away",!!ftVis)}
 addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});upd();
 if(!rm&&matchMedia("(hover:hover)").matches)document.querySelectorAll(".btn-gold").forEach(function(b){b.addEventListener("mousemove",function(e){var r=b.getBoundingClientRect();b.style.transform="translate("+((e.clientX-r.left-r.width/2)*0.12).toFixed(1)+"px,"+((e.clientY-r.top-r.height/2)*0.25).toFixed(1)+"px)"});b.addEventListener("mouseleave",function(){b.style.transform=""})});
})();

// v5 squadra: le schede si inclinano piano seguendo il mouse (foto con parallasse); al tocco si abbassano un attimo. Niente con «riduci animazioni».
(function(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
 [].slice.call(document.querySelectorAll("[data-tm]")).forEach(function(c){var img=c.querySelector(".tm-ph img");
  if(fine){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transition="transform .15s";c.style.setProperty("--ty",(x*8).toFixed(2)+"deg");c.style.setProperty("--tx",(-y*6).toFixed(2)+"deg");if(img){img.style.setProperty("--px",(-x*8).toFixed(1)+"px");img.style.setProperty("--py",(-y*8).toFixed(1)+"px")}});
   c.addEventListener("pointerleave",function(){c.style.transition="";c.style.setProperty("--ty","0deg");c.style.setProperty("--tx","0deg");if(img){img.style.setProperty("--px","0px");img.style.setProperty("--py","0px")}})}
  else{c.addEventListener("touchstart",function(){c.style.setProperty("--tx","3deg")},{passive:true});c.addEventListener("touchend",function(){c.style.setProperty("--tx","0deg")},{passive:true})}})})();

// 30.11.2026 · telefono più visivo (mobile.py)
(function(){
var C=window.NT||{};var M=C.m||{};
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var phone=matchMedia("(max-width:760px)").matches;
// paragrafi lunghi: 2 righe + «Scopri di più» (solo telefono, solo testi lunghi; moduli, schede e piede esclusi)
if(phone&&!/come-vendiamo|privacy|datenschutz|confidentialite|residenza-ferrari|black-friday/.test(location.pathname)){$$("main p").forEach(function(p){
 if(p.closest("form,.card,.ftr,.pp-desc,.mrev,.mtiles,.lcount-m,.m-count,.revg-acts,.lbox,.cv,.lp-rev,.lp-bf,[data-noclip]")||p.querySelector("a,button,input"))return;
 var t=(p.textContent||"").trim();if(t.length<110)return;
 var fs=parseFloat(getComputedStyle(p).fontSize)||16;if(fs<14)return;
 p.classList.add("mclip");if(p.scrollHeight<=p.clientHeight+4){p.classList.remove("mclip");return}
 var b=document.createElement("button");b.type="button";b.className="mclip-b";b.textContent=M.more||"Scopri di più";b.setAttribute("aria-expanded","false");
 b.addEventListener("click",function(){p.classList.remove("mclip");p.setAttribute("tabindex","-1");b.remove();p.focus({preventScroll:true})});p.insertAdjacentElement("afterend",b)})}
// elenco: pillole dei filtri accese quando hanno un valore, «Ordina» vicino al numero dei risultati
var fm=document.getElementById("lfilters");
if(fm){var mark=function(){$$("label",fm).forEach(function(l){var s=l.querySelector("select");if(s)l.classList.toggle("on",!!s.value)})};
 fm.addEventListener("change",mark);mark();setTimeout(mark,50);
 var ms=document.getElementById("lf-s-m"),os=fm.elements.s;
 if(ms&&os){ms.value=os.value;ms.addEventListener("change",function(){os.value=ms.value;if(window.ntFilter)ntFilter()})}
 var lc=document.getElementById("lcount"),mc=document.getElementById("lcount-m");
 if(lc&&mc){var cp=function(){mc.textContent=lc.textContent};cp();new MutationObserver(cp).observe(lc,{childList:true,characterData:true,subtree:true})}
 var rs=document.getElementById("lreset");if(rs)rs.addEventListener("click",function(){setTimeout(function(){mark();if(ms)ms.value=""},0)})}
// scheda: galleria da sfogliare, contatore «1 / 7»
$$(".pp-gal").forEach(function(g){var c=g.parentNode.querySelector(".pp-count");if(!c)return;var n=$$(".zoom",g).length;if(n<2){c.remove();return}
 var u=function(){var z=g.querySelector(".pp-media"),w=z?(z.offsetWidth+6):(g.clientWidth||1);var k=Math.round(g.scrollLeft/w)+1;c.textContent=Math.min(n,Math.max(1,k))+" / "+n};u();
 g.addEventListener("scroll",function(){requestAnimationFrame(u)},{passive:true})});
})();

/* 02.12.2026: catalogo sul telefono: prime 12 schede visibili, poi «Mostra altri» (rispetta filtri e ordinamento) */
(function(){var g=document.getElementById("lgrid");if(!g||!window.matchMedia)return;var mq=matchMedia("(max-width:760px)");
var L={it:["Mostra altri","immobili"],de:["Weitere anzeigen","Objekte"],en:["Show more","properties"],fr:["Voir plus","biens"]}[(document.documentElement.lang||"it").slice(0,2)]||["Mostra altri",""];
var open=false,wrap=document.createElement("p");wrap.className="lst-more";var b=document.createElement("button");b.type="button";b.className="btn btn-line";wrap.appendChild(b);g.parentNode.insertBefore(wrap,g.nextSibling);
var busy=false;function apply(){if(busy)return;busy=true;var vis=[].slice.call(g.children).filter(function(c){return c.classList.contains("card")&&!c.hidden});var n=0;
[].slice.call(g.children).forEach(function(c){c.classList.remove("m-more")});vis.forEach(function(c){n++;if(!open&&n>8)c.classList.add("m-more")});
var rest=vis.length-8;wrap.hidden=open||rest<=0||!mq.matches;b.textContent=L[0]+" ("+rest+" "+L[1]+")";busy=false}
window.ntMoreOpen=function(){open=true;window.ntMoreIsOpen=true;apply()};b.addEventListener("click",function(){window.ntMoreOpen()});
var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(apply,30)}).observe(g,{attributes:true,subtree:false,childList:true,attributeFilter:["hidden"]});
[].slice.call(g.children).forEach(function(c){new MutationObserver(function(){clearTimeout(t);t=setTimeout(apply,30)}).observe(c,{attributes:true,attributeFilter:["hidden"]})});
if(mq.addEventListener)mq.addEventListener("change",apply);apply()})();

/* 02.12.2026 telefono: passi di «Come vendiamo» chiusi (titolo visibile, si aprono al tocco) */
(function(){var ph=matchMedia("(max-width:760px)").matches;var zw=document.querySelector("details.zw-in");if(zw&&!ph&&!document.body.classList.contains("pg-home"))zw.open=true;if(!ph)return;
 [].slice.call(document.querySelectorAll(".cv-fase")).forEach(function(f,k){var h=f.querySelector(".cv-fh");if(!h)return;f.classList.add("acc");h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded","false");
  function tg(){var o=f.classList.toggle("open");h.setAttribute("aria-expanded",o?"true":"false")}h.addEventListener("click",tg);h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg()}})});
 if(!/\/(contatti|kontakt|contact)\.html/.test(location.pathname)){var cb=document.querySelector(".cband");if(cb&&cb.querySelector(".ccard form")){document.documentElement.classList.add("cb-fold");
  var b=document.createElement("button");b.type="button";b.className="btn btn-gold cb-open";b.textContent=(window.NT&&NT.i18n&&NT.i18n.cbOpen)||"Scrivici";var ci=cb.querySelector(".cinfo");if(ci)ci.appendChild(b);
  b.addEventListener("click",function(){cb.classList.add("open");var i=cb.querySelector(".ccard input:not([type=hidden])");if(i)i.focus()})}}
 [].slice.call(document.querySelectorAll(".cv-s")).forEach(function(li){var h=li.querySelector("h4");if(!h)return;li.classList.add("acc");h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded","false");
 function tg(){var o=li.classList.toggle("open");h.setAttribute("aria-expanded",o?"true":"false")}h.addEventListener("click",tg);h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg()}})})})();
/* 02.12.2026 percorsi: barra in basso nascosta finché le azioni principali della pagina sono visibili; «Cerca casa» ricorda affitto/vendita;
   lingue con gli stessi filtri; modulo «telefono o email» (un solo campo) */
(function(){
var d=document,C=window.NT||{};function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}
// «Cerca casa» ricorda l'ultima scelta (vendita / affitto)
var lastC="";try{lastC=localStorage.getItem("nt_c")||""}catch(x){}
if(document.body.classList.contains("is-rent")&&!document.body.classList.contains("lst")){lastC="rent";try{localStorage.setItem("nt_c","rent")}catch(x){}}
if(lastC==="rent")$$("a[data-search]").forEach(function(a){a.href=a.href.replace(/\?c=sale\b/,"?c=rent");a.setAttribute("data-q",'{"c":"rent"}')});
})();

/* 02.12.2026 design: entrata leggera delle sezioni allo scorrere (una volta), niente con «riduci movimento» */
(function(){try{
  if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  document.documentElement.classList.add("dz-js");
  var els=[].slice.call(document.querySelectorAll("main .sec-head, main .bl-card, main .stats, main .mrev .wrap, main .vpromo, main .revg, main .gb-copy, main .tmb-head"));
  els=els.filter(function(e){return !e.closest(".rv,[data-a],[data-r]")&&e.getBoundingClientRect().top>innerHeight*0.9});
  if(!els.length)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("dz-in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
  els.forEach(function(e){e.classList.add("dz-rv");io.observe(e)});
}catch(e){}})();

/* 02.12.2026 sera: menu del telefono che entra da destra (telefono.py) */
(function(){var dr=document.getElementById("drawer");if(!dr)return;var ov=document.querySelector(".drawer-ov"),H=document.documentElement,on=false,opener=null,tm=0;
var RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
function ops(){return [].slice.call(document.querySelectorAll("[data-open-drawer]"))}
function foc(){return [].slice.call(dr.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(e){return e.offsetWidth||e.offsetHeight||e.getClientRects().length})}
function open(b){if(on)return;on=true;clearTimeout(tm);opener=b||ops()[0];dr.hidden=false;if(ov)ov.hidden=false;H.classList.add("drawer-on");if(window.LENIS)LENIS.stop();
 void dr.offsetWidth;H.classList.add("drawer-in");ops().forEach(function(o){o.setAttribute("aria-expanded","true")});var c=dr.querySelector("[data-close-drawer]");if(c)c.focus({preventScroll:true})}
function close(){if(!on)return;on=false;H.classList.remove("drawer-in");ops().forEach(function(o){o.setAttribute("aria-expanded","false")});
 function end(){if(on)return;dr.hidden=true;if(ov)ov.hidden=true;H.classList.remove("drawer-on");if(window.LENIS)LENIS.start();if(opener&&opener.offsetParent)opener.focus({preventScroll:true})}
 if(RM.matches)end();else tm=setTimeout(end,300)}
ops().forEach(function(b){b.addEventListener("click",function(){open(b)})});
[].slice.call(dr.querySelectorAll("[data-close-drawer]")).forEach(function(b){b.addEventListener("click",close)});
if(ov)ov.addEventListener("click",close);
addEventListener("pageshow",function(e){if(!e.persisted)return;on=false;clearTimeout(tm);dr.hidden=true;if(ov)ov.hidden=true;H.classList.remove("drawer-in","drawer-on");if(window.LENIS)LENIS.start();ops().forEach(function(o){o.setAttribute("aria-expanded","false")})});
dr.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href*='#']");if(a&&a.pathname===location.pathname)close()});
document.addEventListener("keydown",function(e){if(!on)return;if(e.key==="Escape"){e.preventDefault();close();return}
 if(e.key==="Tab"){var f=foc();if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||!dr.contains(document.activeElement))){e.preventDefault();z.focus()}else if(!e.shiftKey&&(document.activeElement===z||!dr.contains(document.activeElement))){e.preventDefault();a.focus()}}});
})();
