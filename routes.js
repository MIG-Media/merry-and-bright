/* Merry & Bright — route calculation engine */
const MerryBrightRoutes = (() => {
  'use strict';
  const MAX_STOPS = 20;
  function point(p) {
    if (!p || typeof p.lat !== 'number' || typeof p.lng !== 'number' || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || Math.abs(p.lat)>90 || Math.abs(p.lng)>180) throw new Error('Invalid coordinates.');
    return p;
  }
  function distanceMiles(a,b) {
    point(a); point(b);
    const rad = n => n*Math.PI/180;
    const h = Math.sin(rad(b.lat-a.lat)/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;
    return 3958.7613*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
  }
  function uniqueStops(stops) {
    if (!Array.isArray(stops)) throw new Error('Stops must be an array.');
    const seen = new Set();
    return stops.filter(s => {point(s); if(typeof s.id !== 'string' || !s.id.trim()) throw new Error('Missing display ID.'); if(seen.has(s.id)) return false; seen.add(s.id); return true;});
  }
  function routeMiles(start,stops,roundTrip=false) {
    point(start); let last=start, miles=0;
    for(const s of stops){miles+=distanceMiles(last,s);last=s;}
    return miles+(roundTrip?distanceMiles(last,start):0);
  }
  function optimize(start,stops,roundTrip=false) {
    point(start); const remaining=uniqueStops(stops); if(remaining.length>MAX_STOPS) throw new Error('Maximum 20 displays per route.');
    let last=start; const ordered=[];
    while(remaining.length){let best=0; for(let i=1;i<remaining.length;i++) if(distanceMiles(last,remaining[i])<distanceMiles(last,remaining[best])) best=i; last=remaining.splice(best,1)[0]; ordered.push(last);}
    let improved=true;
    while(improved){improved=false; let baseline=routeMiles(start,ordered,roundTrip); outer: for(let i=0;i<ordered.length-1;i++) for(let j=i+1;j<ordered.length;j++){const candidate=[...ordered.slice(0,i),...ordered.slice(i,j+1).reverse(),...ordered.slice(j+1)]; if(routeMiles(start,candidate,roundTrip)<baseline-1e-8){ordered.splice(0,ordered.length,...candidate); improved=true;break outer;}}}
    return ordered;
  }
  function estimate(start,stops,{roundTrip=false,speedMph=25,viewMinutes=2,roadFactor=1.3}={}) {
    if(![speedMph,viewMinutes,roadFactor].every(Number.isFinite)||speedMph<=0||viewMinutes<0||roadFactor<1) throw new Error('Invalid estimate settings.');
    const straightLineMiles=routeMiles(start,stops,roundTrip), estimatedMiles=straightLineMiles*roadFactor, drivingMinutes=estimatedMiles/speedMph*60, viewingMinutes=stops.length*viewMinutes;
    return {straightLineMiles,estimatedMiles,drivingMinutes,viewingMinutes,totalMinutes:drivingMinutes+viewingMinutes};
  }
  return Object.freeze({MAX_STOPS,distanceMiles,uniqueStops,routeMiles,optimize,estimate});
})();
