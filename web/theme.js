(()=>{
const media=matchMedia('(prefers-color-scheme: dark)');
const modes={system:'System',paper:'Light',ink:'Dark'};
let current='system';
try {const saved=localStorage.getItem('quion.theme'); if(Object.hasOwn(modes,saved)) current=saved} catch {}
const meta=document.querySelector('meta[name=theme-color]');
function paint(){const ink=current==='system'?media.matches:current==='ink';document.documentElement.dataset.theme=ink?'ink':'paper';if(meta)meta.content=ink?'#14110f':'#f4efe6'}
paint();media.addEventListener('change',paint);
window.appearance={modes,get current(){return current},set(mode){if(!Object.hasOwn(modes,mode))return;current=mode;paint();try{localStorage.setItem('quion.theme',mode)}catch{}}};
})();