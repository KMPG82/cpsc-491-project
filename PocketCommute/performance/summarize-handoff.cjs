const fs=require('node:fs');
function validate(data){
 if(data.measurement!=='handler-to-link-settlement'||data.schemaVersion!==1||data.externalReadiness!=='unmeasured'||typeof data.session!=='string'||!Array.isArray(data.rows))throw Error('Invalid PT-05 envelope');
 const ids=new Set(),keys=['session','trialId','provider','status','nativeStatus','nativeDurationMs','fallbackStatus','fallbackDurationMs','totalDurationMs'].sort();
 for(const r of data.rows){
  if(JSON.stringify(Object.keys(r).sort())!==JSON.stringify(keys)||r.session!==data.session||typeof r.trialId!=='string'||ids.has(r.trialId)||!['Uber','Lyft'].includes(r.provider))throw Error('Invalid or duplicate trial');ids.add(r.trialId);
  if(!['pending','resolved','rejected','not-attempted'].includes(r.nativeStatus)||!['pending','resolved','rejected','not-attempted'].includes(r.fallbackStatus))throw Error('Invalid stage status');
  for(const k of ['nativeDurationMs','fallbackDurationMs','totalDurationMs'])if(r[k]!==null&&(!Number.isFinite(r[k])||r[k]<0))throw Error('Invalid duration');
  const states={
   'native-resolved':['resolved','not-attempted'], 'web-resolved':['rejected','resolved'],
   'web-rejected':['rejected','rejected'],guarded:['not-attempted','not-attempted']};
  if(states[r.status]){
   if(r.nativeStatus!==states[r.status][0]||r.fallbackStatus!==states[r.status][1]||r.totalDurationMs===null)throw Error('Invalid completed outcome');
   if((r.status==='guarded')!==(r.nativeDurationMs===null))throw Error('Missing native duration');
   if(r.status.startsWith('web-')!==(r.fallbackDurationMs!==null))throw Error('Invalid fallback duration');
  }else if(r.status==='pending'){
   if(r.totalDurationMs!==null||!['pending','rejected'].includes(r.nativeStatus)||!['not-attempted','pending'].includes(r.fallbackStatus)||r.fallbackDurationMs!==null)throw Error('Invalid pending trial');
   if((r.nativeStatus==='rejected')!==(r.nativeDurationMs!==null))throw Error('Invalid native pending duration');
  }else if(r.status==='internal-failure'){if(r.totalDurationMs===null)throw Error('Missing failure duration');}else throw Error('Unknown outcome');
  if(r.totalDurationMs!==null&&(r.nativeDurationMs>r.totalDurationMs||r.fallbackDurationMs>r.totalDurationMs))throw Error('Inconsistent durations');
 }
 return data;
}
const stats=values=>values.length?{n:values.length,averageMs:values.reduce((a,b)=>a+b,0)/values.length,minimumMs:Math.min(...values),maximumMs:Math.max(...values)}:null;
function summarize(data){validate(data);return ['Uber','Lyft'].map(provider=>{
 const r=data.rows.filter(x=>x.provider===provider),settled=r.filter(x=>['resolved','rejected'].includes(x.nativeStatus)),fallback=r.filter(x=>['resolved','rejected'].includes(x.fallbackStatus));
 return {provider,recordedAttempts:r.length,pending:r.filter(x=>x.status==='pending').length,guarded:r.filter(x=>x.status==='guarded').length,internalFailures:r.filter(x=>x.status==='internal-failure').length,
 nativeResolved:stats(settled.filter(x=>x.nativeStatus==='resolved').map(x=>x.nativeDurationMs)),nativeRejected:stats(settled.filter(x=>x.nativeStatus==='rejected').map(x=>x.nativeDurationMs)),
 nativeResolutionRate:settled.length?settled.filter(x=>x.nativeStatus==='resolved').length/settled.length:null,
 fallbackResolved:stats(fallback.filter(x=>x.fallbackStatus==='resolved').map(x=>x.fallbackDurationMs)),fallbackRejected:stats(fallback.filter(x=>x.fallbackStatus==='rejected').map(x=>x.fallbackDurationMs)),
 fallbackResolutionRate:fallback.length?fallback.filter(x=>x.fallbackStatus==='resolved').length/fallback.length:null,externalReadiness:'unmeasured'};
 });}
module.exports={validate,summarize};
if(require.main===module){if(!process.argv[2])throw Error('Provide a PT-05 export file');for(const s of summarize(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))))console.log(JSON.stringify(s));}
