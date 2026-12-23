/* Merry & Bright — seasonal homepage | MiG Media */
const MerryBrightSeason = (() => {
  "use strict";
  const DAY = 86400000;
  const eastern = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hourCycle: "h23"
  });
  const dayMessages = [
    "One more sleep until Christmas!",
    "Get the milk and cookies ready!",
    "The elves are wrapping things up!",
    "Don't forget the carrots for the reindeer!",
    "Santa's checking his list one last time.",
    "The most wonderful night of the year."
  ];
  const eveningMessages = [
    "Santa's on his way!",
    "Do you hear sleigh bells?",
    "'Twas the night before Christmas...",
    "All is calm, all is bright."
  ];
  function easternParts(now) {
    const p = Object.fromEntries(eastern.formatToParts(now).map(x => [x.type, x.value]));
    return {day: p.year + "-" + p.month + "-" + p.day, hour: Number(p.hour)};
  }
  function parseDay(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN;
    const t = Date.parse(s + "T00:00:00Z");
    return Number.isFinite(t) && new Date(t).toISOString().slice(0,10) === s ? t : NaN;
  }
  function daysBetween(from, to) {
    return Math.round((parseDay(to) - parseDay(from)) / DAY);
  }
  function prettyDate(s) {
    return new Intl.DateTimeFormat("en-US", {timeZone:"UTC", month:"long",day:"numeric",year:"numeric"}).format(new Date(parseDay(s)));
  }
  function validCalendar(c) {
    return c && ["OPEN","PRESEASON","OFFSEASON"].includes(c.phase) &&
      [c.today,c.mapOpenDate,c.closeDate,c.nextMapOpenDate,c.submissionsOpenDate].every(s=>Number.isFinite(parseDay(s)));
  }
  function messageModel(status, now) {
    const c = status.calendar;
    const device = easternParts(now);
    if (!validCalendar(c)) return {type:"manual",tagline:"Discover the Christmas magic around you."};
    const date = c.today;
    const monthDay = date.slice(5);
    if (!status.seasonOpen) {
      const days = daysBetween(date,c.nextMapOpenDate);
      if (!Number.isFinite(days) || days < 0) return {type:"manual",tagline:"Discover the Christmas magic around you."};
      return {
        type:c.phase === "PRESEASON" ? "preseason":"offseason",
        tagline:c.phase === "PRESEASON" ? "Help us light up the community!" : "Thank you for making our community a little brighter!",
        days, label:days === 1 ? "Day Until the Lights Return" : "Days Until the Lights Return",
        dateText:"See you " + prettyDate(c.nextMapOpenDate) + "!",
        note:c.phase === "PRESEASON" ? (status.submissionsOpen ? "Share your display now. The map opens soon." : "The lights return soon.") : "The lights may be taking a break, but the Christmas magic will return."
      };
    }
    if (monthDay === "12-24") {
      const night = device.day === date && device.hour >= 18;
      return {type:night?"eve-night":"eve-day",date,pool:night?eveningMessages:dayMessages};
    }
    if (monthDay >= "12-25" && monthDay <= "12-30") return {type:"greeting",tagline:"Merry Christmas!"};
    if (monthDay === "12-31" || monthDay === "01-01") return {type:"greeting",tagline:"Happy New Year!"};
    if (monthDay.startsWith("01-")) return {type:"greeting",tagline:"Enjoy one last Christmas adventure!"};
    const days = daysBetween(date, date.slice(0,4)+"-12-25");
    return {type:"countdown",tagline: days > 0 ? days + (days === 1 ? " Day Until Christmas!" : " Days Until Christmas!") : "Discover the Christmas magic around you."};
  }
  function pick(pool, previous, random) {
    const choices = pool.filter(s => s !== previous);
    const available = choices.length ? choices : pool;
    return available[Math.floor(random()*available.length)];
  }
  function start(options = {}) {
    const api = options.api || MerryBrightAPI;
    const now = options.now || (() => new Date());
    const random = options.random || Math.random;
    const stage = options.stage === true;
    const $ = id => document.getElementById(id);
    const tagline = document.querySelector(".hero .tagline");
    const gallery = [...document.querySelectorAll(".actions .action")].find(el=>el.textContent.includes("Christmas From Home"));
    const map = [...document.querySelectorAll(".actions .action")].find(el=>el.textContent.includes("Explore the Lights"));
    const submit = [...document.querySelectorAll(".actions .action")].find(el=>el.textContent.includes("Share a Display"));
    const community = document.querySelector(".community h2");
    const notice = $("message");
    if (!tagline || !gallery || !map || !submit || !notice || !$("season") || !community ||
        !$("display-count") || !$("cheer-count") || !$("visit-count")) {
      throw new Error("Homepage layout is not compatible with the seasonal calendar.");
    }
    const original = {tagline:tagline.textContent.trim(), community:community.textContent.trim()};
    const galleryDescription = gallery.querySelector(".action-description");
    const originalGallery = galleryDescription && galleryDescription.textContent.trim();

    const style = document.createElement("style");
    style.textContent = `
      @font-face{font-family:"Merry Bright Seasonal";src:url("season-font.woff?v=32c") format("woff");font-weight:700;font-style:italic;font-display:swap}
      .mb-season-control[hidden], .mb-season-return[hidden] {display:none!important}
      .mb-season-return{margin:18px auto 0;max-width:520px;padding:15px 12px;border-top:1px solid #354653;text-align:center;color:#f5ecd9}
      .mb-season-number{font:italic 700 clamp(56px,12vw,78px)/1.05 "Merry Bright Seasonal",Georgia,serif;color:#e8c98e;font-variant-numeric:lining-nums tabular-nums;text-shadow:0 2px 16px #d9bd8322}
      .mb-season-label{font:italic 700 clamp(25px,5.5vw,32px)/1.15 "Merry Bright Seasonal",Georgia,serif;margin:5px 0;color:#f0d7a5}
      .mb-season-date,.mb-season-note{font-size:13px;color:#b8c8d3;margin:7px 0}
      .hero .tagline.mb-season-greeting{font:italic 700 clamp(28px,6.2vw,39px)/1.16 "Merry Bright Seasonal",Georgia,serif;color:#f0d7a5;font-variant-numeric:lining-nums;text-shadow:0 2px 14px #d9bd8322;max-width:650px;margin-left:auto;margin-right:auto}
    `;
    document.head.appendChild(style);
    const panel = document.createElement("div"); panel.className="mb-season-return";panel.hidden=true;
    const number=document.createElement("div");number.className="mb-season-number";
    const label=document.createElement("div");label.className="mb-season-label";
    const date=document.createElement("p");date.className="mb-season-date";
    const note=document.createElement("p");note.className="mb-season-note";
    panel.append(number,label,date,note);
    tagline.insertAdjacentElement("afterend",panel);
    map.classList.add("mb-season-control");submit.classList.add("mb-season-control");
    let status=null, sequence=0, lastAttemptDay="", lastGreetingKey="", lastGreeting="";
    function message(text) {notice.textContent=text;notice.hidden=!text;}
    function setCount(id,value) {
      const n=Number(value);$(id).textContent=value != null && Number.isFinite(n)&&n>=0?n.toLocaleString("en-US"):"—";
    }
    function hideActions(){map.hidden=true;submit.hidden=true;}
    function setActions(s) {
      map.hidden=Boolean(s.maintenance)||!s.seasonOpen;
      submit.hidden=Boolean(s.maintenance)||!(s.submissionsOpen ?? s.seasonOpen);
    }
    function renderGreeting(forceRandom=false) {
      if (!status || status.maintenance) return;
      const model=messageModel(status,now());
      panel.hidden=model.days===undefined;
      tagline.classList.toggle("mb-season-greeting",model.type!=="manual");
      if (model.pool) {
        const key=model.date+":"+model.type;
        if (forceRandom || key!==lastGreetingKey) {
          let previous = lastGreeting;
          try {previous=sessionStorage.getItem((stage?"mbSeasonStage32_":"merryBrightEveGreeting_")+key)||previous;}catch(_){}
          lastGreeting=pick(model.pool,previous,random);
          lastGreetingKey=key;
          try {sessionStorage.setItem((stage?"mbSeasonStage32_":"merryBrightEveGreeting_")+key,lastGreeting);}catch(_){}
        }
        tagline.textContent=lastGreeting;
      } else {
        lastGreetingKey="";
        tagline.textContent=model.type==="manual"?original.tagline:model.tagline;
      }
      if (!panel.hidden) {
        number.textContent=String(model.days);label.textContent=model.label;
        date.textContent=model.dateText;note.textContent=model.note;
      }
      if (galleryDescription) galleryDescription.textContent=status.seasonOpen?originalGallery:"A little Christmas magic, all year long.";
    }
    async function refresh({newMessage=false}={}) {
      const id=++sequence;
      lastAttemptDay=easternParts(now()).day;
      status=null; hideActions();
      setCount("display-count",null);setCount("cheer-count",null);setCount("visit-count",null);
      panel.hidden=true;tagline.textContent=original.tagline;tagline.classList.remove("mb-season-greeting");
      message("Connecting to Merry & Bright...");
      try {
        const s=await api.getStatus();
        if(id!==sequence)return;
        if (!s || s.success===false || typeof s.seasonOpen!=="boolean") throw Error("Invalid status");
        status=s;
        $("season").textContent="Christmas "+String(s.season||"");
        setActions(s);
        if(s.maintenance){
          message("We're getting ready to spread some Christmas cheer! Please check back soon.");
          community.textContent=original.community;
          if(galleryDescription)galleryDescription.textContent=originalGallery;
          return;
        }
        renderGreeting(newMessage);
        if(!s.seasonOpen && !validCalendar(s.calendar)){
          message("Thank you for celebrating with us! We'll see you next Christmas season.");
          community.textContent=original.community;
          return;
        }
        message("");
        const stats=await api.getStats();
        if(id!==sequence)return;
        if (!stats || stats.success===false) throw Error("Stats unavailable");
        setCount("display-count",stats.displays);setCount("cheer-count",stats.cheers);setCount("visit-count",stats.visits);
        community.textContent=s.seasonOpen?original.community:"Our "+String(stats.season || s.calendar?.statsSeason || s.season)+" Christmas season";
      } catch (_) {
        if(id!==sequence)return;
        if(!status){hideActions();community.textContent=original.community;message("Merry & Bright is temporarily unavailable. Please check back soon.");}
        else message("Community totals are temporarily unavailable. Please check back soon.");
      }
    }
    function tick() {
      if(document.visibilityState!=="visible")return;
      const day=easternParts(now()).day;
      if(day!==lastAttemptDay){refresh();return;}
      if(status)renderGreeting();
    }
    if(!stage){
      setInterval(tick,30000);
      document.addEventListener("visibilitychange",tick);
      window.addEventListener("focus",tick);
      window.addEventListener("pageshow",event=>{if(event.persisted)refresh({newMessage:true});});
    }
    refresh({newMessage:true});
    return {refresh,tick};
  }
  return Object.freeze({start,easternParts,daysBetween,messageModel,pick});
})();
