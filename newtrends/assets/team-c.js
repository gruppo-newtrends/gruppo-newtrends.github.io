/* 03.12.2026 sera · Team in HOME: schede che scorrono (team-c.css). Avanza di una scheda ogni secondo (400 ms), in cerchio (copie delle schede
   prima e dopo, nascoste ai lettori di schermo). Si ferma: mouse sopra, dito, tastiera dentro, sezione fuori schermo, scheda del browser nascosta,
   pulsante pausa. «Riduci movimento»: niente scorrimento automatico, niente copie. Muove solo la fila (scrollLeft), mai la pagina. */
(function(){
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
[].forEach.call(document.querySelectorAll("[data-tmc]"),function(root){
 var vp=root.querySelector(".tmc-vp"),tr=root.querySelector(".tmc-track"),pp=root.querySelector(".tmc-pp"),prev=root.querySelector(".tmc-prev"),next=root.querySelector(".tmc-next");
 if(!vp||!tr)return;
 var orig=[].slice.call(tr.children),N=orig.length,loop=!RM&&N>1,setW=0,step=0,anim=0,timer=0,vis=false,hover=false,touch=false,focus=false,user=false,touchT=0,settleT=0;
 function mk(){var f=document.createDocumentFragment();orig.forEach(function(li){var c=li.cloneNode(true);c.setAttribute("aria-hidden","true");c.setAttribute("inert","");c.classList.add("tmc-clone");f.appendChild(c)});return f}
 if(loop){tr.insertBefore(mk(),tr.firstChild);tr.appendChild(mk())}
 function measure(){var a=tr.children[0],b=tr.children[1];step=b?b.offsetLeft-a.offsetLeft:a.offsetWidth;setW=loop?tr.children[N].offsetLeft-tr.children[0].offsetLeft:0}
 function norm(){if(!loop||anim)return;var x=vp.scrollLeft;if(x<setW*.5)vp.scrollLeft=x+setW;else if(x>=setW*1.5)vp.scrollLeft=x-setW}
 function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
 function go(dir){if(anim)return;measure();norm();var from=vp.scrollLeft,k=Math.max(0,Math.min(tr.children.length-1,Math.round(from/step)+dir)),t0=0,to=tr.children[k].getBoundingClientRect().left-tr.getBoundingClientRect().left;
  if(RM){vp.scrollLeft=to;return}
  root.classList.add("is-anim");
  anim=requestAnimationFrame(function f(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/400);vp.scrollLeft=from+(to-from)*ease(p);
   if(p<1)anim=requestAnimationFrame(f);else{anim=0;root.classList.remove("is-anim");norm()}})}
 function can(){return loop&&vis&&!hover&&!touch&&!focus&&!user&&!document.hidden}
 function sync(){clearInterval(timer);timer=0;root.classList.toggle("is-run",can());if(can())timer=setInterval(function(){if(can())go(1)},1000)}
 if(prev)prev.addEventListener("click",function(){go(-1)});
 if(next)next.addEventListener("click",function(){go(1)});
 if(loop&&pp){pp.hidden=false;pp.addEventListener("click",function(){user=!user;pp.setAttribute("aria-pressed",user?"true":"false");pp.setAttribute("aria-label",pp.getAttribute(user?"data-l-play":"data-l-pause"));sync()})}
 root.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){hover=true;sync()}});
 root.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"){hover=false;sync()}});
 vp.addEventListener("touchstart",function(){touch=true;clearTimeout(touchT);if(anim){cancelAnimationFrame(anim);anim=0;root.classList.remove("is-anim")}sync()},{passive:true});
 vp.addEventListener("touchend",function(){clearTimeout(touchT);touchT=setTimeout(function(){touch=false;sync()},3000)},{passive:true});
 root.addEventListener("focusin",function(e){var fv=true;try{fv=e.target.matches(":focus-visible")}catch(x){}if(e.target!==pp&&fv){focus=true;sync()}});
 root.addEventListener("focusout",function(e){if(!root.contains(e.relatedTarget)){focus=false;sync()}});
 vp.addEventListener("scroll",function(){if(anim)return;clearTimeout(settleT);settleT=setTimeout(norm,140)},{passive:true});
 document.addEventListener("visibilitychange",sync);
 if(loop){measure();vp.scrollLeft=setW}
 var rz=0;addEventListener("resize",function(){clearTimeout(rz);rz=setTimeout(function(){if(!loop)return;var k=Math.round((vp.scrollLeft-setW)/(step||1));measure();vp.scrollLeft=setW+k*step},150)});
 /* foto: appena la sezione si avvicina, tutte subito (anche le copie), così una scheda che entra scorrendo non è mai vuota */
 function eager(){[].forEach.call(tr.querySelectorAll('img[loading="lazy"]'),function(im){im.loading="eager"})}
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){eager();io.disconnect()}},{rootMargin:"900px 0px"});io.observe(root)}else eager();
 if("IntersectionObserver" in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()},{threshold:.35}).observe(root);else{vis=true;sync()}
});
})();
