// Hub milestones are counts per page, not unique users, purchases or integrations.
(()=>{
  if(location.hostname!=='trungledang.github.io'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
  const sent=new Set();
  // The legacy counter uses one daily KV key. Space writes from this tab.
  const pending=[];
  let timer;
  function sendNext(){
    if(!pending.length){timer=null;return}
    fetch('https://indie-craft-studio-api.cf-studio-api.workers.dev/e',{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      headers:{'Content-Type':'application/json'},body:JSON.stringify(pending.shift())
    }).catch(()=>{});
    timer=setTimeout(sendNext,1150);
  }
  function enqueue(payload){
    pending.push(payload);
    if(!timer)sendNext();
  }
  function count(app,ev='start'){
    if(sent.has(app+ev))return;
    sent.add(app+ev);
    enqueue({app,ev,ref:'studio-hub'});
  }
  if(document.getElementById('shop')){
    count('cafe-demo','view');
    document.getElementById('shop').addEventListener('input',e=>{
      if(e.target.value.trim())count('cafe-name');
    });
    document.querySelectorAll('.sw').forEach(b=>b.addEventListener('click',()=>count('cafe-color')));
    document.getElementById('inquire').addEventListener('click',()=>count('cafe-contact'));
    document.getElementById('cafePDF').addEventListener('click',()=>count('cafe-pdf'));
    return;
  }
  count('indie-craft-studio','view');
  const clicks={
    cafePDF:'hub-card-pdf',sampleGLB:'hub-glb',sampleSTL:'hub-stl',
    btnGetPack:'hub-pack-details',btnOpenSupport:'hub-support-details',
    btnPolarGo:'hub-3d-checkout',btnBuyAudioPack:'hub-audio-checkout',
    btnBuyMega:'hub-bundle-checkout',btnModalMega:'hub-bundle-checkout'
  };
  document.addEventListener('click',event=>{
    const id=event.target.closest('a,button')?.id;
    if(!Object.hasOwn(clicks,id))return;
    const target={btnPolarGo:'polarUrl',btnBuyAudioPack:'audioPolarUrl',btnBuyMega:'megaPolarUrl',btnModalMega:'megaPolarUrl'}[id];
    if(target&&!window.STUDIO_CHECKOUT?.[target])return;
    count(clicks[id]);
  },true);
  document.getElementById('hubAudioPlayer').addEventListener('playing',()=>count('hub-audio-play'));
  if(!window.IntersectionObserver)return;
  const seen={cafePDF:'hub-card-seen',btnGetPack:'hub-3d-seen',btnBuyAudioPack:'hub-audio-seen'};
  const check=(el)=>{
    const r=el.getBoundingClientRect();
    const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if(!document.hidden&&top&&el.contains(top))count(seen[el.id]);
  };
  const observer=new IntersectionObserver(rows=>{
    for(const row of rows)if(row.intersectionRatio>=0.5)check(row.target);
  },{threshold:0.5});
  for(const id of Object.keys(seen))observer.observe(document.getElementById(id));
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)for(const id of Object.keys(seen))check(document.getElementById(id));
  });
})();
