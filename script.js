const $=s=>document.querySelector(s);
const body=document.body, wave=$('#paintWave'), youSite=$('#youcomSite'), nav=$('#mainNav');
function switchMode(toYou){
  wave.classList.remove('play'); void wave.offsetWidth; wave.classList.add('play');
  setTimeout(()=>{
    body.classList.toggle('youcom-mode',toYou);
    youSite.setAttribute('aria-hidden',String(!toYou));
    window.scrollTo({top:0,behavior:'instant'});
    nav.classList.remove('open');
    $('#enterYoucom').textContent=toYou?'← ВЕРНУТЬСЯ В NEXORA':'★ ГЛАВНЫЙ СПОНСОР — YOUCOM';
  },430);
}
$('#enterYoucom').addEventListener('click',()=>switchMode(!body.classList.contains('youcom-mode')));
$('#backNexora').addEventListener('click',()=>switchMode(false));
$('#backNexora2').addEventListener('click',()=>switchMode(false));
$('#menuToggle').addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('youcom-mode'))switchMode(false)});
