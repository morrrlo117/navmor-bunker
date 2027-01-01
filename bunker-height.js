/* Public content height only; no commands or internal data cross the frame. */
(()=>{
 'use strict';
 if(window.parent===window)return;
 let parent;try{parent=new URL(document.referrer)}catch{return}
 if(parent.origin!=='https://morrrlo117.github.io'||parent.pathname.replace(/\/$/,'')!=='/navmor-site/labbunker')return;
 const shell=document.querySelector('main.shell');if(!shell)return;
 let previous=0;
 function report(force=false){const h=Math.ceil(shell.getBoundingClientRect().height);if(h>=320&&h<=25000&&(force===true||h!==previous)){previous=h;window.parent.postMessage({type:'navmor-bunker-height',height:h},parent.origin)}}
 window.addEventListener('message',e=>{if(e.origin===parent.origin&&e.source===window.parent&&e.data?.type==='navmor-bunker-height-request')report(true)});
 new ResizeObserver(()=>report()).observe(shell);window.addEventListener('load',()=>report(true));report();
})();
