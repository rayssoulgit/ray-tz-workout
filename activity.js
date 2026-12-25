import {DAYS,dayDate,addDays} from './model.js';
export const CATS=[{id:'move',name:'日常活动',example:'步行 · 骑行 · 跑步',icon:'👟',color:'#4E8064'},{id:'sport',name:'专项运动',example:'游泳 · 羽毛球',icon:'≋',color:'#487FA8'},{id:'strength',name:'力量训练',example:'腿 · 胸 · 背',icon:'◈',color:'#B2834D'}];
export const PARTS={Legs:'腿',Push:'胸',Pull:'背'};
export const PROFILES=['Ray','TZ'];
export function ensureActivity(s){s.activities??=[];s.monthlyBase??={Ray:{},TZ:{}};for(const p of PROFILES)s.monthlyBase[p]??={};return s}
export function cutoffFor(base,type){return base?.throughByType?base.throughByType[type]:base?.through}
export function hasPerson(s,p){return s.records.some(r=>r[p]?.reps?.some(n=>n!==''&&n!=null))}
export function activityEntries(s,p){
 const rows=s.activities.filter(a=>a.person===p).map(a=>({...a,parts:[...(a.parts||[])],detailIds:[]}));
 // Strength is counted as one training day per person; combine all selected parts.
 const strength=new Map();
 const combine=a=>{let row=strength.get(a.date);if(!row){row={person:p,type:'strength',date:a.date,parts:[],detailIds:[],quickIds:[],created:0,extraToBase:false};strength.set(a.date,row)}row.parts=[...new Set([...row.parts,...(a.parts||[])])];row.detailIds.push(...(a.detailIds||[]));if(a.id)row.quickIds.push(a.id);row.created=Math.max(row.created,a.created||0);row.extraToBase=row.extraToBase||!!a.extraToBase};
 for(const a of rows.filter(a=>a.type==='strength'))combine(a);
 for(const x of s.sessions.filter(s=>hasPerson(s,p)))combine({date:x.date,parts:[x.day],detailIds:[x.id],created:x.created});
 return [...rows.filter(a=>a.type!=='strength'),...strength.values()].sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)
}
export function addActivity(s,p,type,date,parts=[],id=crypto.randomUUID(),created=Date.now()){
 ensureActivity(s);
 if(type==='strength'){const old=s.activities.find(a=>a.person===p&&a.type===type&&a.date===date);if(old){old.parts=[...new Set([...old.parts,...parts])];return old}}
 const a={id,person:p,type,date,parts,created};s.activities.push(a);return a
}
export function countMonth(s,p,m){const base=s.monthlyBase[p]?.[m];const out={move:0,sport:0,strength:0};if(base){for(const c of CATS)if(cutoffFor(base,c.id))out[c.id]=base.counts[c.id]||0}for(const a of activityEntries(s,p))if(a.date.startsWith(m)&&(!cutoffFor(base,a.type)||a.date>cutoffFor(base,a.type)||a.extraToBase))out[a.type]++;return out}
export function personalRecommend(s,p,today=dayDate()){const strength=activityEntries(s,p).filter(a=>a.type==='strength'),last=strength[0];if(!last)return{day:'Legs',date:today,rest:false};const lastPart=strength.find(a=>a.parts.length)?.parts.at(-1)||'Pull';const date=addDays(last.date,2);return{day:DAYS[(DAYS.indexOf(lastPart)+1)%3],date,rest:today<date}}
export function validateActivity(s){return (!s.activities||Array.isArray(s.activities)&&s.activities.every(a=>a&&typeof a.id==='string'&&PROFILES.includes(a.person)&&CATS.some(c=>c.id===a.type)&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&Array.isArray(a.parts)&&a.parts.every(x=>DAYS.includes(x))&&Number.isFinite(a.created)))&&(!s.monthlyBase||PROFILES.every(p=>!s.monthlyBase[p]||Object.entries(s.monthlyBase[p]).every(([m,v])=>/^\d{4}-\d{2}$/.test(m)&&v?.through?.startsWith(m)&&CATS.every(c=>Number.isInteger(v.counts?.[c.id])&&v.counts[c.id]>=0))))}

// Use local calendar dates, Monday-first; no UTC date conversion.
export function calendarDays(m){const [y,n]=m.split('-').map(Number),first=new Date(y,n-1,1,12),offset=(first.getDay()+6)%7,len=new Date(y,n,0,12).getDate();return [...Array(offset).fill(null),...Array.from({length:len},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))]}
export function shiftMonth(m,delta){const [y,n]=m.split('-').map(Number);return dayDate(new Date(y,n-1+delta,1,12)).slice(0,7)}
// New quick records are explicit additional sessions, even inside historical summary ranges.
export function quickAdd(s,p,type,date,parts=[],id=crypto.randomUUID(),created=Date.now()){
 if((type==='strength'||type==='move')&&activityEntries(s,p).some(a=>a.type===type&&a.date===date))return null;
 const a=addActivity(s,p,type,date,parts,id,created);a.extraToBase=true;return a
}
export function applyMonthlyBase(s,p,m,through,counts){
 s.monthlyBase[p][m]={through,counts};
 for(const a of s.activities)if(a.person===p&&a.date.startsWith(m)&&a.date<=through)delete a.extraToBase
}

// Count distinct known dates, never estimate the dates behind old aggregate-only records.
export function activeDays(s,p,m){
 const entries=activityEntries(s,p).filter(a=>a.date.startsWith(m)),base=s.monthlyBase[p]?.[m];
 const days=new Set(entries.map(a=>a.date)).size;
 const incomplete=CATS.some(c=>{const cutoff=cutoffFor(base,c.id);return cutoff&&(base.counts[c.id]||0)>entries.filter(a=>a.type===c.id&&a.date<=cutoff&&!a.extraToBase).length});
 return{days,incomplete};
}
