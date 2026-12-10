// Controlled lifecycle/schema checks only. Never launches any installed app.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const {validate,summarize}=require('./summarize-handoff.cjs');
const compile=p=>ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/utilities',p),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
async function scenario(dev,flag,outcomes){
 let time=0;const exports={},logs=[],calls=[];
 const context={exports,__DEV__:dev,process:{env:{EXPO_PUBLIC_RIDESHARE_HANDOFF_TIMING:flag}},Date,performance:{now:()=>time},console:{info:x=>logs.push(x)}};
 vm.runInNewContext(compile('handoffTiming.ts'),context);
 const utility={exports:{},require:name=>{assert.equal(name,'expo-linking');return {openURL:async url=>{calls.push(url);time+=calls.length===1?7:11;if(outcomes[calls.length-1]==='rejected')throw Error('sensitive error must not be logged')}}}};
 vm.runInNewContext(compile('rideshare.ts'),utility);
 const timing=exports.beginHandoff('Uber');
 if(dev&&flag==='1')validate(JSON.parse(context.pocketCommuteHandoffTiming.dump()));
 let rejected=false;try{await utility.exports.openRideApp({app:'native-fixture',web:'web-fixture'},timing)}catch{rejected=true;timing?.internalFailure()}
 assert.equal(rejected,outcomes.length===2&&outcomes[1]==='rejected');assert.deepEqual(calls,outcomes.length===1?['native-fixture']:['native-fixture','web-fixture']);
 if(dev&&flag==='1'){
 const d=validate(JSON.parse(context.pocketCommuteHandoffTiming.dump())),r=d.rows[0];assert.equal(r.nativeDurationMs,7);assert.equal(r.fallbackDurationMs,outcomes.length===2?11:null);assert.equal(r.nativeStatus,outcomes[0]);assert.equal(logs.length,1);assert(!JSON.stringify(d).includes('fixture'));
 const s=summarize(d)[0];assert.equal(s.nativeResolutionRate,outcomes[0]==='resolved'?1:0);
 const guard=exports.beginHandoff('Lyft');guard.guarded();validate(JSON.parse(context.pocketCommuteHandoffTiming.dump()));
 const pending=exports.beginHandoff('Lyft');validate(JSON.parse(context.pocketCommuteHandoffTiming.dump()));pending.nativeSettled('rejected');pending.fallbackStarted();validate(JSON.parse(context.pocketCommuteHandoffTiming.dump()));pending.fallbackSettled('resolved');validate(JSON.parse(context.pocketCommuteHandoffTiming.dump()));
 const duplicate=JSON.parse(context.pocketCommuteHandoffTiming.dump());duplicate.rows.push(duplicate.rows[0]);assert.throws(()=>validate(duplicate));
 }else{assert.equal(timing,undefined);assert.equal(context.pocketCommuteHandoffTiming,undefined);assert.equal(logs.length,0)}
}
(async()=>{await scenario(true,'1',['resolved']);await scenario(true,'1',['rejected','resolved']);await scenario(true,'1',['rejected','rejected']);await scenario(false,'1',['resolved']);await scenario(true,'0',['resolved']);console.log('PT-05 controlled checks passed: native resolve/reject, fallback resolve/reject, propagated errors, guarded/pending records, duplicate rejection, production and flag-off disabled. No device timings collected.');})().catch(e=>{console.error(e);process.exitCode=1});
