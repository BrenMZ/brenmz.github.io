(() => { 'use strict'; const before=document.getElementById('edit-comparison-before'), after=document.getElementById('edit-comparison-after'), button=document.getElementById('edit-comparison-play'), status=document.getElementById('edit-comparison-status'); if(!before||!after||!button)return; let active=false; const set=(on,message)=>{active=on;button.textContent=on?'Pause comparison':'Play comparison';status.textContent=message;}; function stop(message){before.pause();after.pause();set(false,message)} button.addEventListener('click',async()=>{if(active){stop('Paused. Resume to compare the same moment.');return;} if(after.ended||before.ended){after.currentTime=0;before.currentTime=0;} else if(Math.abs(before.currentTime-after.currentTime)>0.08){before.currentTime=after.currentTime;} try{await Promise.all([before.play(),after.play()]);set(true,'Playing the same moment side by side.');}catch(e){stop('Playback could not start. Tap Play to retry.');}}); after.addEventListener('timeupdate',()=>{if(active&&!before.seeking&&Math.abs(before.currentTime-after.currentTime)>0.12)before.currentTime=after.currentTime;}); after.addEventListener('ended',()=>stop('Comparison complete. Play again to review.')); before.addEventListener('error',()=>stop('The before preview could not load.')); after.addEventListener('error',()=>stop('The after preview could not load.')); document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop('Paused while this page was hidden.');}); })();

(() => {
  const tabs=Array.from(document.querySelectorAll('.comparison-tabs [role="tab"]'));
  if(!tabs.length)return;
  function select(tab,focus=false) {
    tabs.forEach(t=>{
      const chosen=t===tab; t.setAttribute('aria-selected',String(chosen)); t.tabIndex=chosen?0:-1; t.classList.toggle('active',chosen);
      const panel=document.getElementById(t.getAttribute('aria-controls'));
      if(panel)panel.hidden=!chosen;
    });
    if(tab.id==='tab-grade'){
      const btn=document.getElementById('edit-comparison-play');
      if(btn?.textContent==='Pause comparison')btn.click();
    }
    if(focus)tab.focus();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',e=>{
      const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
      if(step){e.preventDefault();select(tabs[(index+step+tabs.length)%tabs.length],true);}
      else if(e.key==='Home'||e.key==='End'){e.preventDefault();select(tabs[e.key==='Home'?0:tabs.length-1],true);}
    });
  });
})();
