// Conservative text reading: only explicit dimension pairs near a lift/shaft label.
// Never infer wall thickness, scale or a clear opening from a bounding box.
export function toMm(value, unit = 'mm') {
  const raw=String(value ?? '').trim().replace(/[′’]/g,"'").replace(/[″“”]/g,'"');
  if(!raw) return null;
  if (unit==='ft-in') {
    const m=raw.match(/^(\d+(?:\.\d+)?)\s*(?:'|ft|feet)\s*(?:(\d+(?:\.\d+)?)\s*(?:"|in|inch(?:es)?)?)?$/i);
    if(m && Number(m[2]||0)<12) return Math.round(Number(m[1])*304.8+Number(m[2]||0)*25.4);
    if(/^\d+(?:\.\d+)?$/.test(raw)) return Math.round(Number(raw)*304.8);
    return null;
  }
  if(!/^\d+(?:\.\d+)?$/.test(raw)) return null;
  return Math.round(Number(raw)*({mm:1,cm:10,m:1000,ft:304.8,in:25.4}[unit]||1));
}
export function extractCandidates(text, page=1) {
  const clean=text.replace(/[×✕X]/g,'x').replace(/[′’]/g,"'").replace(/[″“”]/g,'"');
  const label=/\b(?:lift(?:\s+shaft)?|elevator(?:\s+shaft)?|shaft|hoistway)\b/gi;
  const result=[];
  for(const hit of clean.matchAll(label)) {
    const context=clean.slice(hit.index,hit.index+155);
    // Explicit imperial pair, including optional inches.
    const imperial=/(\d{1,2}(?:\.\d+)?\s*(?:'|ft)\s*(?:\d{1,2}(?:\.\d+)?\s*(?:"|in))?)\s*x\s*(\d{1,2}(?:\.\d+)?\s*(?:'|ft)\s*(?:\d{1,2}(?:\.\d+)?\s*(?:"|in))?)/ig;
    const metric=/(\d{1,5}(?:\.\d+)?)\s*(mm|cm|m)?\s*x\s*(\d{1,5}(?:\.\d+)?)\s*(mm|cm|m)\b/ig;
    for(const [regex,mode] of [[imperial,'ft-in'],[metric,'metric']]) {
      for(const match of context.matchAll(regex)) {
        const width=mode==='ft-in'?toMm(match[1],'ft-in'):toMm(match[1],match[2]||match[4]);
        const depth=mode==='ft-in'?toMm(match[2],'ft-in'):toMm(match[3],match[4]);
        if(width>=500&&width<=6000&&depth>=500&&depth<=6000&&!result.some(c=>c.width===width&&c.depth===depth&&c.page===page)) result.push({width,depth,page,evidence:context.trim().slice(0,200),basis:/\bclear\b/i.test(context)?'labelled clear':'unspecified'});
      }
    }
    // Unitless millimetres common in architectural drawings: show as an assumption.
    for(const match of context.matchAll(/\b(\d{4})\s*x\s*(\d{4})\b/g)) {
      const width=Number(match[1]),depth=Number(match[2]);
      if(width>=500&&width<=6000&&depth>=500&&depth<=6000&&!result.some(c=>c.width===width&&c.depth===depth&&c.page===page))result.push({width,depth,page,evidence:context.trim().slice(0,200),basis:'unit assumed mm'});
    }
  }
  return result;
}
export function validShaft(width, depth) {return Number.isInteger(width)&&Number.isInteger(depth)&&width>=500&&depth>=500&&width<=6000&&depth<=6000;}
