(()=>{
const media=matchMedia('(prefers-color-scheme: dark)');
const modes={system:'System',paper:'Light',ink:'Dark'};
let current='system';
try {const saved=localStorage.getItem('quion.theme'); if(Object.hasOwn(modes,saved)) current=saved} catch {}
function paint(){document.documentElement.dataset.theme=current==='system'?(media.matches?'ink':'paper'):current}
paint();media.addEventListener('change',paint);
window.appearance={modes,get current(){return current},set(mode){if(!Object.hasOwn(modes,mode))return;current=mode;paint();try{localStorage.setItem('quion.theme',mode)}catch{}}};
})();