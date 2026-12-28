import { t } from './lang.js';
// Счётчик производительности. Процент загрузки процессоров браузер не сообщает, поэтому считаем долю кадра:
// 100% значит, что работа заняла весь кадр при 60 кадрах в секунду.
const BUDGET=1000/60, MB=1048576;
export function makeStats(box, renderer, extra){
  const gl=renderer.getContext(), ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'), wait=[]; let q=null, cpu=0, gpu=null, n=0, worst=0, t0=0, t1=performance.now(), last=t1;
  const pct=ms=>Math.round(ms/BUDGET*100)+'%', row=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`;
  return { on:true,
    begin(now){ if(last) worst=Math.max(worst,now-last); last=now; t0=performance.now(); },
    gpuBegin(){ if(ext&&this.on&&!q&&wait.length<4){ q=gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT,q); } },
    gpuEnd(){ if(!q) return; gl.endQuery(ext.TIME_ELAPSED_EXT); wait.push(q); q=null; },
    end(){ cpu+=performance.now()-t0; n++; while(wait.length&&gl.getQueryParameter(wait[0],gl.QUERY_RESULT_AVAILABLE)){ const k=wait.shift(); if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){ const ms=gl.getQueryParameter(k,gl.QUERY_RESULT)/1e6; gpu=gpu===null?ms:gpu*.85+ms*.15; } gl.deleteQuery(k); }
      const now=performance.now(), d=now-t1; if(d<500) return null; const fps=n*1000/d, c=cpu/n, w=worst; t1=now; n=0; cpu=0; worst=0;
      if(this.on){ const e=extra(), m=performance.memory; box.innerHTML='<dl>'+row('FPS',`${Math.round(fps)}, ${t('худший кадр')} ${Math.round(w)} ${t('мс')}`)+row('CPU',`${pct(c)} ${t('кадра')}, ${c.toFixed(1)} ${t('мс')}`)+row('GPU',gpu===null?(ext?t('измеряю'):t('браузер не сообщает')):`${pct(gpu)} ${t('кадра')}, ${gpu.toFixed(1)} ${t('мс')}`)+row(t('Память'),(m?`${Math.round(m.usedJSHeapSize/MB)} ${t('МБ')}, `:'')+`${t('видео около')} ${Math.round(e.video/MB)} ${t('МБ')}`)+row(t('Рисуется'),`${(e.tris/1e6).toFixed(2)} ${t('млн треуг.')}, ${e.calls} ${t('вызовов')}`)+row(t('Качество'),e.level)+'</dl>'; }
      return fps; } }; }
