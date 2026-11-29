/* Contagem agregada das ferramentas. Nenhuma resposta ou identificador é enviado. */
(() => {
 'use strict';
 const path=location.pathname;
 const tool=path.endsWith('/roda-da-vida.html')?'wheel':path.endsWith('/sistema-familiar.html')?'family':null;
 if(!tool||location.protocol!=='https:')return;
 const events={wheel:{view:'wheel_view',start:'wheel_start',complete:'wheel_complete',contact:'wheel_whatsapp_click'},family:{view:'family_view',start:'family_start',complete:'family_map_view',contact:'family_whatsapp_click'}}[tool];
 function send(event){
  try{
   if(typeof window.fetch!=='function')return;
   window.fetch('/metricas-evento.php',{method:'POST',body:JSON.stringify({event}),headers:{'Content-Type':'text/plain'},keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
  }catch(_){}
 }
 let started=false,completed=false,viewed=false;
 function view(){if(viewed)return;viewed=true;send('page_view');send(events.view)}
 function start(){if(!started){started=true;send(events.start)}}
 function complete(){start();if(!completed){completed=true;send(events.complete)}}
 window.EssenesToolMetrics=Object.freeze({start,complete});
 if(document.hidden){const visible=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',visible);view()}};document.addEventListener('visibilitychange',visible)}else view();
 document.addEventListener('click',event=>{
  const link=event.target?.closest?.('a[href]');if(!link)return;
  try{const url=new URL(link.href,location.href);if(url.hostname!=='wa.me'||url.pathname!=='/5561981738997')return;send('whatsapp_click');if(tool==='family'||link.id==='result-whatsapp')send(events.contact)}catch(_){}
 },{capture:true});
})();
