/* ==================== Lancement ====================
   Les scripts de l’application (balises <script type="text/x-eps">) attendent que les
   données soient chargées depuis IndexedDB (EPSStore.ready), puis s’exécutent dans l’ordre. */
(function(){
"use strict";
let done = false;
function run(){
  if(done) return; done = true;
  for(const old of [...document.querySelectorAll('script[type="text/x-eps"]')]){
    const s = document.createElement("script");
    s.textContent = old.textContent;
    old.replaceWith(s);                  // exécution immédiate, dans l’ordre du document
  }
  document.documentElement.classList.remove("eps-boot");
}
window.EPSStore.ready.then(run, run);
})();
