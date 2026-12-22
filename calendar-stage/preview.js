/* Test harness only. Production season.js does not use simulated dates. */
function dateKey32_(date) {
  return date.toISOString().slice(0, 10);
}

function seasonDates32_(year) {
  if (!Number.isInteger(year) || year < 2000 || year > 9998) {
    throw new Error("Invalid Christmas season.");
  }
  const nov1 = new Date(Date.UTC(year, 10, 1));
  // Fourth Thursday in November (US Thanksgiving).
  const thanksgiving = new Date(Date.UTC(year, 10, 1 + (4 - nov1.getUTCDay() + 7) % 7 + 21));
  const day = 86400000;
  const submissionsOpen = new Date(thanksgiving.getTime() - 5 * day);
  const mapOpen = new Date(thanksgiving.getTime() + 2 * day);

  const jan1 = new Date(Date.UTC(year + 1, 0, 1));
  // First Monday strictly AFTER January 1. Exclusive closing boundary.
  const offset = (1 - jan1.getUTCDay() + 7) % 7 || 7;
  const close = new Date(jan1.getTime() + offset * day);

  return {
    season: String(year),
    submissionsOpenDate: dateKey32_(submissionsOpen),
    mapOpenDate: dateKey32_(mapOpen),
    closeDate: dateKey32_(close)
  };
}

function calendarForDay32_(today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(today))) {
    throw new Error("Invalid calendar date.");
  }
  const parsed = new Date(today + "T00:00:00Z");
  if (isNaN(parsed.getTime()) || dateKey32_(parsed) !== today) {
    throw new Error("Invalid calendar date.");
  }
  const year = parsed.getUTCFullYear();
  const upcoming = seasonDates32_(year);
  // Roll over at the submission opening, not midnight on New Year's Day.
  const current = today >= upcoming.submissionsOpenDate
    ? upcoming : seasonDates32_(year - 1);
  const following = seasonDates32_(Number(current.season) + 1);
  const mapOpen = today >= current.mapOpenDate && today < current.closeDate;
  const submissionsOpen = today >= current.submissionsOpenDate && today < current.closeDate;
  const phase = mapOpen ? "OPEN" : submissionsOpen ? "PRESEASON" : "OFFSEASON";
  const next = today < current.mapOpenDate ? current : following;
  return {
    today: today,
    season: current.season,
    phase: phase,
    submissionsOpen: submissionsOpen,
    mapOpen: mapOpen,
    submissionsOpenDate: current.submissionsOpenDate,
    mapOpenDate: current.mapOpenDate,
    closeDate: current.closeDate,
    nextSubmissionsOpenDate: today < current.submissionsOpenDate ? current.submissionsOpenDate : following.submissionsOpenDate,
    nextMapOpenDate: next.mapOpenDate,
    statsSeason: phase === "PRESEASON" ? String(Number(current.season) - 1) : current.season
  };
}


const select = document.getElementById("preview-date");
const previewNote = document.getElementById("preview-note");
const STAGING_API = "https://script.google.com/macros/s/AKfycbyDElk3iWn-inWJmALGAc1olZgtTs9jZNYcqTMFBfHbEtZdmBwlFP8WEYMiu-Bw6bCtZA/exec";
function previewNow() {
  return ["actual","maintenance","manual"].includes(select.value) ? new Date() : new Date(select.value);
}
async function readStaging(action) {
  const c=new AbortController();const timer=setTimeout(()=>c.abort(),20000);
  try {
    const r=await fetch(STAGING_API+"?action="+action,{signal:c.signal,credentials:"omit",redirect:"follow"});
    if(!r.ok)throw Error("Staging unavailable");
    const data=await r.json();if(!data.success)throw Error("Staging unavailable");return data;
  }finally{clearTimeout(timer);}
}
function mockCalendar() { return calendarForDay32_(MerryBrightSeason.easternParts(previewNow()).day); }
const api={
  getStatus:async()=>{
    if(select.value==="actual")return readStaging("status");
    const c=mockCalendar();
    if(select.value==="manual") return {success:true,season:"2026",maintenance:false,seasonOpen:true,submissionsOpen:true,calendar:null};
    return {success:true,season:c.season,maintenance:select.value==="maintenance",seasonOpen:c.mapOpen,submissionsOpen:c.submissionsOpen,calendar:c};
  },
  getStats:async()=>{
    if(select.value==="actual")return readStaging("stats");
    const c=mockCalendar();
    return {success:true,season:select.value==="manual"?"2026":c.statsSeason,displays:c.statsSeason==="2027"?4:28,cheers:c.statsSeason==="2027"?2:67,visits:c.statsSeason==="2027"?1:105};
  }
};
function previewNavigate(kind){
  if(kind==="gallery"){location.href="../gallery.html";return;}
  if(select.value!=="actual"){previewNote.textContent="Simulation only: map and submission links are not opened. Choose current dates to test the actual staging pages.";return;}
  location.href=kind==="map"?"../map-staging.html":"../submit-staging.html";
}
const controller=MerryBrightSeason.start({api,now:previewNow,stage:true});
select.addEventListener("change",()=>{
  previewNote.textContent=select.value==="actual"?"Current dates: staging backend, staging counters only.":"Simulated dates and sample counters. No database writes.";
  controller.refresh({newMessage:true});
});
document.getElementById("another-message").addEventListener("click",()=>controller.refresh({newMessage:true}));
