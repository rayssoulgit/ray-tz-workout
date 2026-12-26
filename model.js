export const KEY='ray-tz-workout-v01';
export const DAYS=['Legs','Push','Pull'];
export const NAMES={Legs:'下肢',Push:'推力',Pull:'拉力'};
export const initialPlan={
Legs:[
{id:'squat',name:'慢速 / 负重深蹲',sets:3,target:'12–15 次',tip:'脚掌稳定，臀部下坐，膝盖沿脚尖方向。徒手可下降 3 秒、底部停顿 1 秒；掌握后再逐步加重。',query:'slow bodyweight squat exercise'},
{id:'lunge',name:'后撤箭步蹲',sets:3,target:'每侧 8–12 次',tip:'向后迈步，前脚踩稳，控制下降再站起。每组记录单侧次数；前后箭步蹲可以轮换。',query:'reverse lunge bodyweight'},
{id:'rdl',name:'单腿罗马尼亚硬拉',sets:3,target:'每侧 8–12 次',tip:'先扶墙，支撑腿微屈，臀部向后推，躯干随髋部前倾，骨盆保持水平，以臀部和大腿后侧发力起身。每组记录单侧次数。',query:'bodyweight single leg Romanian deadlift supported'},
{id:'bridge',name:'单腿臀桥',sets:3,target:'每侧 12–15 次',tip:'仰卧屈膝，一脚踩地，另一腿抬起。收紧臀部抬髋，避免腰部过度拱起；可与跪姿挺胯轮换。',query:'single leg glute bridge'},
{id:'calf',name:'提踵',sets:3,target:'15–25 次',tip:'扶稳支撑物，缓慢抬起脚跟并控制下降。从双腿开始，逐渐过渡到单腿。',query:'standing calf raise exercise'}],
Push:[
{id:'pushup',name:'常规俯卧撑',sets:3,target:'按个人能力',tip:'身体保持直线，双手略宽于肩，肘部自然斜向后，控制下降，保留 1–3 次余力。',query:'standard push up proper form'},
{id:'decline',name:'下斜俯卧撑',sets:2,target:'6–12 次',tip:'双脚放在稳固低台上，保持核心稳定。若难以控制，可降低高度或换常规俯卧撑。',query:'decline push up feet elevated'},
{id:'bottle-lateral',name:'水瓶侧平举',sets:2,target:'12–15 次',tip:'双手各握一瓶等重的水，垂在身体两侧。手肘微弯，双臂向两侧略偏前抬至肩高，再缓慢放下。保持肩膀放松，不耸肩、不甩动。',query:'water bottle lateral raise'},
{id:'bottle-front',name:'水瓶前平举',sets:2,target:'10–15 次',tip:'双手各握一瓶等重的水，放在大腿前方。收紧腹部，手肘微弯，双臂向前抬至肩高，再缓慢放下。避免后仰借力，必要时减少水量。',query:'water bottle front raise'},
{id:'incline',name:'上斜俯卧撑',sets:2,target:'8–15 次',tip:'双手撑在稳定台面上，身体保持直线。作为较容易的收尾动作。',query:'incline push up hands elevated'}],
Pull:[
{id:'pullup',name:'辅助引体向上',sets:3,target:'按个人能力',tip:'互相辅助，避免摆动，逐渐减少辅助。可记录辅助程度，保持动作质量。',query:'partner assisted pull up tutorial'},
{id:'row',name:'斜身划船',sets:3,target:'8–12 次',tip:'使用稳固低杠，身体保持直线，胸口向杠靠近，肩胛向后收。身体越水平越难；先确认小区器械适合水平拉。',query:'inverted bodyweight row low bar'},
{id:'pulldown',name:'坐姿下拉',sets:2,target:'10–15 次',tip:'坐稳，手肘向下拉，控制回程，不借助身体惯性。',query:'seated lat pulldown exercise'},
{id:'facepull',name:'弹力带面拉',sets:2,target:'15–20 次',tip:'弹力带固定在稳定锚点，向面部两侧拉，手肘打开，缓慢还原。没有弹力带时可暂时跳过。',query:'resistance band face pull exercise'}]};
export function dayDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function addDays(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dayDate(d)}
export function fresh(){return {version:1,plan:JSON.parse(JSON.stringify(initialPlan)),sessions:[],drafts:{},rest:90,setControls:1,bottlePlan:1}}
export function lastSession(s){return [...s.sessions].sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)[0]}
export function recommend(s,today=dayDate()){const last=lastSession(s);if(!last)return {day:'Legs',date:today,rest:false};const date=addDays(last.date,2);return {day:DAYS[(DAYS.indexOf(last.day)+1)%3],date,rest:today<date}}
export function latest(s,id,person){for(const ses of [...s.sessions].sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)){const r=ses.records.find(x=>x.id===id);if(r&&r[person]?.reps.some(x=>x!==''&&x!=null))return r[person]}return null}
export function total(reps){return reps.reduce((n,x)=>n+(Number(x)||0),0)}
export function validate(s){return !!(s&&s.version===1&&s.plan&&DAYS.every(d=>Array.isArray(s.plan[d])&&s.plan[d].every(e=>typeof e.id==='string'&&typeof e.name==='string'&&Number.isInteger(e.sets)&&e.sets>=1&&e.sets<=6&&typeof e.target==='string'&&typeof e.tip==='string'))&&Array.isArray(s.sessions)&&s.sessions.every(x=>typeof x.id==='string'&&DAYS.includes(x.day)&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Array.isArray(x.records)&&x.records.every(r=>typeof r.name==='string'&&typeof r.id==='string'&&['Ray','TZ'].every(p=>r[p]&&Array.isArray(r[p].reps)&&r[p].reps.every(n=>n===''||(Number.isInteger(Number(n))&&Number(n)>=0&&Number(n)<=999)))))&&s.drafts&&typeof s.drafts==='object'&&Number.isFinite(s.rest)&&s.rest>=15&&s.rest<=600)}
export function newDraft(plan){return Object.fromEntries(plan.map(e=>[e.id,Object.fromEntries(['Ray','TZ'].map(p=>[p,{reps:Array(e.sets).fill(''),load:''}]))]))}
export function recordsFor(plan,draft){return plan.map(e=>({id:e.id,name:e.name,...Object.fromEntries(['Ray','TZ'].map(p=>[p,{reps:Array.from({length:setCount(e,draft[e.id])},(_,i)=>draft[e.id]?.[p]?.reps[i]??''),load:draft[e.id]?.[p]?.load??''}]))})).filter(r=>['Ray','TZ'].some(p=>r[p].reps.some(n=>n!=='')))}

// The storage key stays unchanged; only standard two-set defaults migrate.
export function migrate(s){if(!s.setControls){for(const e of s.plan.Legs)if(['bridge','calf'].includes(e.id)&&e.sets===2)e.sets=3;s.setControls=1}
 if(!s.bottlePlan){
  const push=s.plan.Push;
  const index=push.findIndex(e=>e.id==='pike');
  const additions=initialPlan.Push.filter(e=>e.id.startsWith('bottle-')&&!push.some(x=>x.id===e.id||x.name===e.name));
  push.splice(index<0?push.length:index,index<0?0:1,...additions.map(e=>({...e})));
  s.bottlePlan=1;
 }
 return s
}
export function setCount(e,d){return Math.max(e.sets,...['Ray','TZ'].map(p=>d?.[p]?.reps?.length||0))}
export function normalizeExerciseDraft(e,d){d??=newDraft([e])[e.id];const n=setCount(e,d);for(const p of ['Ray','TZ']){d[p]??={reps:[],load:''};d[p].reps=Array.from({length:n},(_,i)=>d[p].reps[i]??'')}return d}
export function changeSets(e,d,delta){const n=setCount(e,d);if(delta===1&&n<6){for(const p of ['Ray','TZ'])d[p].reps.push('');return true}if(delta===-1&&n>e.sets&&['Ray','TZ'].every(p=>d[p].reps[n-1]==='')){for(const p of ['Ray','TZ'])d[p].reps.pop();return true}return false}
