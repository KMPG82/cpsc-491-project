// Controlled recorder checks, NOT physical-device performance measurements.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const ts=require('typescript');
const req=require('node:module').createRequire(path.join(process.env.PT02_RENDERER_DIR||'/private/tmp/pocketcommute-pt02-renderer','package.json'));
const React=req('react'),{create,act}=req('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
async function check(dev, flag="1") {
 let clock=0,api,instance;const logs=[],timers=new Set(),exports={};
 const context={exports,require:()=>React,__DEV__:dev,process:{env:{EXPO_PUBLIC_RIDESHARE_UI_TIMING:flag}},performance:{now:()=>clock},Date,
 console:{info:x=>logs.push(JSON.parse(x.slice('POCKETCOMMUTE_UI '.length)))},setTimeout:fn=>{timers.add(fn);return fn},clearTimeout:fn=>timers.delete(fn)};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/hooks/useUiCommitTiming.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);
 function Probe({value=null,ready=false}){api=exports.useUiCommitTiming('PT03-pickup',value,ready);return null}
 await act(async()=>{instance=create(React.createElement(Probe))});
 const token={};api.begin(token);clock=12;
 await act(async()=>instance.update(React.createElement(Probe,{value:{},ready:true})));assert.equal(logs.length,0);
 await act(async()=>instance.update(React.createElement(Probe,{value:token,ready:false})));assert.equal(logs.length,0);
 await act(async()=>instance.update(React.createElement(Probe,{value:token,ready:true})));
 if(dev && flag === "1"){assert.equal(logs[0].elapsedMs,12);assert.equal(logs[0].status,'success')}
 api.begin({});api.begin({});api.begin({});api.fail('edited');api.begin({});clock=5012;for(const fn of [...timers])fn();api.begin({});
 await act(async()=>instance.unmount());
 if(dev && flag === "1"){assert.deepEqual(logs.map(x=>x.reason),['committed','overlap','overlap','edited','timeout','unmounted']);assert.equal(new Set(logs.map(x=>x.trialId)).size,6);assert.equal(JSON.parse(context.pocketCommuteUiTiming.dump()).rows.length,6)}
 else{assert.equal(logs.length,0);assert.equal(context.pocketCommuteUiTiming,undefined)}
 assert.equal(timers.size,0);
}
(async()=>{await check(true);await check(false);await check(true,"0");console.log('Recorder checks passed: exact state, unrelated commit, overlap, edit, timeout, unmount, export, production disabled. Controlled clock values are NOT latency results.')})().catch(e=>{console.error(e);process.exitCode=1});
