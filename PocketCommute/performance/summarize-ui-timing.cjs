// Usage: node performance/summarize-ui-timing.cjs performance/results/YOUR-RAW-FILE.json
const fs=require('node:fs');
if(!process.argv[2])throw Error('Provide an exported raw JSON file.');
const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
if(data.measurement!=='JS-handler-to-layout-effect'||!Array.isArray(data.rows))throw Error('Unexpected measurement format.');
const seen=new Set();
for(const row of data.rows){
 if(!['PT03-pickup','PT03-destination','PT04-confirmation'].includes(row.test))throw Error('Unknown test type.');
 if(row.session!==data.session||seen.has(row.trialId)||!Number.isFinite(row.elapsedMs)||row.elapsedMs<0||!['success','failure'].includes(row.status))throw Error('Invalid or duplicate measurement row.');
 if((row.status==='success')!==(row.reason==='committed'))throw Error('Outcome/reason mismatch.');
 seen.add(row.trialId);
}
for(const test of ['PT03-pickup','PT03-destination','PT04-confirmation']){
 const attempts=data.rows.filter(r=>r.test===test),valid=attempts.filter(r=>r.status==='success'),times=valid.map(r=>r.elapsedMs);
 console.log(JSON.stringify({test,attempts:attempts.length,valid:valid.length,failures:attempts.length-valid.length,
 successRate:attempts.length?valid.length/attempts.length:null,meanMs:times.length?times.reduce((a,b)=>a+b,0)/times.length:null,
 minimumMs:times.length?Math.min(...times):null,maximumMs:times.length?Math.max(...times):null,
 targetReached:valid.length>=10}));
}
