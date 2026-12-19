/* ==================== Gestion EPI (logiciel EPI escalade Sacré-Cœur) ====================
   Le logiciel EPI (src/epi/EPI_Escalade.html) est intégré tel quel et s'ouvre en plein écran
   dans un cadre. Il garde son propre stockage (clé « epi_escalade_sc_v1 »), séparé des classes. */
window.EPI = (() => {
  const HTML = "@raw:epi/EPI_Escalade.html";
  { const st = document.createElement("style"); st.textContent = "@css:epi.css"; document.head.appendChild(st); }
  const homeBlock = () => `<h2 class="home-h epi-blk" data-n="⛑">Gestion EPI</h2><button class="ha epi-blk" data-epi="escalade-sc"><b>🧗 EPI escalade Sacré-Cœur</b><span>Fiches de vie, contrôles périodiques, inventaire</span></button>`;
  function close(){
    const v = document.getElementById("epiView"); if(!v) return;
    v.remove(); document.body.classList.remove("epiopen");
    const b = document.querySelector("[data-epi]"); if(b) b.focus();
  }
  function open(){
    if(document.getElementById("epiView")) return;
    const v = document.createElement("div");
    v.id = "epiView"; v.className = "epi-view"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "EPI escalade Sacré-Cœur");
    v.innerHTML = `<div class="epi-bar"><button type="button" class="epi-back">← Retour à Galaxie EPS</button><b>⛑ Gestion EPI · Escalade Sacré-Cœur</b></div><iframe class="epi-frame" title="EPI escalade Sacré-Cœur"></iframe>`;
    v.querySelector(".epi-back").addEventListener("click", close);
    document.body.appendChild(v); document.body.classList.add("epiopen");
    v.querySelector("iframe").srcdoc = HTML;
    v.querySelector(".epi-back").focus();
  }
  document.addEventListener("keydown", e => { if(e.key === "Escape" && document.getElementById("epiView") && document.activeElement && document.activeElement.classList.contains("epi-back")) close(); });
  return {open, close, homeBlock};
})();
