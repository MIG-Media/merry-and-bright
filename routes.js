/* Merry & Bright — route calculation engine */
const MerryBrightRoutes = (() => {
  'use strict';
  const MAX_STOPS = 20;
  const MAX_NAV_STOPS = 4;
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
  // Select a varied, nearby route within the same approximate time model
  // used by the route preview. The result is a suggestion, not a road-time guarantee.
  function surprise(start,stops,targetMinutes,{random=Math.random}={}) {
    point(start);
    if (!Number.isFinite(targetMinutes) || targetMinutes<=0) throw new Error('Invalid adventure length.');
    if (typeof random !== 'function') throw new Error('Invalid random source.');
    const remaining=uniqueStops(stops);
    const selected=[];
    let last=start;
    while (remaining.length && selected.length<MAX_STOPS) {
      const spent=estimate(start,selected).totalMinutes;
      const choices=remaining.map((stop,index)=>{
        const leg=estimate(last,[stop]);
        return {index,stop,distance:leg.straightLineMiles,minutes:spent+leg.totalMinutes};
      }).filter(c=>c.minutes<=targetMinutes)
        .sort((a,b)=>a.distance-b.distance);
      if (!choices.length) break;
      // A little variety without taking large detours merely for randomness.
      const nearby=choices.slice(0,3).filter(c=>c.distance<=choices[0].distance+1);
      const draw=random();
      if (!Number.isFinite(draw) || draw<0 || draw>=1) throw new Error('Invalid random value.');
      const pick=nearby[Math.floor(draw*nearby.length)];
      selected.push(pick.stop);
      remaining.splice(pick.index,1);
      last=pick.stop;
    }
    const ordered=optimize(start,selected);
    // Protect the selected budget even at floating-point rounding boundaries.
    while (ordered.length && estimate(start,ordered).totalMinutes>targetMinutes) ordered.pop();
    return ordered;
  }
  // Four destinations = three intermediate waypoints and one final stop.
  function segments(stops) {
    const ordered = uniqueStops(stops);
    if (ordered.length > MAX_STOPS) throw new Error('Maximum 20 displays per route.');
    const result = [];
    for (let i=0;i<ordered.length;i+=MAX_NAV_STOPS) result.push(ordered.slice(i,i+MAX_NAV_STOPS));
    return result;
  }
  function navigationUrl(stops) {
    const ordered = uniqueStops(stops);
    if (!ordered.length || ordered.length > MAX_NAV_STOPS) throw new Error('Select 1 to 4 navigation stops.');
    const coordinates = p => p.lat + ',' + p.lng;
    const url = new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api','1');
    // Omit origin so Maps uses the device's location, not an estimate fallback.
    url.searchParams.set('destination',coordinates(ordered[ordered.length-1]));
    if (ordered.length > 1) url.searchParams.set('waypoints',ordered.slice(0,-1).map(coordinates).join('|'));
    url.searchParams.set('travelmode','driving');
    url.searchParams.set('dir_action','navigate');
    return url.toString();
  }
  return Object.freeze({MAX_STOPS,MAX_NAV_STOPS,distanceMiles,uniqueStops,routeMiles,optimize,estimate,surprise,segments,navigationUrl});
})();
