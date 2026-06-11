
// Intercept XHR to capture user role and lock status for UI hiding
(function(open) {
  XMLHttpRequest.prototype.open = function() {
    this.addEventListener("load", function() {
      if(this.responseURL.includes("/api/pca/login") || this.responseURL.includes("/api/pca/users/me")) {
        try {
          var data = JSON.parse(this.responseText);
          if(data && data.role) {
            window.pcaUserRole = data.role;
            window.pcaUserLocked = data.edit_locked;
            window.pcaGlobalLock = data.global_lock_active; // If we send it, or we check config
          }
        } catch(e) {}
      } else if (this.responseURL.includes("/api/pca/config")) {
         try {
            var data = JSON.parse(this.responseText);
            if(data && typeof data.periodo_finalizado !== 'undefined') {
                window.pcaGlobalLock = data.periodo_finalizado;
            }
         } catch(e) {}
      }
    });
    open.apply(this, arguments);
  };
})(XMLHttpRequest.prototype.open);

(function(){
"use strict";

// =====================================================
// PCA Export Helper — Modal de seleção por Laboratório
// Excel: abas por CATEGORIA (.f) | PDF: seções por CATEGORIA (.f)
// Colunas: TIPO | CÓDIGO | ITEM | UNIDADE | QTDE | VALOR_UNIT | VALOR_TOTAL
// =====================================================

var MODAL_ID = "__pcaExportModal";
var STYLE_ID = "__pcaExportStyle";

function injectStyles(){
  if(document.getElementById(STYLE_ID)) return;
  var s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = [
    "#"+MODAL_ID+"{position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);opacity:0;transition:opacity .25s ease;font-family:'Segoe UI',Roboto,sans-serif}",
    "#"+MODAL_ID+".show{opacity:1}",
    "#"+MODAL_ID+" .pca-modal-box{background:#fff;border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.25);width:520px;max-width:94vw;max-height:85vh;display:flex;flex-direction:column;transform:translateY(30px) scale(.96);transition:transform .3s cubic-bezier(.22,1,.36,1);overflow:hidden}",
    "#"+MODAL_ID+".show .pca-modal-box{transform:translateY(0) scale(1)}",
    ".pca-modal-header{padding:20px 24px 16px;background:linear-gradient(135deg,#1e3a8a 0%,#2563eb 100%);display:flex;align-items:center;gap:12px}",
    ".pca-modal-header svg{width:32px;height:32px;flex-shrink:0;color:#fff}",
    ".pca-modal-header h2{margin:0;font-size:18px;font-weight:700;color:#fff}",
    ".pca-modal-header span{font-size:12px;color:rgba(255,255,255,.75);display:block;margin-top:2px}",
    ".pca-modal-body{padding:16px 24px;overflow-y:auto;flex:1}",
    ".pca-section-title{font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.5px;margin:0 0 8px 2px}",
    ".pca-lab-grid{display:flex;flex-direction:column;gap:6px}",
    ".pca-lab-option{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;cursor:pointer;border:1.5px solid #e5e7eb;transition:all .15s ease;background:#fff;user-select:none}",
    ".pca-lab-option:hover{border-color:#3b82f6;background:#eff6ff}",
    ".pca-lab-option.selected{border-color:#2563eb;background:#dbeafe;box-shadow:0 0 0 3px rgba(37,99,235,.12)}",
    ".pca-lab-option .pca-radio{width:18px;height:18px;border-radius:50%;border:2px solid #d1d5db;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .15s ease}",
    ".pca-lab-option.selected .pca-radio{border-color:#2563eb;background:#2563eb}",
    ".pca-lab-option.selected .pca-radio::after{content:'';width:7px;height:7px;border-radius:50%;background:#fff}",
    ".pca-lab-option .pca-lab-info{flex:1;min-width:0}",
    ".pca-lab-option .pca-lab-name{font-size:14px;font-weight:500;color:#374151;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".pca-lab-option .pca-lab-count{font-size:12px;color:#9ca3af;background:#f3f4f6;padding:2px 10px;border-radius:12px;font-weight:600;flex-shrink:0}",
    ".pca-lab-option.all-option{border-color:#059669;background:#ecfdf5}",
    ".pca-lab-option.all-option.selected{border-color:#059669;background:#d1fae5;box-shadow:0 0 0 3px rgba(5,150,105,.12)}",
    ".pca-lab-option.all-option.selected .pca-radio{border-color:#059669;background:#059669}",
    ".pca-lab-option.all-option .pca-lab-name{color:#065f46;font-weight:700}",
    ".pca-modal-footer{padding:16px 24px 20px;border-top:1px solid #e5e7eb;display:flex;gap:10px;justify-content:flex-end;background:#fafafa}",
    ".pca-btn{padding:10px 22px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:none;transition:all .15s ease;display:flex;align-items:center;gap:7px}",
    ".pca-btn:active{transform:scale(.97)}",
    ".pca-btn-cancel{background:#e5e7eb;color:#4b5563}",
    ".pca-btn-cancel:hover{background:#d1d5db}",
    ".pca-btn-excel{background:linear-gradient(135deg,#059669,#10b981);color:#fff;box-shadow:0 2px 8px rgba(5,150,105,.3)}",
    ".pca-btn-excel:hover{background:linear-gradient(135deg,#047857,#059669)}",
    ".pca-btn-pdf{background:linear-gradient(135deg,#dc2626,#ef4444);color:#fff;box-shadow:0 2px 8px rgba(220,38,38,.3)}",
    ".pca-btn-pdf:hover{background:linear-gradient(135deg,#b91c1c,#dc2626)}",
    ".pca-btn svg{width:16px;height:16px}"
  ].join("\n");
  document.head.appendChild(s);
}

function createModal(labs, items, year, snackbarFn) {
  injectStyles();

  var existing = document.getElementById(MODAL_ID);
  if(existing) existing.remove();

  var overlay = document.createElement("div");
  overlay.id = MODAL_ID;

  var selectedLab = "__ALL__";

  // Build lab counts using .d (laboratorio) for the filter modal
  var labCounts = {};
  var totalCount = items.length;
  for(var i=0; i<items.length; i++){
    var lab = items[i].d || "Geral";
    labCounts[lab] = (labCounts[lab]||0) + 1;
  }
  var labNames = Object.keys(labCounts).sort();

  var html = '<div class="pca-modal-box">';
  // Header
  html += '<div class="pca-modal-header">';
  html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>';
  html += '<div><h2>Exportar Relat\u00f3rio PCA ' + year + '</h2>';
  html += '<span>Selecione o laborat\u00f3rio ou exporte todos de uma vez</span></div></div>';
  // Body
  html += '<div class="pca-modal-body">';
  html += '<div class="pca-section-title">Laborat\u00f3rio / Local</div>';
  html += '<div class="pca-lab-grid">';
  // "Todos" option
  html += '<div class="pca-lab-option all-option selected" data-lab="__ALL__">';
  html += '<div class="pca-radio"></div>';
  html += '<div class="pca-lab-info"><span class="pca-lab-name">\u2705 Todos os Laborat\u00f3rios</span></div>';
  html += '<span class="pca-lab-count">' + totalCount + ' itens</span></div>';
  // Each lab
  for(var li=0; li<labNames.length; li++){
    var ln = labNames[li];
    html += '<div class="pca-lab-option" data-lab="' + ln.replace(/"/g,"&quot;") + '">';
    html += '<div class="pca-radio"></div>';
    html += '<div class="pca-lab-info"><span class="pca-lab-name">' + ln + '</span></div>';
    html += '<span class="pca-lab-count">' + labCounts[ln] + ' itens</span></div>';
  }
  html += '</div></div>';
  // Footer
  html += '<div class="pca-modal-footer">';
  html += '<button class="pca-btn pca-btn-cancel" id="__pcaBtnCancel">Cancelar</button>';
  html += '<button class="pca-btn pca-btn-excel" id="__pcaBtnExcel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18M3 15h18"/></svg>Excel</button>';
  html += '<button class="pca-btn pca-btn-pdf" id="__pcaBtnPdf"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>PDF</button>';
  html += '</div></div>';

  overlay.innerHTML = html;
  document.body.appendChild(overlay);

  // Animate in
  requestAnimationFrame(function(){ overlay.classList.add("show"); });

  // Selection logic
  var options = overlay.querySelectorAll(".pca-lab-option");
  for(var oi=0; oi<options.length; oi++){
    options[oi].addEventListener("click", function(){
      for(var j=0; j<options.length; j++) options[j].classList.remove("selected");
      this.classList.add("selected");
      selectedLab = this.getAttribute("data-lab");
    });
  }

  function closeModal(){
    overlay.classList.remove("show");
    setTimeout(function(){ overlay.remove(); }, 300);
  }

  function getFilteredItems(){
    if(selectedLab === "__ALL__") return items;
    var filtered = [];
    for(var fi=0; fi<items.length; fi++){
      if((items[fi].d || "Geral") === selectedLab) filtered.push(items[fi]);
    }
    return filtered;
  }

  // Cancel
  document.getElementById("__pcaBtnCancel").addEventListener("click", closeModal);
  overlay.addEventListener("click", function(e){ if(e.target===overlay) closeModal(); });

  // Excel export
  document.getElementById("__pcaBtnExcel").addEventListener("click", function(){
    try{
      var fitems = getFilteredItems();
      if(fitems.length === 0){ alert("Nenhum item encontrado para este laborat\u00f3rio."); return; }
      doExcelExport(fitems, year, selectedLab);
      closeModal();
      if(snackbarFn) snackbarFn("Planilha Excel exportada com sucesso!", true);
    }catch(err){
      console.error("Excel export error:", err);
      if(snackbarFn) snackbarFn("Erro ao exportar Excel: "+err.message, false);
    }
  });

  // PDF export
  document.getElementById("__pcaBtnPdf").addEventListener("click", function(){
    try{
      var fitems = getFilteredItems();
      if(fitems.length === 0){ alert("Nenhum item encontrado para este laborat\u00f3rio."); return; }
      doPdfExport(fitems, year, selectedLab);
      closeModal();
      if(snackbarFn) snackbarFn("Relat\u00f3rio PDF exportado com sucesso!", true);
    }catch(err){
      console.error("PDF export error:", err);
      if(snackbarFn) snackbarFn("Erro ao exportar PDF: "+err.message, false);
    }
  });
}

// =====================================================
// EXCEL EXPORT — Abas por CATEGORIA (.f)
// Colunas: TIPO | CÓDIGO | ITEM | UNIDADE | QTDE | VALOR_UNIT | VALOR_TOTAL
// =====================================================
function doExcelExport(items, year, labFilter){
  // Group by CATEGORIA (.f)
  var catMap = {};
  for(var i=0; i<items.length; i++){
    var m = items[i];
    var cat = m.f || "Outros"; // m.f corresponds to categoria_item based on our inspection
    if(!catMap[cat]) catMap[cat] = [];
    catMap[cat].push(m);
  }

  var wb = XLSX.utils.book_new();
  var catNames = Object.keys(catMap).sort();

  for(var li=0; li<catNames.length; li++){
    var cName = catNames[li];
    var cItems = catMap[cName];
    var aoa = [["TIPO","C\u00d3DIGO","ITEM","UNIDADE","QTDE","VALOR_UNIT","VALOR_TOTAL"]];
    for(var j=0; j<cItems.length; j++){
      var sm = cItems[j];
      aoa.push([
        sm.r || "",       // .r = tipo
        sm.w || "",       // .w = codigo
        sm.x || "",       // .x = item (descrição)
        sm.y || "",       // .y = unidade
        sm.z || 0,        // .z = quantidade
        sm.Q || 0,        // .Q = valor_unitario
        sm.as || 0        // .as = valor_total
      ]);
    }
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    // Column widths
    ws["!cols"] = [
      {wch:24}, // TIPO
      {wch:16}, // CÓDIGO
      {wch:50}, // ITEM
      {wch:14}, // UNIDADE
      {wch:10}, // QTDE
      {wch:14}, // VALOR_UNIT
      {wch:14}  // VALOR_TOTAL
    ];
    // Sheet name max 31 chars, no special chars
    var tabName = cName.length > 31 ? cName.substring(0,31) : cName;
    tabName = tabName.replace(/[\[\]*?\/\\:]/g, "_");
    XLSX.utils.book_append_sheet(wb, ws, tabName);
  }

  var suffix = labFilter === "__ALL__" ? "_todos" : "_" + labFilter.replace(/[^a-zA-Z0-9\u00c0-\u00ff ]/g,"_").substring(0,30);
  var filename = "pca_" + year + suffix + ".xlsx";

  var bin = XLSX.write(wb, {bookType:"xlsx", type:"array"});
  var blob = new Blob([bin], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =====================================================
// PDF EXPORT — Seções por CATEGORIA (.f)
// Colunas: TIPO | CÓDIGO | ITEM | UNIDADE | QTDE | VALOR_UNIT | VALOR_TOTAL
// =====================================================
function doPdfExport(items, year, labFilter){
  // Group by CATEGORIA (.f)
  var catMap = {};
  for(var i=0; i<items.length; i++){
    var m = items[i];
    var cat = m.f || "Outros"; // m.f corresponds to categoria_item
    if(!catMap[cat]) catMap[cat] = [];
    catMap[cat].push(m);
  }

  var jsPDF2 = window.jspdf.jsPDF;
  var doc = new jsPDF2("l","mm","a4");
  var pageW = doc.internal.pageSize.getWidth();
  var pageH = doc.internal.pageSize.getHeight();

  // Title
  doc.setFont("Helvetica","bold");
  doc.setFontSize(16);
  doc.setTextColor(30,58,138);
  doc.text("Plano de Contrata\u00e7\u00f5es Anual (PCA) - ITPS " + year, 14, 18);

  // Subtitle
  doc.setFont("Helvetica","normal");
  doc.setFontSize(10);
  doc.setTextColor(100);
  var labLabel = labFilter === "__ALL__" ? "Todos os Laborat\u00f3rios" : labFilter;
  doc.text("Filtro: " + labLabel + "   |   Gerado em: " + new Date().toLocaleDateString("pt-BR"), 14, 24);

  // Summary bar
  var totalItens = items.length;
  var totalValor = 0;
  for(var tv=0; tv<items.length; tv++) totalValor += (items[tv].as || 0);
  var valorFmt = totalValor.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});

  doc.setFillColor(30,58,138);
  doc.rect(14, 28, pageW - 28, 12, "F");
  doc.setFont("Helvetica","bold");
  doc.setFontSize(10);
  doc.setTextColor(255,255,255);
  doc.text("Total de Itens: " + totalItens + "   |   Valor Total Planejado: " + valorFmt, 18, 36);

  var startY = 46;
  var catKeys = Object.keys(catMap).sort();

  for(var ps=0; ps<catKeys.length; ps++){
    var psName = catKeys[ps];
    var psItems = catMap[psName];

    if(ps > 0){ doc.addPage(); startY = 18; }

    // Category header
    doc.setFillColor(243,244,246);
    doc.rect(14, startY - 5, pageW - 28, 10, "F");
    doc.setFont("Helvetica","bold");
    doc.setFontSize(12);
    doc.setTextColor(30,58,138);
    doc.text("\ud83d\udcc1  " + psName, 18, startY + 1); // Folder icon for category
    startY += 10;

    // Build rows
    var rows = [];
    var subtotal = 0;
    for(var ri=0; ri<psItems.length; ri++){
      var rm = psItems[ri];
      var vu = rm.Q || 0;
      var vt = rm.as || 0;
      subtotal += vt;
      rows.push([
        rm.r || "",       // .r = tipo
        rm.w || "",       // .w = codigo
        rm.x || "",       // .x = item
        rm.y || "",       // .y = unidade
        String(rm.z || 0),
        vu.toLocaleString("pt-BR",{minimumFractionDigits:2}),
        vt.toLocaleString("pt-BR",{minimumFractionDigits:2})
      ]);
    }

    doc.autoTable({
      startY: startY,
      head: [["TIPO","C\u00d3DIGO","ITEM","UNIDADE","QTDE","VALOR UNIT.","VALOR TOTAL"]],
      body: rows,
      theme: "striped",
      headStyles: { fillColor:[30,58,138], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      styles: { fontSize:7, cellPadding:2 },
      columnStyles: {
        0: { cellWidth:28 },
        1: { cellWidth:22 },
        2: { cellWidth:110 },
        3: { cellWidth:20 },
        4: { cellWidth:14, halign:"right" },
        5: { cellWidth:26, halign:"right" },
        6: { cellWidth:26, halign:"right" }
      },
      didDrawPage: function(data){
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("ITPS - PCA " + year + "  |  P\u00e1gina " + doc.internal.getNumberOfPages(), pageW - 14, pageH - 8, {align:"right"});
      }
    });

    // Subtotal
    var afterY = doc.lastAutoTable.finalY + 5;
    doc.setFont("Helvetica","bold");
    doc.setFontSize(9);
    doc.setTextColor(31,41,55);
    doc.text("Subtotal " + psName + ": " + subtotal.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}) + "   (" + psItems.length + " itens)", 14, afterY);
  }

  var suffix = labFilter === "__ALL__" ? "_todos" : "_" + labFilter.replace(/[^a-zA-Z0-9\u00c0-\u00ff ]/g,"_").substring(0,30);
  doc.save("relatorio_pca_" + year + suffix + ".pdf");
}

// =====================================================
// PUBLIC API — Called from patched main.dart.js
// =====================================================
window.__pcaShowExportModal = function(items, year, contextObj, type_t){
  var snackbarFn = null;
  if(contextObj && type_t){
    snackbarFn = function(msg, success){
      try{
        var ctx = contextObj.Z(type_t);
        if(ctx && ctx.f && window.__pcaFlutterSnack){
          window.__pcaFlutterSnack(ctx, msg, success);
        }
      }catch(e){ console.log("Snackbar info:", e); }
    };
  }
  createModal({}, items, year, snackbarFn);
};

})();
