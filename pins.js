// Merry & Bright | Shared public labels and original map symbols
const MerryBrightPins = (() => {
  "use strict";
  const cream = "#fff5d7", gold = "#ffda79";
  function bulbs(white) {
    return '<path d="M3 14Q22 25 41 14" fill="none" stroke="#fff2c4" stroke-width="2"/>' +
      [16,19,20,19,16].map((y,i) => {
        const color = white ? cream : ["#ff6867","#72f497",gold,"#79bdff","#ff9e53"][i];
        return `<g transform="translate(${7+i*7.5} ${y})"><path d="M0 -1v4" stroke="#f2ce80" stroke-width="2"/><ellipse cy="6" rx="3.15" ry="4.8" fill="${color}"/><ellipse cx="-1" cy="4.8" rx=".8" ry="1.4" fill="#fff"/></g>`;
      }).join("");
  }
  // First match wins. Only fixed artwork is inserted as HTML.
  const types = [
    ["Synchronized music", "Musical Light Show", '<path fill="#ffda79" d="M16 13l17-4v18a5 4 0 1 1-3-3.7V15l-11 2.5V30a5 4 0 1 1-3-3.7Z"/>'],
    ["Drive-through display","Drive-Through Display",'<g fill="#ffda79"><rect x="9" y="25" width="5" height="9" rx="2"/><rect x="30" y="25" width="5" height="9" rx="2"/><path d="M7 24Q7 21 10 20L13 13Q14 11 17 11H27Q30 11 31 13L34 20Q37 21 37 24V28Q37 30 34 30H10Q7 30 7 28Z"/></g><path fill="#164439" d="M13 20L16 14H28L31 20Z"/><path d="M19 26H25" stroke="#164439" stroke-width="2.4"/><g fill="#fff" stroke="#875621" stroke-width=".8"><circle cx="12.5" cy="25" r="2.5"/><circle cx="31.5" cy="25" r="2.5"/></g>'],
    ["Walk-through display","Walk-Through Display",'<circle cx="25" cy="11" r="3.5"/><path d="M12 22l4-6 6 1 4 5 6 1M22 17l-3 8 6 4 2 6M19 25l-3 6-6 3" stroke="#ffda79" stroke-width="3.5" fill="none"/>'],
    ["Animated displays","Animated Lights",'<path fill="#ffda79" d="M19 8Q21 21 32 23Q21 25 19 36Q17 25 6 23Q17 21 19 8Z"/><path d="M31 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>'],
    ["Inflatables","Christmas Inflatables",'<circle cx="22" cy="27" r="9"/><circle cx="22" cy="15" r="6.6"/><path d="M15 21h14m-4 1 3 6" stroke="#ef5451" stroke-width="3"/><path d="M14 10h16m-12-2h8" stroke="#ffda79" stroke-width="3"/><g fill="#153835"><circle cx="20" cy="14" r="1"/><circle cx="24" cy="14" r="1"/><circle cx="22" cy="27" r="1.4"/><circle cx="22" cy="32" r="1.4"/></g><path d="M22 16l6 1-6 2Z" fill="#ed7927"/>'],
    ["Nativity scene","Nativity Scene",'<path d="M22 5l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z" fill="#ffda79"/><path d="M8 23l14-8 14 8M12 22v10m20-10v10M17 32l10-8m-10 0 10 8" stroke="#ffe5a5" stroke-width="2.6" fill="none"/><circle cx="22" cy="23" r="3"/>'],
    ["Multicolored lights","Multicolored Lights",bulbs(false)],
    ["Classic white lights","Classic White Lights",bulbs(true)],
    ["","Christmas Display",'<path fill="#a0e4bb" d="M22 8l9 12h-4l8 11H9l8-11h-4Z"/><path stroke="#ffda79" stroke-width="3" d="M22 31v4"/><circle cx="22" cy="9" r="3" fill="#ffda79"/>']
  ];
  function identify(row) {
    const raw = Array.isArray(row.features) ? row.features : String(row.features || "").split(/[|,]/);
    const features = raw.map(s => String(s).trim().toLowerCase());
    const matches = types.filter(([key]) => key && features.includes(key.toLowerCase()));
    const primary = matches[0] || types[types.length-1];
    return {kind:primary[0], name:primary[1], extra:matches.slice(1).map(t=>t[0])};
  }
  function icon(kind, visited=false) {
    const type = types.find(t => t[0]===kind) || types[types.length-1];
    const art = visited ? '<path d="M12 22l7 7 14-16" stroke="white" fill="none" stroke-width="4"/>' : type[2];
    return `<svg width="44" height="52" viewBox="0 0 44 52" aria-hidden="true" fill="${cream}" stroke-linecap="round" stroke-linejoin="round"><path d="M22 50C17 43 1.5 36 1.5 22a20.5 20.5 0 1 1 41 0C42.5 36 27 43 22 50Z" fill="${visited?"#52616a":"#164439"}" stroke="${visited?"#ecf3f4":"#ebc984"}" stroke-width="2.5"/>${art}</svg>`;
  }
  function legend() {
    return types.map(([key,title])=>'<span>'+icon(key)+title+'</span>').join("")+'<span>'+icon("",true)+'Visited</span>';
  }
  return Object.freeze({identify,icon,legend});
})();
