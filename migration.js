import {DAYS} from './model.js';
import {PROFILES,CATS,ensureActivity,validateActivity,cutoffFor} from './activity.js';
// Import a one-time compact baseline from the URL fragment, never from the server.
export function mergeHistory(state, encoded){
 if(state.historySeed)return false;
 if(typeof encoded!=='string'||encoded.length>20000||!/^[-_A-Za-z0-9]+$/.test(encoded))throw Error('Invalid history link');
 const p=JSON.parse(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')));
 if(p.v!==1||!Array.isArray(p.a)||!p.m||!p.b)throw Error('Invalid history');
 const incoming={activities:[],monthlyBase:{}};
 for(const person of PROFILES){
  incoming.monthlyBase[person]=JSON.parse(JSON.stringify(p.m));
  for(const [type,date,parts] of p.a){
   incoming.activities.push({id:'notes-'+person+'-'+type+'-'+date,person,type,date,parts,created:0});
  }
 }
 if(!validateActivity(incoming))throw Error('Invalid records');
 const copy=JSON.parse(JSON.stringify(state));ensureActivity(copy);
 for(const person of PROFILES)for(const [month,base] of Object.entries(incoming.monthlyBase[person])){
  if(!copy.monthlyBase[person][month])copy.monthlyBase[person][month]=base;
 }
 for(const row of incoming.activities){
  const match=copy.activities.find(a=>a.person===row.person&&a.type===row.type&&a.date===row.date);
  if(match){
   match.parts=[...new Set([...match.parts,...row.parts])];
   if(cutoffFor(copy.monthlyBase[row.person][row.date.slice(0,7)],row.type)>=row.date)delete match.extraToBase;
  }else copy.activities.push(row);
 }
 for(const day of DAYS)for(const e of copy.plan[day]){
  const b=p.b[e.id];if(!e.base&&b&&PROFILES.every(person=>Array.isArray(b[person])&&b[person].length<=6&&b[person].every(n=>Number.isInteger(n)&&n>=0&&n<=999)))e.base=b;
 }
 copy.historySeed=1;
 Object.assign(state,copy);return true;
}
