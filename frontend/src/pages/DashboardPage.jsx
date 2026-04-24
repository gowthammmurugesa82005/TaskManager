import { useState, useEffect, useCallback, useMemo, useRef } from "react";

/* ── FONTS ── */
const FL = document.createElement("link");
FL.rel = "stylesheet";
FL.href = "https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap";
document.head.appendChild(FL);

/* ── THEME ── */
const T = {
  font: "'Sora',sans-serif", mono: "'JetBrains Mono',monospace",
  bg: "#07090f", surface: "#0c0f18", card: "#111520",
  border: "#1c2235", borderLight: "#242d45",
  accent: "#4f8ef7", accentDim: "#4f8ef710",
  success: "#10d9a0", successDim: "#10d9a010",
  warning: "#f59e0b", warningDim: "#f59e0b10",
  danger: "#f43f5e", dangerDim: "#f43f5e10",
  purple: "#a78bfa", purpleDim: "#a78bfa10",
  gold: "#fbbf24", goldDim: "#fbbf2410",
  cyan: "#22d3ee", cyanDim: "#22d3ee10",
  textPrimary: "#eaecf4", textSecondary: "#5e6a8a", textMuted: "#2d3550",
  radius: "10px", radiusSm: "7px", radiusLg: "14px", radiusXl: "18px",
};

/* ── ROLES ── */
const ROLE_LABEL = { ADMIN: "Team Leader", MANAGER: "Manager", MEMBER: "Member" };
const ROLE_COLOR = { ADMIN: T.gold, MANAGER: T.accent, MEMBER: T.success };

/* ── PERMISSIONS ── */
const PERMISSIONS = {
  ADMIN: ["task:create","task:read","task:update","task:delete","task:assign","member:view","member:manage","audit:view","announcement:create","proof:verify","team:rate","subtask:create"],
  MANAGER: ["task:create","task:read","task:assign","member:view","audit:view","announcement:create","team:manage","team:rate","complaint:view","leader:swap","warning:send","org:settings"],
  MEMBER: ["task:read","task:update:own","complaint:raise","proof:submit"],
};
function can(user, perm) {
  const p = PERMISSIONS[user.role] || [];
  return p.includes(perm);
}

/* ── ORGS ── */
const ORGS = {
  "org-abc": { id: "org-abc", name: "Nexus Technologies", plan: "Enterprise", color: T.accent },
};

/* ── SEED STATE ── */
const initUsers = () => ({
  u1: { id:"u1", name:"Gowtham", email:"gowtham@nexus.io", role:"ADMIN", orgId:"org-abc", avatar:"GK", color:"#4f8ef7", teamId:"team-1" },
  u2: { id:"u2", name:"Priya",   email:"priya@nexus.io",   role:"MEMBER", orgId:"org-abc", avatar:"PS", color:"#a78bfa", teamId:"team-1" },
  u3: { id:"u3", name:"Rajan",   email:"rajan@nexus.io",   role:"MANAGER", orgId:"org-abc", avatar:"RS", color:"#10d9a0", teamId:null },
  u4: { id:"u4", name:"Divya",   email:"divya@nexus.io",   role:"MEMBER", orgId:"org-abc", avatar:"DM", color:"#f59e0b", teamId:"team-1" },
  u5: { id:"u5", name:"Karthik", email:"karthik@nexus.io", role:"ADMIN", orgId:"org-abc", avatar:"KR", color:"#22d3ee", teamId:"team-2" },
  u6: { id:"u6", name:"Meena",   email:"meena@nexus.io",   role:"MEMBER", orgId:"org-abc", avatar:"MN", color:"#f43f5e", teamId:"team-2" },
});

const initTeams = () => [
  { id:"team-1", name:"Alpha Squad", leaderId:"u1", memberIds:["u2","u4"], orgId:"org-abc" },
  { id:"team-2", name:"Beta Core",   leaderId:"u5", memberIds:["u6"],       orgId:"org-abc" },
];

const now = new Date();
const fi = d => d.toISOString();
const dl = n => { const d=new Date(now); d.setDate(d.getDate()+n); return d.toISOString().split("T")[0]; };
const da = n => { const d=new Date(now); d.setDate(d.getDate()-n); return fi(d); };

const initTasks = () => [
  { id:"t1", title:"Redesign onboarding flow", desc:"Update UX with new brand guidelines.", status:"IN_PROGRESS", priority:"HIGH", orgId:"org-abc", assignedToTeamId:"team-1", createdBy:"u3", dueDate:dl(5), createdAt:da(8), updatedAt:da(3), tags:["design","ux"], proofRequired:true, proof:null, proofVerified:false, leaderReported:false },
  { id:"t2", title:"Fix auth token refresh bug", desc:"JWT refresh fails after 24h on mobile.", status:"TODO", priority:"CRITICAL", orgId:"org-abc", assignedToTeamId:"team-1", createdBy:"u3", dueDate:dl(-1), createdAt:da(3), updatedAt:da(3), tags:["bug","backend"], proofRequired:true, proof:null, proofVerified:false, leaderReported:false },
  { id:"t3", title:"Write API documentation",   desc:"Document all v2 endpoints with OpenAPI.", status:"DONE", priority:"MEDIUM", orgId:"org-abc", assignedToTeamId:"team-1", createdBy:"u3", dueDate:dl(-3), createdAt:da(13), updatedAt:da(1), tags:["docs"], proofRequired:true, proof:{type:"link",value:"https://docs.example.com",note:"All endpoints covered",submittedBy:"u2",submittedAt:da(2)}, proofVerified:true, leaderReported:true },
  { id:"t4", title:"Set up CI/CD pipeline",     desc:"GitHub Actions automated deployments.", status:"TODO", priority:"HIGH", orgId:"org-abc", assignedToTeamId:"team-2", createdBy:"u3", dueDate:dl(7), createdAt:da(5), updatedAt:da(5), tags:["devops"], proofRequired:true, proof:null, proofVerified:false, leaderReported:false },
  { id:"t5", title:"Mobile app beta testing",   desc:"Coordinate beta testers and collect feedback.", status:"IN_PROGRESS", priority:"MEDIUM", orgId:"org-abc", assignedToTeamId:"team-2", createdBy:"u3", dueDate:dl(10), createdAt:da(4), updatedAt:da(1), tags:["mobile","qa"], proofRequired:false, proof:null, proofVerified:false, leaderReported:false },
];

const initSubtasks = () => ({
  t1:[
    { id:"st1", taskId:"t1", title:"Wireframes", assignedTo:"u2", status:"DONE", proof:{type:"link",value:"https://figma.com/xyz",note:"",submittedBy:"u2",submittedAt:da(3)}, proofVerified:true, rejections:0, startedAt:da(5), completedAt:da(3) },
    { id:"st2", taskId:"t1", title:"Component build", assignedTo:"u4", status:"IN_PROGRESS", proof:null, proofVerified:false, rejections:1, startedAt:da(4), completedAt:null },
  ],
  t2:[
    { id:"st3", taskId:"t2", title:"Root cause analysis", assignedTo:"u2", status:"TODO", proof:null, proofVerified:false, rejections:0, startedAt:null, completedAt:null },
  ],
});

const initAudit = () => [
  { id:"a1", action:"task:created",       detail:"Redesign onboarding flow", by:"Rajan",   ts:da(8) },
  { id:"a2", action:"proof:verified",     detail:"Write API documentation",  by:"Gowtham", ts:da(1) },
  { id:"a3", action:"task:leader_done",   detail:"Write API documentation",  by:"Gowtham", ts:da(1) },
];

const initAnn = () => [
  { id:"an1", title:"Q2 Planning Kickoff", body:"Q2 planning scheduled for April 30th. All team leaders prepare OKRs.", createdBy:"u3", ts:da(2), pinned:true,  type:"info" },
  { id:"an2", title:"Security Policy Update", body:"Updated password policy is now active. Enable 2FA by May 1st.", createdBy:"u3", ts:da(5), pinned:false, type:"warning" },
  { id:"an3", title:"Welcome Divya!", body:"Please welcome Divya to the engineering team! She leads mobile QA.", createdBy:"u1", ts:da(7), pinned:false, type:"success" },
];

/* chat channels: group + DMs + custom groups */
const initChannels = () => ({
  "ch_general": { id:"ch_general", name:"General", type:"group", memberIds:["u1","u2","u3","u4","u5","u6"], createdBy:"u3", messages:[
    { id:"m1", userId:"u3", text:"CI/CD pipeline on track for next week!", ts:da(1), reactions:{"👍":["u1","u2"]}, edited:false, deleted:false, replyTo:null },
    { id:"m2", userId:"u1", text:"Security audit next week — rotate all API keys.", ts:da(0.5), reactions:{"✅":["u2","u3"]}, edited:false, deleted:false, replyTo:null },
  ]},
});

const initComplaints = () => [
  { id:"cp1", raisedBy:"u2", againstLeader:"u1", teamId:"team-1", subject:"Unfair task distribution", detail:"Tasks are always given to the same members without rotation.", ts:da(3), status:"OPEN", managerNote:"", votesSent:false, votes:{} },
];

const initCompliments = () => [
  { id:"comp1", teamId:"team-1", grantedBy:"u3", reason:"Exceptional delivery in Sprint 4 — all tasks on time.", month:"2025-04", points:92, ts:da(5) },
];

const initWarnings = () => [];
const initSwaps = () => [];

/* ── MEMBER STATS (for auto-rating) ── */
const initMemberStats = () => ({
  u1:{ tasksDone:15, onTimeDone:14, rejections:1, responseTimes:[30,45,20,15,60], manualRatings:[] },
  u2:{ tasksDone:12, onTimeDone:10, rejections:3, responseTimes:[60,90,45,30],    manualRatings:[{score:4,note:"Good work",by:"u1",ts:da(2)}] },
  u4:{ tasksDone:8,  onTimeDone:6,  rejections:5, responseTimes:[120,90,60],      manualRatings:[] },
  u5:{ tasksDone:10, onTimeDone:9,  rejections:2, responseTimes:[40,35,55],       manualRatings:[] },
  u6:{ tasksDone:5,  onTimeDone:4,  rejections:2, responseTimes:[80,70,90],       manualRatings:[] },
});

function calcAutoRating(stats) {
  if (!stats) return 0;
  const onTimeScore = stats.tasksDone ? (stats.onTimeDone / stats.tasksDone) * 35 : 0;
  const rejScore    = Math.max(0, 25 - stats.rejections * 3);
  const avgResp     = stats.responseTimes.length ? stats.responseTimes.reduce((a,b)=>a+b,0)/stats.responseTimes.length : 120;
  const respScore   = Math.max(0, 25 - (avgResp / 120) * 25);
  const manualAvg   = stats.manualRatings.length ? stats.manualRatings.reduce((s,r)=>s+r.score,0)/stats.manualRatings.length : 3;
  const manualScore = (manualAvg / 5) * 15;
  return Math.round(onTimeScore + rejScore + respScore + manualScore);
}

function calcTeamRating(team, memberStats) {
  const ids = [team.leaderId, ...team.memberIds];
  const scores = ids.map(id => calcAutoRating(memberStats[id])).filter(Boolean);
  return scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
}

/* ── TIME UTILS ── */
function timeAgo(ts) {
  const d = (Date.now() - new Date(ts).getTime()) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d/60)}m ago`;
  if (d < 86400) return `${Math.floor(d/3600)}h ago`;
  return `${Math.floor(d/86400)}d ago`;
}

/* ══════════════════════════════════
   PRIMITIVES
══════════════════════════════════ */
function Av({u, size=30}) {
  if (!u) return <div style={{width:size,height:size,borderRadius:"50%",background:T.border}}/>;
  return <div style={{width:size,height:size,borderRadius:"50%",background:u.color+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.34,fontWeight:700,color:u.color,flexShrink:0,border:`1.5px solid ${u.color}35`,fontFamily:T.font}}>{u.avatar}</div>;
}
function Badge({label,color,bg,size="sm"}) {
  const fs = size==="xs"?8:size==="sm"?10:12;
  const px = size==="xs"?"2px 5px":size==="sm"?"3px 8px":"4px 12px";
  return <span style={{fontSize:fs,fontWeight:700,padding:px,borderRadius:99,background:bg||(color+"18"),color,border:`1px solid ${color}28`,letterSpacing:"0.04em",textTransform:"uppercase",whiteSpace:"nowrap",fontFamily:T.font}}>{label}</span>;
}
function Btn({children,onClick,variant="primary",size="md",disabled,style:ex={}}) {
  const pad = size==="sm"?"6px 13px":size==="xs"?"4px 9px":"9px 20px";
  const fs  = size==="sm"?11:size==="xs"?10:13;
  const vs={
    primary: {background:T.accent,   color:"#fff",       border:"none",          boxShadow:`0 4px 14px ${T.accent}40`},
    ghost:   {background:"transparent",color:T.textSecondary,border:`1px solid ${T.border}`},
    danger:  {background:T.danger+"15",color:T.danger,   border:`1px solid ${T.danger}28`},
    success: {background:T.success+"15",color:T.success, border:`1px solid ${T.success}28`},
    warning: {background:T.warning+"15",color:T.warning, border:`1px solid ${T.warning}28`},
    purple:  {background:T.purple+"15",color:T.purple,   border:`1px solid ${T.purple}28`},
    gold:    {background:T.gold+"15",  color:T.gold,     border:`1px solid ${T.gold}28`},
  };
  return <button disabled={disabled} onClick={disabled?undefined:onClick} style={{padding:pad,borderRadius:T.radiusSm,cursor:disabled?"not-allowed":"pointer",fontWeight:700,fontSize:fs,fontFamily:T.font,transition:"all 0.15s",display:"inline-flex",alignItems:"center",gap:5,opacity:disabled?0.45:1,...vs[variant],...ex}}>{children}</button>;
}
function ProgressBar({value,color=T.accent,h=5}) {
  return <div style={{background:T.border,borderRadius:99,height:h,overflow:"hidden"}}><div style={{width:`${Math.min(100,Math.max(0,value))}%`,height:"100%",background:color,borderRadius:99,transition:"width 0.5s"}}/></div>;
}
function Card({children,style:ex={},onClick,glow}) {
  return <div onClick={onClick} style={{background:T.card,border:`1px solid ${glow?glow+"40":T.border}`,borderRadius:T.radiusLg,padding:"18px 20px",boxShadow:glow?`0 0 20px ${glow}12`:"none",...ex}}>{children}</div>;
}
function STitle({children,action,sub}) {
  return <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
    <div>
      <div style={{fontSize:11,fontWeight:700,color:T.textMuted,letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:T.font}}>{children}</div>
      {sub&&<div style={{fontSize:10,color:T.textMuted,fontFamily:T.font,marginTop:2}}>{sub}</div>}
    </div>
    {action}
  </div>;
}
function Stars({value, max=5, size=13, onChange}) {
  const filled = Math.round((value/100)*max);
  return <div style={{display:"flex",gap:2}}>
    {Array.from({length:max}).map((_,i)=>(
      <span key={i} onClick={()=>onChange&&onChange(Math.round(((i+1)/max)*100))} style={{fontSize:size,color:i<filled?T.gold:T.border,cursor:onChange?"pointer":"default"}} >★</span>
    ))}
  </div>;
}

/* ── INPUT STYLES ── */
const IS = {width:"100%",padding:"9px 12px",background:T.bg,border:`1px solid ${T.border}`,borderRadius:T.radiusSm,fontSize:12,fontFamily:T.font,color:T.textPrimary,outline:"none",boxSizing:"border-box"};
const LS = {fontSize:10,fontWeight:700,color:T.textMuted,letterSpacing:"0.08em",textTransform:"uppercase",display:"block",marginBottom:5,fontFamily:T.font};

/* ── MODAL WRAPPER ── */
function Modal({title,onClose,children,width=520,icon}) {
  return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.82)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:3000,padding:20,backdropFilter:"blur(10px)"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{background:T.surface,borderRadius:T.radiusXl,width:"100%",maxWidth:width,maxHeight:"88vh",overflow:"auto",border:`1px solid ${T.borderLight}`,boxShadow:"0 40px 80px rgba(0,0,0,0.8)"}}>
      <div style={{padding:"18px 22px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:T.card}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {icon&&<span style={{fontSize:20}}>{icon}</span>}
          <h2 style={{margin:0,fontSize:15,fontWeight:700,color:T.textPrimary,fontFamily:T.font}}>{title}</h2>
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:T.textSecondary,fontSize:20,lineHeight:1,padding:"2px 6px",borderRadius:T.radiusSm}}>✕</button>
      </div>
      <div style={{padding:"20px 22px"}}>{children}</div>
    </div>
  </div>;
}

/* ══════════════════════════════════
   MAIN APP STATE
══════════════════════════════════ */
export default function App() {
  /* ── persistent state ── */
  const [users,    setUsers]    = useState(initUsers);
  const [teams,    setTeams]    = useState(initTeams);
  const [tasks,    setTasks]    = useState(initTasks);
  const [subtasks, setSubtasks] = useState(initSubtasks);
  const [channels, setChannels] = useState(initChannels);
  const [ann,      setAnn]      = useState(initAnn);
  const [audit,    setAudit]    = useState(initAudit);
  const [complaints,setComplaints] = useState(initComplaints);
  const [compliments,setCompliments] = useState(initCompliments);
  const [warnings, setWarnings] = useState(initWarnings);
  const [swaps,    setSwaps]    = useState(initSwaps);
  const [memberStats,setMemberStats] = useState(initMemberStats);

  /* ── UI state ── */
  const [uid,      setUid]      = useState("u3"); // default Manager
  const [nav,      setNav]      = useState("dashboard");
  const [sideOpen, setSideOpen] = useState(true);
  const [showNotifs,setShowNotifs] = useState(false);
  const [modal,    setModal]    = useState(null); // {type, data}

  /* ── derived ── */
  const user    = users[uid];
  const org     = ORGS[user.orgId];
  const orgMembers = useMemo(()=>Object.values(users).filter(u=>u.orgId===user.orgId),[users,user.orgId]);
  const orgTeams   = useMemo(()=>teams.filter(t=>t.orgId===user.orgId),[teams,user.orgId]);

  const visibleTasks = useMemo(()=>{
    if(user.role==="MANAGER") return tasks.filter(t=>t.orgId===user.orgId);
    if(user.role==="ADMIN"){
      const myTeams = orgTeams.filter(t=>t.leaderId===user.id).map(t=>t.id);
      return tasks.filter(t=>myTeams.includes(t.assignedToTeamId));
    }
    const myTeam = orgTeams.find(t=>t.memberIds.includes(user.id));
    return myTeam ? tasks.filter(t=>t.assignedToTeamId===myTeam.id) : [];
  },[tasks,user,orgTeams]);

  const myTeam = useMemo(()=>orgTeams.find(t=>t.leaderId===user.id||t.memberIds.includes(user.id)),[orgTeams,user]);

  /* ── notifications ── */
  const notifs = useMemo(()=>{
    const ns=[];
    visibleTasks.filter(t=>t.status!=="DONE").forEach(t=>{
      if(t.dueDate&&new Date(t.dueDate)<new Date()) ns.push({id:"od_"+t.id,type:"danger",msg:`"${t.title}" overdue`});
      else{ const d=(new Date(t.dueDate||0)-new Date())/86400000; if(d>=0&&d<=2) ns.push({id:"du_"+t.id,type:"warning",msg:`"${t.title}" due in ${Math.ceil(d)}d`}); }
    });
    if(user.role==="ADMIN") visibleTasks.filter(t=>t.status==="PROOF_SUBMITTED"&&!t.proofVerified).forEach(t=>ns.push({id:"pv_"+t.id,type:"info",msg:`Proof pending: "${t.title}"`}));
    if(user.role==="MANAGER"){
      tasks.filter(t=>t.leaderReported&&!t.managerAcked).forEach(t=>ns.push({id:"lr_"+t.id,type:"success",msg:`Team reported done: "${t.title}"`}));
      complaints.filter(c=>c.status==="OPEN").forEach(c=>ns.push({id:"cmp_"+c.id,type:"danger",msg:`Open complaint: ${c.subject}`}));
      warnings.filter(w=>w.to===user.id&&!w.read).forEach(w=>ns.push({id:"w_"+w.id,type:"danger",msg:`Warning received`}));
    }
    warnings.filter(w=>w.to===user.id&&!w.read).forEach(w=>ns.push({id:"ww_"+w.id,type:"danger",msg:`⚠ Warning from Manager`}));
    return ns;
  },[visibleTasks,tasks,user,complaints,warnings]);

  /* ── AUDIT helper ── */
  const addAudit = useCallback((action,detail,by)=>{
    setAudit(p=>[{id:"a"+Date.now(),action,detail,by:by||user.name,ts:fi(new Date())},...p]);
  },[user]);

  /* ═══ TASK ACTIONS ═══ */
  const createTask = useCallback(data=>{
    if(user.role!=="MANAGER") return;
    const t={id:"t"+Date.now(),...data,orgId:user.orgId,createdBy:user.id,createdAt:fi(new Date()),updatedAt:fi(new Date()),proof:null,proofVerified:false,leaderReported:false};
    setTasks(p=>[t,...p]); addAudit("task:created",t.title,user.name);
  },[user,addAudit]);

  const updateTask = useCallback((id,changes)=>{
    setTasks(p=>p.map(t=>{if(t.id!==id)return t; const upd={...t,...changes,updatedAt:fi(new Date())}; return upd;}));
  },[]);

  const deleteTask = useCallback(id=>{
    const t=tasks.find(x=>x.id===id);
    setTasks(p=>p.filter(x=>x.id!==id)); addAudit("task:deleted",t?.title||id);
  },[tasks,addAudit]);

  /* ═══ SUBTASK ACTIONS ═══ */
  const addSubtask = useCallback((taskId,data)=>{
    const st={id:"st"+Date.now(),taskId,...data,status:"TODO",proof:null,proofVerified:false,rejections:0,startedAt:fi(new Date()),completedAt:null};
    setSubtasks(p=>({...p,[taskId]:[...(p[taskId]||[]),st]}));
  },[]);

  const updateSubtask = useCallback((taskId,stId,changes)=>{
    setSubtasks(p=>({...p,[taskId]:(p[taskId]||[]).map(s=>s.id===stId?{...s,...changes}:s)}));
  },[]);

  /* proof submit by member */
  const submitProof = useCallback((taskId,stId,proof)=>{
    if(stId) {
      updateSubtask(taskId,stId,{proof,status:"PROOF_SUBMITTED"});
    } else {
      updateTask(taskId,{proof,status:"PROOF_SUBMITTED"});
    }
    addAudit("proof:submitted",tasks.find(t=>t.id===taskId)?.title||taskId,user.name);
  },[tasks,user,updateTask,updateSubtask,addAudit]);

  /* verify proof by leader */
  const verifyProof = useCallback((taskId,stId,approved)=>{
    const t=tasks.find(x=>x.id===taskId);
    if(stId){
      updateSubtask(taskId,stId,{proofVerified:approved,status:approved?"DONE":"TODO",rejections:approved?undefined:((subtasks[taskId]||[]).find(s=>s.id===stId)?.rejections||0)+1,completedAt:approved?fi(new Date()):null});
      if(!approved){
        setMemberStats(p=>{const sub=(subtasks[taskId]||[]).find(s=>s.id===stId); if(!sub)return p; const uid=sub.assignedTo; return {...p,[uid]:{...(p[uid]||{}),rejections:((p[uid]?.rejections)||0)+1}}; });
      }
    } else {
      updateTask(taskId,{proofVerified:approved,status:approved?"DONE":"TODO"});
      if(!approved){
        setMemberStats(p=>{ const submittedBy=t?.proof?.submittedBy; if(!submittedBy)return p; return {...p,[submittedBy]:{...(p[submittedBy]||{}),rejections:((p[submittedBy]?.rejections)||0)+1}}; });
        addAudit("proof:rejected",t?.title||taskId,user.name);
      } else {
        addAudit("proof:verified",t?.title||taskId,user.name);
        const submittedBy=t?.proof?.submittedBy;
        if(submittedBy){
          setMemberStats(p=>({...p,[submittedBy]:{...(p[submittedBy]||{}),tasksDone:((p[submittedBy]?.tasksDone)||0)+1,onTimeDone:((p[submittedBy]?.onTimeDone)||0)+(new Date(t.dueDate)>=new Date()?1:0)}}));
        }
      }
    }
  },[tasks,subtasks,updateTask,updateSubtask,addAudit,user]);

  /* leader reports done to manager */
  const leaderReportDone = useCallback(taskId=>{
    updateTask(taskId,{leaderReported:true,status:"DONE"});
    addAudit("task:leader_done",tasks.find(t=>t.id===taskId)?.title||taskId,user.name);
  },[tasks,updateTask,addAudit,user]);

  /* ═══ TEAM ACTIONS ═══ */
  const removeMember = useCallback((teamId,memberId)=>{
    setTeams(p=>p.map(t=>t.id===teamId?{...t,memberIds:t.memberIds.filter(id=>id!==memberId)}:t));
    setUsers(p=>({...p,[memberId]:{...p[memberId],teamId:null}}));
    addAudit("member:removed",`${users[memberId]?.name} from ${teams.find(t=>t.id===teamId)?.name}`,user.name);
  },[users,teams,addAudit,user]);

  /* ═══ SWAP ACTIONS ═══ */
  const proposeSwap = useCallback((fromTeamId,toTeamId,newLeaderId)=>{
    const sw={id:"sw"+Date.now(),fromTeamId,toTeamId,newLeaderId,proposedBy:user.id,ts:fi(new Date()),status:"PENDING_VOTES",fromVotes:{},toVotes:{},noteSent:false};
    setSwaps(p=>[sw,...p]);
    addAudit("swap:proposed",`New leader: ${users[newLeaderId]?.name}`,user.name);
  },[user,users,addAudit]);

  const castVote = useCallback((swapId,votingTeamId,voterId,vote)=>{
    setSwaps(p=>p.map(sw=>{
      if(sw.id!==swapId)return sw;
      const key=sw.fromTeamId===votingTeamId?"fromVotes":"toVotes";
      const upd={...sw,[key]:{...sw[key],[voterId]:vote}};
      // check if voting complete for both teams
      const fromTeam=teams.find(t=>t.id===upd.fromTeamId);
      const toTeam=teams.find(t=>t.id===upd.toTeamId);
      const fromIds=fromTeam?[fromTeam.leaderId,...fromTeam.memberIds]:[];
      const toIds=toTeam?[toTeam.leaderId,...toTeam.memberIds]:[];
      const fromVoted=fromIds.every(id=>upd.fromVotes[id]!==undefined);
      const toVoted=!upd.toTeamId||toIds.every(id=>upd.toVotes[id]!==undefined);
      if(fromVoted&&toVoted){
        const fromYes=Object.values(upd.fromVotes).filter(v=>v==="yes").length;
        const toYes=Object.values(upd.toVotes).filter(v=>v==="yes").length;
        const fromMaj=fromYes>fromIds.length/2;
        const toMaj=!upd.toTeamId||toYes>toIds.length/2;
        upd.status=fromMaj&&toMaj?"APPROVED":"REJECTED";
        if(upd.status==="APPROVED"){
          // execute swap — done in effect below
          upd.executed=true;
        }
      }
      return upd;
    }));
  },[teams]);

  /* execute approved swaps */
  useEffect(()=>{
    const pendingExec=swaps.find(s=>s.executed&&!s.executionDone);
    if(!pendingExec)return;
    const {fromTeamId,toTeamId,newLeaderId}=pendingExec;
    setTeams(p=>p.map(t=>{
      if(t.id===fromTeamId){
        const oldLeader=t.leaderId;
        const newMembers=[...t.memberIds.filter(id=>id!==newLeaderId),oldLeader].filter(id=>id!==newLeaderId);
        return {...t,leaderId:newLeaderId,memberIds:newMembers};
      }
      return t;
    }));
    // update user teamIds and roles if needed
    setUsers(p=>{
      const upd={...p};
      if(upd[newLeaderId]) upd[newLeaderId]={...upd[newLeaderId],role:"ADMIN"};
      return upd;
    });
    setSwaps(p=>p.map(s=>s.id===pendingExec.id?{...s,executionDone:true}:s));
    addAudit("swap:executed",`${users[newLeaderId]?.name} is now Team Leader of ${teams.find(t=>t.id===fromTeamId)?.name}`,"System");
  },[swaps,teams,users,addAudit]);

  /* ═══ COMPLAINT ACTIONS ═══ */
  const raiseComplaint = useCallback(data=>{
    setComplaints(p=>[{id:"cp"+Date.now(),...data,raisedBy:user.id,ts:fi(new Date()),status:"OPEN",managerNote:"",votesSent:false,votes:{}},...p]);
    addAudit("complaint:raised",data.subject,user.name);
  },[user,addAudit]);

  const sendVoteRequest = useCallback(complaintId=>{
    setComplaints(p=>p.map(c=>c.id===complaintId?{...c,votesSent:true,status:"VOTING"}:c));
  },[]);

  const castComplaintVote = useCallback((complaintId,voterId,vote)=>{
    setComplaints(p=>p.map(c=>{
      if(c.id!==complaintId)return c;
      const votes={...c.votes,[voterId]:vote};
      const team=teams.find(t=>t.id===c.teamId);
      const allIds=team?[...team.memberIds]:[];
      const allVoted=allIds.every(id=>votes[id]!==undefined||id===c.againstLeader);
      const yesVotes=Object.values(votes).filter(v=>v==="yes").length;
      const majority=yesVotes>allIds.length/2;
      return {...c,votes,status:allVoted?(majority?"CHANGE_APPROVED":"CHANGE_REJECTED"):"VOTING"};
    }));
  },[teams]);

  const resolveComplaint = useCallback((id,note)=>{
    setComplaints(p=>p.map(c=>c.id===id?{...c,status:"RESOLVED",managerNote:note}:c));
    addAudit("complaint:resolved","",user.name);
  },[user,addAudit]);

  /* ═══ WARNING ACTIONS ═══ */
  const sendWarning = useCallback((toId,subject,reason)=>{
    setWarnings(p=>[{id:"w"+Date.now(),to:toId,from:user.id,subject,reason,ts:fi(new Date()),read:false},...p]);
    addAudit("warning:sent",`To ${users[toId]?.name}: ${subject}`,user.name);
  },[user,users,addAudit]);

  const markWarningRead = useCallback(wid=>{
    setWarnings(p=>p.map(w=>w.id===wid?{...w,read:true}:w));
  },[]);

  /* ═══ COMPLIMENT ACTIONS ═══ */
  const giveCompliment = useCallback((teamId,reason,points)=>{
    if(user.role!=="MANAGER")return;
    setCompliments(p=>[{id:"comp"+Date.now(),teamId,grantedBy:user.id,reason,month:new Date().toISOString().slice(0,7),points,ts:fi(new Date())},...p]);
    addAudit("compliment:given",teams.find(t=>t.id===teamId)?.name||teamId,user.name);
  },[user,teams,addAudit]);

  /* ═══ RATING ═══ */
  const addManualRating = useCallback((uid,score,note)=>{
    setMemberStats(p=>({...p,[uid]:{...(p[uid]||{tasksDone:0,onTimeDone:0,rejections:0,responseTimes:[],manualRatings:[]}),manualRatings:[{score,note,by:user.id,ts:fi(new Date())},...(p[uid]?.manualRatings||[])]}}));
  },[user]);

  /* ═══ ANNOUNCEMENT ═══ */
  const postAnn = useCallback(data=>{
    if(!can(user,"announcement:create"))return;
    setAnn(p=>[{id:"an"+Date.now(),...data,createdBy:user.id,ts:fi(new Date())},...p]);
  },[user]);

  /* ═══ CHAT ACTIONS ═══ */
  const sendMsg = useCallback((channelId,text,replyTo=null)=>{
    if(!text.trim())return;
    const msg={id:"m"+Date.now(),userId:user.id,text,ts:fi(new Date()),reactions:{},edited:false,deleted:false,replyTo};
    setChannels(p=>({...p,[channelId]:{...p[channelId],messages:[...(p[channelId]?.messages||[]),msg]}}));
  },[user]);

  const editMsg = useCallback((channelId,msgId,text)=>{
    setChannels(p=>({...p,[channelId]:{...p[channelId],messages:(p[channelId]?.messages||[]).map(m=>m.id===msgId&&m.userId===user.id?{...m,text,edited:true}:m)}}));
  },[user]);

  const deleteMsg = useCallback((channelId,msgId)=>{
    setChannels(p=>({...p,[channelId]:{...p[channelId],messages:(p[channelId]?.messages||[]).map(m=>m.id===msgId&&m.userId===user.id?{...m,deleted:true,text:"This message was deleted."}:m)}}));
  },[user]);

  const reactMsg = useCallback((channelId,msgId,emoji)=>{
    setChannels(p=>({...p,[channelId]:{...p[channelId],messages:(p[channelId]?.messages||[]).map(m=>{
      if(m.id!==msgId)return m;
      const r={...m.reactions};
      if(!r[emoji])r[emoji]=[];
      if(r[emoji].includes(user.id)) r[emoji]=r[emoji].filter(x=>x!==user.id);
      else r[emoji]=[...r[emoji],user.id];
      if(!r[emoji].length)delete r[emoji];
      return {...m,reactions:r};
    })}}));
  },[user]);

  const createChannel = useCallback((name,type,memberIds)=>{
    const id="ch_"+Date.now();
    setChannels(p=>({...p,[id]:{id,name,type,memberIds:[user.id,...memberIds.filter(x=>x!==user.id)],createdBy:user.id,messages:[]}}));
    return id;
  },[user]);

  /* ══════════════════════════════════
     NAV CONFIG
  ══════════════════════════════════ */
  const NAV=[
    {id:"dashboard",  icon:"◈",  label:"Dashboard",    group:"main"},
    {id:"tasks",      icon:"✦",  label:"Tasks",         group:"main"},
    {id:"chat",       icon:"◎",  label:"Chat",          group:"main",badge:true},
    {id:"announcements",icon:"◬",label:"Announcements", group:"main"},
    {id:"calendar",   icon:"◰",  label:"Calendar",      group:"main"},
    ...(can(user,"member:view")?[{id:"members",icon:"◉",label:"Members",group:"manage"}]:[]),
    ...(user.role==="MANAGER"  ?[{id:"tracking",icon:"⊞",label:"Tracking",group:"manage"},{id:"warnings",icon:"⚠",label:"Warnings",group:"manage"}]:[]),
    ...(user.role==="MEMBER"   ?[{id:"complaints",icon:"📥",label:"Complaints",group:"main"}]:[]),
    {id:"warnings_inbox",icon:"⚠",label:"My Warnings",group:"main",hidden:user.role!=="MEMBER"&&user.role!=="ADMIN"},
    ...(can(user,"audit:view")  ?[{id:"audit",icon:"⧫",label:"Audit Log",group:"manage"}]:[]),
    ...(can(user,"org:settings")?[{id:"settings",icon:"◫",label:"Settings",group:"manage"}]:[]),
  ].filter(n=>!n.hidden);

  const grouped={main:NAV.filter(n=>n.group==="main"),manage:NAV.filter(n=>n.group==="manage")};
  const unreadWarns=warnings.filter(w=>w.to===user.id&&!w.read).length;
  const sideW=sideOpen?236:58;

  /* ══════════════════════════════════
     RENDER
  ══════════════════════════════════ */
  return <div style={{display:"flex",height:"100vh",background:T.bg,fontFamily:T.font,color:T.textPrimary,overflow:"hidden"}}>

    {/* ── SIDEBAR ── */}
    <aside style={{width:sideW,background:T.surface,borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",transition:"width 0.2s ease",overflow:"hidden",flexShrink:0,zIndex:200}}>
      {/* Brand */}
      <div style={{padding:"14px 10px 12px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:9}}>
        <div style={{width:32,height:32,borderRadius:8,background:`linear-gradient(135deg,${org.color},${T.purple})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",flexShrink:0,fontWeight:800}}>⚡</div>
        {sideOpen&&<div style={{minWidth:0}}><div style={{fontSize:11,fontWeight:800,color:T.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{org.name}</div><div style={{fontSize:9,color:T.success,fontWeight:600,display:"flex",alignItems:"center",gap:3}}><span style={{width:4,height:4,borderRadius:"50%",background:T.success,display:"inline-block"}}/>{org.plan}</div></div>}
      </div>
      {/* Nav */}
      <nav style={{flex:1,padding:"8px 6px",overflowY:"auto",overflowX:"hidden"}}>
        {["main","manage"].map(group=>{
          const items=grouped[group]; if(!items?.length)return null;
          return <div key={group} style={{marginBottom:4}}>
            {sideOpen&&group==="manage"&&<div style={{fontSize:8,fontWeight:700,color:T.textMuted,letterSpacing:"0.12em",textTransform:"uppercase",padding:"10px 8px 4px"}}>Manage</div>}
            {items.map(n=>{
              const isA=nav===n.id;
              const showBadge=(n.badge&&unreadWarns>0)||(n.id==="warnings_inbox"&&unreadWarns>0);
              return <button key={n.id} onClick={()=>setNav(n.id)} style={{width:"100%",padding:"8px 8px",borderRadius:T.radiusSm,border:"none",background:isA?T.accentDim:"transparent",color:isA?T.accent:T.textSecondary,cursor:"pointer",display:"flex",alignItems:"center",gap:7,marginBottom:1,textAlign:"left",position:"relative",transition:"all 0.12s"}}>
                <span style={{fontSize:13,width:20,textAlign:"center",flexShrink:0}}>{n.icon}</span>
                {sideOpen&&<span style={{fontWeight:isA?700:500,fontSize:11,whiteSpace:"nowrap",flex:1}}>{n.label}</span>}
                {showBadge&&<span style={{background:T.danger,color:"#fff",fontSize:8,fontWeight:800,borderRadius:99,padding:"1px 5px",minWidth:13,textAlign:"center"}}>{unreadWarns}</span>}
                {isA&&<div style={{position:"absolute",right:0,top:"18%",width:2,height:"64%",background:T.accent,borderRadius:"2px 0 0 2px"}}/>}
              </button>;
            })}
          </div>;
        })}
      </nav>
      {/* User + switcher */}
      <div style={{padding:"8px 6px",borderTop:`1px solid ${T.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:7,padding:"7px 8px",borderRadius:T.radiusSm,background:T.bg,marginBottom:sideOpen?8:0}}>
          <Av u={user} size={26}/>
          {sideOpen&&<div style={{minWidth:0,flex:1}}>
            <div style={{fontSize:11,fontWeight:700,color:T.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</div>
            <Badge label={ROLE_LABEL[user.role]} color={ROLE_COLOR[user.role]} size="xs"/>
          </div>}
        </div>
        {sideOpen&&<>
          <div style={{fontSize:8,fontWeight:700,color:T.textMuted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4,padding:"0 3px"}}>Demo: Switch User</div>
          <select value={uid} onChange={e=>setUid(e.target.value)} style={{width:"100%",padding:"5px 7px",borderRadius:T.radiusSm,border:`1px solid ${T.border}`,background:T.bg,fontSize:10,color:T.textSecondary,fontFamily:T.font}}>
            {Object.values(users).map(u=><option key={u.id} value={u.id}>{u.name} — {ROLE_LABEL[u.role]}</option>)}
          </select>
        </>}
      </div>
    </aside>

    {/* ── MAIN ── */}
    <main style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
      {/* Topbar */}
      <header style={{background:T.surface,borderBottom:`1px solid ${T.border}`,padding:"0 18px",height:50,display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
        <button onClick={()=>setSideOpen(v=>!v)} style={{background:"none",border:"none",cursor:"pointer",fontSize:15,color:T.textSecondary,padding:"4px 6px",lineHeight:1,borderRadius:T.radiusSm}}>☰</button>
        <h1 style={{margin:0,fontSize:13,fontWeight:700,color:T.textPrimary,flex:1}}>{NAV.find(n=>n.id===nav)?.label||"Dashboard"}</h1>
        {/* notif */}
        <div style={{position:"relative"}}>
          <button onClick={()=>setShowNotifs(v=>!v)} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:T.radiusSm,cursor:"pointer",padding:"5px 10px",fontSize:13,color:T.textSecondary,position:"relative"}}>
            🔔{notifs.length>0&&<span style={{position:"absolute",top:-4,right:-4,background:T.danger,color:"#fff",fontSize:8,fontWeight:800,borderRadius:99,padding:"1px 4px"}}>{notifs.length}</span>}
          </button>
          {showNotifs&&<>
            <div style={{position:"fixed",inset:0,zIndex:400}} onClick={()=>setShowNotifs(false)}/>
            <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusLg,width:290,zIndex:500,boxShadow:"0 16px 36px rgba(0,0,0,0.6)"}}>
              <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.border}`,fontSize:11,fontWeight:700,color:T.textPrimary}}>Notifications</div>
              {notifs.length===0&&<div style={{padding:16,fontSize:11,color:T.textMuted,textAlign:"center"}}>All caught up 🎉</div>}
              {notifs.map(n=>{const c={danger:T.danger,warning:T.warning,info:T.accent,success:T.success}[n.type]||T.accent;return <div key={n.id} style={{padding:"9px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",gap:8,alignItems:"flex-start"}}><div style={{width:5,height:5,borderRadius:"50%",background:c,marginTop:4,flexShrink:0}}/><span style={{fontSize:11,color:T.textSecondary,flex:1}}>{n.msg}</span></div>;})}
            </div>
          </>}
        </div>
        {/* CTA */}
        {user.role==="MANAGER"&&nav==="tasks"&&<Btn size="sm" onClick={()=>setModal({type:"createTask"})}>＋ Task</Btn>}
        {user.role==="MANAGER"&&nav==="tracking"&&<Btn size="sm" variant="warning" onClick={()=>setModal({type:"sendWarning"})}>⚠ Send Warning</Btn>}
      </header>

      {/* Content */}
      <div style={{flex:1,overflowY:"auto",overflowX:"hidden",padding:18}}>
        {nav==="dashboard"&&<DashView user={user} users={users} orgTeams={orgTeams} visibleTasks={visibleTasks} memberStats={memberStats} compliments={compliments} setNav={setNav}/>}
        {nav==="tasks"&&<TasksView user={user} users={users} orgTeams={orgTeams} tasks={visibleTasks} subtasks={subtasks} modal={modal} setModal={setModal} onUpdate={updateTask} onDelete={deleteTask} onAddSub={addSubtask} onSubmitProof={submitProof} onVerifyProof={verifyProof} onLeaderDone={leaderReportDone}/>}
        {nav==="chat"&&<ChatView user={user} users={users} channels={channels} orgMembers={orgMembers} onSend={sendMsg} onEdit={editMsg} onDelete={deleteMsg} onReact={reactMsg} onCreate={createChannel}/>}
        {nav==="announcements"&&<AnnView user={user} users={users} ann={ann} onPost={postAnn}/>}
        {nav==="calendar"&&<CalView tasks={visibleTasks}/>}
        {nav==="members"&&<MembersView user={user} users={users} orgTeams={orgTeams} tasks={visibleTasks} memberStats={memberStats} compliments={compliments} onRate={addManualRating} onRemove={removeMember} setModal={setModal}/>}
        {nav==="tracking"&&user.role==="MANAGER"&&<TrackingView user={user} users={users} orgTeams={orgTeams} tasks={tasks.filter(t=>t.orgId===user.orgId)} memberStats={memberStats} complaints={complaints} compliments={compliments} swaps={swaps} warnings={warnings} onSendVoteReq={sendVoteRequest} onComplaintVote={castComplaintVote} onResolve={resolveComplaint} onCompliment={giveCompliment} onProposeSwap={(a,b,c)=>{proposeSwap(a,b,c);}} onSwapVote={castVote} setModal={setModal}/>}
        {nav==="warnings"&&user.role==="MANAGER"&&<WarningsManagerView user={user} users={users} orgMembers={orgMembers} warnings={warnings} setModal={setModal}/>}
        {nav==="warnings_inbox"&&<WarningsInboxView user={user} users={users} warnings={warnings.filter(w=>w.to===user.id)} onRead={markWarningRead}/>}
        {nav==="complaints"&&user.role==="MEMBER"&&<ComplaintsView user={user} users={users} orgTeams={orgTeams} orgMembers={orgMembers} complaints={complaints.filter(c=>c.raisedBy===user.id)} onRaise={raiseComplaint} swaps={swaps} onVote={castComplaintVote}/>}
        {nav==="audit"&&<AuditView audit={audit}/>}
        {nav==="settings"&&<SettingsView user={user} org={org}/>}
      </div>
    </main>

    {/* ── MODALS ── */}
    {modal?.type==="createTask"&&<CreateTaskModal user={user} orgTeams={orgTeams} users={users} onSave={data=>{createTask(data);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="submitProof"&&<ProofModal task={modal.data?.task} stId={modal.data?.stId} user={user} onSubmit={(tid,stid,proof)=>{submitProof(tid,stid,proof);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="rateUser"&&<RateModal member={modal.data} onSave={(uid,sc,note)=>{addManualRating(uid,sc,note);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="sendWarning"&&<SendWarningModal users={users} orgMembers={orgMembers} onSend={(tid,sub,reason)=>{sendWarning(tid,sub,reason);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="giveCompliment"&&<GiveComplimentModal user={user} orgTeams={orgTeams} onGive={(tid,reason,pts)=>{giveCompliment(tid,reason,pts);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="proposeSwap"&&<ProposeSwapModal user={user} users={users} orgTeams={orgTeams} orgMembers={orgMembers} onPropose={(a,b,c)=>{proposeSwap(a,b,c);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="createChannel"&&<CreateChannelModal user={user} orgMembers={orgMembers} onCreate={(name,type,ids)=>{createChannel(name,type,ids);setModal(null);}} onClose={()=>setModal(null)}/>}
    {modal?.type==="addSubtask"&&<AddSubtaskModal taskId={modal.data?.taskId} users={users} teamMembers={modal.data?.teamMembers||[]} onAdd={(tid,data)=>{addSubtask(tid,data);setModal(null);}} onClose={()=>setModal(null)}/>}
  </div>;
}

/* ══════════════════════════════════
   VIEW: DASHBOARD
══════════════════════════════════ */
function DashView({user,users,orgTeams,visibleTasks,memberStats,compliments,setNav}) {
  const total=visibleTasks.length, done=visibleTasks.filter(t=>t.status==="DONE").length;
  const inprog=visibleTasks.filter(t=>t.status==="IN_PROGRESS").length;
  const overdue=visibleTasks.filter(t=>t.dueDate&&t.status!=="DONE"&&new Date(t.dueDate)<new Date()).length;
  const pct=total?Math.round((done/total)*100):0;
  const hr=new Date().getHours();
  const greet=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const myTeam=orgTeams.find(t=>t.leaderId===user.id||t.memberIds.includes(user.id));
  const myCompliment=myTeam?compliments.filter(c=>c.teamId===myTeam.id)[0]:null;
  const myRating=calcAutoRating(memberStats[user.id]);

  const stats=[
    {label:"Total Tasks",val:total,sub:`${pct}% done`,color:T.accent},
    {label:"In Progress",val:inprog,sub:"Active",color:T.purple},
    {label:"Completed",val:done,sub:"This sprint",color:T.success},
    {label:"Overdue",val:overdue,sub:overdue>0?"Action needed":"All clear",color:overdue>0?T.danger:T.success},
  ];

  return <div style={{display:"flex",flexDirection:"column",gap:18}}>
    {/* Header */}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
      <div>
        <h2 style={{margin:"0 0 4px",fontSize:22,fontWeight:800,color:T.textPrimary}}>{greet}, {user.name.split(" ")[0]} 👋</h2>
        <p style={{margin:0,fontSize:12,color:T.textSecondary}}>{new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})} · <Badge label={ROLE_LABEL[user.role]} color={ROLE_COLOR[user.role]} size="xs"/></p>
      </div>
    </div>

    {/* Compliment banner */}
    {myCompliment&&<div style={{background:`linear-gradient(135deg,${T.goldDim},${T.card})`,border:`1px solid ${T.gold}35`,borderRadius:T.radiusLg,padding:"16px 20px",display:"flex",alignItems:"center",gap:16}}>
      <span style={{fontSize:32}}>🏆</span>
      <div>
        <div style={{fontSize:13,fontWeight:700,color:T.gold,marginBottom:3}}>Team Compliment — {myCompliment.month}</div>
        <div style={{fontSize:12,color:T.textSecondary}}>{myCompliment.reason}</div>
        <div style={{marginTop:5,fontSize:11,color:T.gold,fontWeight:700}}>⭐ {myCompliment.points} pts · {orgTeams.find(t=>t.id===myCompliment.teamId)?.name}</div>
      </div>
    </div>}

    {/* Stat cards */}
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
      {stats.map((s,i)=><div key={i} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusLg,padding:"16px 18px",borderTop:`2px solid ${s.color}`}}>
        <div style={{fontSize:9,fontWeight:700,color:T.textSecondary,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>{s.label}</div>
        <div style={{fontSize:26,fontWeight:800,color:T.textPrimary,lineHeight:1,marginBottom:3}}>{s.val}</div>
        <div style={{fontSize:10,color:s.color,fontWeight:600}}>{s.sub}</div>
      </div>)}
    </div>

    {/* Progress + Rating */}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
      <Card>
        <STitle>Sprint Progress</STitle>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:10}}>
          <span style={{fontSize:12,color:T.textSecondary}}>Completion</span>
          <span style={{fontSize:24,fontWeight:800,color:T.accent}}>{pct}%</span>
        </div>
        <ProgressBar value={pct} color={T.accent} h={8}/>
        <div style={{display:"flex",flexWrap:"wrap",gap:10,marginTop:12}}>
          {[{l:"To Do",c:T.textMuted,st:"TODO"},{l:"In Progress",c:T.accent,st:"IN_PROGRESS"},{l:"Done",c:T.success,st:"DONE"},{l:"Blocked",c:T.danger,st:"BLOCKED"}].map(x=><div key={x.st} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:6,height:6,borderRadius:"50%",background:x.c}}/><span style={{fontSize:10,color:T.textSecondary}}>{x.l} <b style={{color:T.textPrimary}}>{visibleTasks.filter(t=>t.status===x.st).length}</b></span></div>)}
        </div>
      </Card>

      <Card>
        <STitle>My Performance Rating</STitle>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{width:60,height:60,borderRadius:"50%",background:T.goldDim,border:`2px solid ${T.gold}35`,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}>
            <div style={{fontSize:18,fontWeight:800,color:T.gold}}>{myRating}</div>
            <div style={{fontSize:8,color:T.textMuted}}>/ 100</div>
          </div>
          <div>
            <Stars value={myRating} size={16}/>
            <div style={{fontSize:10,color:T.textSecondary,marginTop:6}}>Based on: on-time delivery, rejections, response time</div>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginTop:12}}>
          {[{l:"Tasks Done",v:memberStats[user.id]?.tasksDone||0},{l:"On-Time",v:memberStats[user.id]?.onTimeDone||0},{l:"Rejections",v:memberStats[user.id]?.rejections||0}].map(s=><div key={s.l} style={{background:T.bg,borderRadius:T.radiusSm,padding:"8px",textAlign:"center",border:`1px solid ${T.border}`}}><div style={{fontSize:16,fontWeight:800,color:T.textPrimary}}>{s.v}</div><div style={{fontSize:9,color:T.textSecondary}}>{s.l}</div></div>)}
        </div>
      </Card>
    </div>

    {/* Team workload */}
    <Card>
      <STitle children="Team Workload" action={<button onClick={()=>setNav("members")} style={{background:"none",border:"none",cursor:"pointer",color:T.accent,fontSize:11,fontWeight:700}}>View all →</button>}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:10}}>
        {orgTeams.map(team=>{
          const tTasks=visibleTasks.filter(t=>t.assignedToTeamId===team.id);
          const td=tTasks.filter(t=>t.status==="DONE").length;
          const tr=calcTeamRating(team,memberStats);
          const leader=users[team.leaderId];
          return <div key={team.id} style={{background:T.bg,borderRadius:T.radius,padding:"12px 14px",border:`1px solid ${T.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <Av u={leader} size={28}/>
              <div><div style={{fontSize:11,fontWeight:700,color:T.textPrimary}}>{team.name}</div><div style={{fontSize:9,color:T.gold,fontWeight:700}}>⭐ {tr}</div></div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:T.textSecondary,marginBottom:5}}><span>{tTasks.length} tasks</span><span style={{color:T.success}}>{td} done</span></div>
            <ProgressBar value={tTasks.length?(td/tTasks.length)*100:0} color={leader?.color||T.accent} h={4}/>
          </div>;
        })}
      </div>
    </Card>
  </div>;
}

/* ══════════════════════════════════
   VIEW: TASKS
══════════════════════════════════ */
function TasksView({user,users,orgTeams,tasks,subtasks,modal,setModal,onUpdate,onDelete,onAddSub,onSubmitProof,onVerifyProof,onLeaderDone}) {
  const [fSt,setFSt]=useState("ALL");
  const [fPr,setFPr]=useState("ALL");
  const [search,setSearch]=useState("");
  const [expandedId,setExpandedId]=useState(null);
  const [view,setView]=useState("list");

  const filtered=useMemo(()=>tasks.filter(t=>{
    if(fSt!=="ALL"&&t.status!==fSt)return false;
    if(fPr!=="ALL"&&t.priority!==fPr)return false;
    if(search&&!t.title.toLowerCase().includes(search.toLowerCase()))return false;
    return true;
  }),[tasks,fSt,fPr,search]);

  const sS={padding:"7px 10px",background:T.surface,border:`1px solid ${T.border}`,borderRadius:T.radiusSm,fontSize:11,color:T.textSecondary,outline:"none",fontFamily:T.font};
  const ST={TODO:{l:"To Do",c:"#5e6a8a",d:"#3d4562"},IN_PROGRESS:{l:"In Progress",c:T.accent,d:T.accent},PROOF_SUBMITTED:{l:"Proof Submitted",c:T.purple,d:T.purple},DONE:{l:"Done",c:T.success,d:T.success},BLOCKED:{l:"Blocked",c:T.danger,d:T.danger}};
  const PR={CRITICAL:{l:"Critical",c:T.danger},HIGH:{l:"High",c:T.warning},MEDIUM:{l:"Medium",c:T.accent},LOW:{l:"Low",c:T.success}};

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    {/* Filter bar */}
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusLg,padding:"10px 14px",display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…" style={{flex:1,minWidth:130,...sS,padding:"7px 12px"}}/>
      <select style={sS} value={fSt} onChange={e=>setFSt(e.target.value)}><option value="ALL">All Status</option>{Object.entries(ST).map(([k,v])=><option key={k} value={k}>{v.l}</option>)}</select>
      <select style={sS} value={fPr} onChange={e=>setFPr(e.target.value)}><option value="ALL">All Priority</option>{Object.entries(PR).map(([k,v])=><option key={k} value={k}>{v.l}</option>)}</select>
      <div style={{display:"flex",gap:2,background:T.bg,border:`1px solid ${T.border}`,borderRadius:T.radiusSm,padding:2}}>
        {["list","board"].map(v=><button key={v} onClick={()=>setView(v)} style={{padding:"5px 10px",borderRadius:6,border:"none",background:view===v?T.accent:"transparent",color:view===v?"#fff":T.textSecondary,cursor:"pointer",fontSize:10,fontWeight:700,textTransform:"capitalize",fontFamily:T.font}}>{v}</button>)}
      </div>
      <span style={{fontSize:10,color:T.textMuted}}>{filtered.length} tasks</span>
    </div>

    {/* Manager note */}
    {user.role==="MANAGER"&&<div style={{padding:"10px 14px",background:T.accentDim,border:`1px solid ${T.accent}25`,borderRadius:T.radiusSm,fontSize:11,color:T.accent}}>
      📋 As Manager, only you can create tasks. Tasks are assigned to teams. Team Leaders partition them into subtasks for members.
    </div>}

    {view==="list"&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusLg,overflow:"hidden"}}>
      {filtered.length===0&&<div style={{padding:40,textAlign:"center",color:T.textMuted,fontSize:12}}>No tasks match your filters.</div>}
      {filtered.map((t,i)=>{
        const s=ST[t.status]||ST.TODO, p=PR[t.priority]||PR.MEDIUM;
        const team=orgTeams.find(tm=>tm.id===t.assignedToTeamId);
        const isOD=t.dueDate&&t.status!=="DONE"&&new Date(t.dueDate)<new Date();
        const isExp=expandedId===t.id;
        const subs=subtasks[t.id]||[];
        const myTeam=orgTeams.find(tt=>tt.leaderId===user.id);
        const isMyTeam=team&&(team.leaderId===user.id||team.memberIds.includes(user.id));
        const teamMembers=team?[team.leaderId,...team.memberIds].map(id=>users[id]).filter(Boolean):[];

        return <div key={t.id}>
          <div style={{display:"flex",alignItems:"flex-start",gap:10,padding:"13px 16px",borderBottom:i<filtered.length-1?`1px solid ${T.border}`:"none",background:isExp?T.surface:"transparent",transition:"background 0.1s"}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:s.d,flexShrink:0,marginTop:6}}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                <button onClick={()=>setExpandedId(isExp?null:t.id)} style={{background:"none",border:"none",cursor:"pointer",fontWeight:600,fontSize:12,color:t.status==="DONE"?T.textMuted:T.textPrimary,textDecoration:t.status==="DONE"?"line-through":"none",fontFamily:T.font,textAlign:"left",padding:0}}>{t.title}</button>
                <Badge label={p.l} color={p.c} size="xs"/>
                <Badge label={s.l} color={s.c} size="xs"/>
                {team&&<Badge label={team.name} color={T.purple} size="xs"/>}
                {t.proofRequired&&t.status!=="DONE"&&<Badge label="Proof Req." color={T.warning} size="xs"/>}
                {t.leaderReported&&<Badge label="✓ Reported" color={T.success} size="xs"/>}
              </div>
              <div style={{display:"flex",gap:6,marginTop:3,flexWrap:"wrap"}}>
                {t.tags?.map(tg=><span key={tg} style={{fontSize:9,color:T.cyan,background:T.cyanDim,borderRadius:99,padding:"1px 6px"}}>#{tg}</span>)}
                {t.dueDate&&<span style={{fontSize:9,color:isOD?T.danger:T.textMuted}}>Due {new Date(t.dueDate).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}{isOD?" ⚠":""}</span>}
                {t.createdBy&&<span style={{fontSize:9,color:T.textMuted}}>by {users[t.createdBy]?.name}</span>}
              </div>
            </div>
            {/* Actions */}
            <div style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"flex-end",flexShrink:0}}>
              {/* Member: submit proof */}
              {user.role==="MEMBER"&&isMyTeam&&t.status==="IN_PROGRESS"&&t.proofRequired&&<Btn size="xs" variant="warning" onClick={()=>setModal({type:"submitProof",data:{task:t,stId:null}})}>📎 Proof</Btn>}
              {/* Leader: add subtask */}
              {user.role==="ADMIN"&&isMyTeam&&t.status!=="DONE"&&<Btn size="xs" variant="purple" onClick={()=>setModal({type:"addSubtask",data:{taskId:t.id,teamMembers}})}>＋ Sub</Btn>}
              {/* Leader: verify proof */}
              {user.role==="ADMIN"&&t.status==="PROOF_SUBMITTED"&&isMyTeam&&<><Btn size="xs" variant="success" onClick={()=>onVerifyProof(t.id,null,true)}>✓ Verify</Btn><Btn size="xs" variant="danger" onClick={()=>onVerifyProof(t.id,null,false)}>✗ Reject</Btn></>}
              {/* Leader: report done */}
              {user.role==="ADMIN"&&t.status==="DONE"&&!t.leaderReported&&isMyTeam&&<Btn size="xs" variant="primary" onClick={()=>onLeaderDone(t.id)}>Done →</Btn>}
              {/* Manager: delete */}
              {user.role==="MANAGER"&&<Btn size="xs" variant="danger" onClick={()=>{if(window.confirm("Delete?"))onDelete(t.id);}}>Del</Btn>}
            </div>
          </div>

          {/* Expanded */}
          {isExp&&<div style={{background:T.bg,borderBottom:`1px solid ${T.border}`,padding:"12px 16px 14px 33px"}}>
            {t.desc&&<p style={{margin:"0 0 10px",fontSize:11,color:T.textSecondary,lineHeight:1.6}}>{t.desc}</p>}
            {t.proof&&<div style={{padding:"9px 12px",background:T.card,borderRadius:T.radiusSm,border:`1px solid ${T.border}`,marginBottom:10}}>
              <div style={{fontSize:10,fontWeight:700,color:T.textPrimary,marginBottom:3}}>📎 Submitted Proof</div>
              <div style={{fontSize:11,color:T.accent,fontFamily:T.mono}}>{t.proof.type}: {t.proof.value}</div>
              {t.proof.note&&<div style={{fontSize:10,color:T.textSecondary,marginTop:2}}>{t.proof.note}</div>}
              <div style={{fontSize:9,color:T.textMuted,marginTop:2}}>by {users[t.proof.submittedBy]?.name} · {timeAgo(t.proof.submittedAt)}</div>
            </div>}
            {subs.length>0&&<div style={{marginBottom:10}}>
              <div style={{fontSize:9,fontWeight:700,color:T.textMuted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>Subtasks</div>
              {subs.map(sub=>{
                const subUser=users[sub.assignedTo];
                const subSt=ST[sub.status]||ST.TODO;
                return <div key={sub.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",background:T.card,borderRadius:T.radiusSm,marginBottom:5,border:`1px solid ${T.border}`}}>
                  <div style={{width:5,height:5,borderRadius:"50%",background:subSt.d,flexShrink:0}}/>
                  <div style={{flex:1,fontSize:11,color:T.textPrimary}}>{sub.title}</div>
                  {subUser&&<Av u={subUser} size={18}/>}
                  <Badge label={subSt.l} color={subSt.c} size="xs"/>
                  {sub.rejections>0&&<Badge label={`${sub.rejections} rejected`} color={T.danger} size="xs"/>}
                  {/* member submit proof for subtask */}
                  {user.role==="MEMBER"&&sub.assignedTo===user.id&&sub.status==="IN_PROGRESS"&&<Btn size="xs" variant="warning" onClick={()=>setModal({type:"submitProof",data:{task:t,stId:sub.id}})}>📎</Btn>}
                  {/* leader verify subtask proof */}
                  {user.role==="ADMIN"&&sub.status==="PROOF_SUBMITTED"&&!sub.proofVerified&&<><Btn size="xs" variant="success" onClick={()=>onVerifyProof(t.id,sub.id,true)}>✓</Btn><Btn size="xs" variant="danger" onClick={()=>onVerifyProof(t.id,sub.id,false)}>✗</Btn></>}
                </div>;
              })}
            </div>}
          </div>}
        </div>;
      })}
    </div>}

    {view==="board"&&<div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,overflowX:"auto"}}>
      {Object.entries(ST).map(([status,cfg])=>{
        const col=filtered.filter(t=>t.status===status);
        return <div key={status}>
          <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:8}}><div style={{width:5,height:5,borderRadius:"50%",background:cfg.d}}/><span style={{fontSize:10,fontWeight:700,color:cfg.c,textTransform:"uppercase",letterSpacing:"0.06em"}}>{cfg.l}</span><span style={{fontSize:9,color:T.textMuted,marginLeft:"auto"}}>{col.length}</span></div>
          {col.map(t=>{const p=PR[t.priority]||PR.MEDIUM;const team=orgTeams.find(tm=>tm.id===t.assignedToTeamId);return <div key={t.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radius,padding:"10px 11px",marginBottom:6,cursor:"pointer"}} onClick={()=>setExpandedId(t.id===expandedId?null:t.id)}><div style={{fontSize:11,fontWeight:600,color:T.textPrimary,marginBottom:5,lineHeight:1.4}}>{t.title}</div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><Badge label={p.l} color={p.c} size="xs"/>{team&&<span style={{fontSize:9,color:T.purple}}>{team.name}</span>}</div></div>;})}
        </div>;
      })}
    </div>}
  </div>;
}

/* ══════════════════════════════════
   VIEW: CHAT
══════════════════════════════════ */
function ChatView({user,users,channels,orgMembers,onSend,onEdit,onDelete,onReact,onCreate}) {
  const [activeId,setActiveId]=useState("ch_general");
  const [input,setInput]=useState("");
  const [replyTo,setReplyTo]=useState(null);
  const [hovId,setHovId]=useState(null);
  const [editingId,setEditingId]=useState(null);
  const [editText,setEditText]=useState("");
  const [showEmoji,setShowEmoji]=useState(null);
  const [showCreate,setShowCreate]=useState(false);
  const bottomRef=useRef(null);
  const EMOJIS=["👍","❤️","🔥","✅","🚀","😂","😮","🎉","💯","😎"];

  const ch=channels[activeId]||{messages:[],memberIds:[]};
  const msgs=ch.messages||[];
  useEffect(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),[msgs,activeId]);

  // Channels user is part of
  const myChannels=Object.values(channels).filter(c=>c.memberIds?.includes(user.id)||c.id==="ch_general");

  return <div style={{display:"flex",gap:0,height:"calc(100vh - 50px - 36px)",background:T.surface,borderRadius:T.radiusLg,border:`1px solid ${T.border}`,overflow:"hidden"}}>
    {/* Sidebar */}
    <div style={{width:200,background:T.card,borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",flexShrink:0,overflowY:"auto"}}>
      <div style={{padding:"12px 10px 8px",borderBottom:`1px solid ${T.border}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <span style={{fontSize:10,fontWeight:700,color:T.textMuted,letterSpacing:"0.1em",textTransform:"uppercase"}}>Chats</span>
          <button onClick={()=>setShowCreate(true)} style={{background:T.accentDim,border:`1px solid ${T.accent}30`,borderRadius:5,cursor:"pointer",fontSize:14,color:T.accent,width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>＋</button>
        </div>
        {myChannels.map(c=>{
          const isDM=c.type==="dm";
          const otherId=isDM?c.memberIds.find(id=>id!==user.id):null;
          const other=otherId?users[otherId]:null;
          const isActive=activeId===c.id;
          return <button key={c.id} onClick={()=>setActiveId(c.id)} style={{width:"100%",padding:"7px 8px",borderRadius:T.radiusSm,border:"none",background:isActive?T.accentDim:"transparent",color:isActive?T.accent:T.textSecondary,cursor:"pointer",display:"flex",alignItems:"center",gap:7,marginBottom:2,textAlign:"left",fontFamily:T.font}}>
            {isDM&&other?<Av u={other} size={20}/>:<span style={{fontSize:12}}>{c.type==="dm"?"💬":c.type==="custom"?"👥":"#"}</span>}
            <span style={{fontSize:11,fontWeight:isActive?700:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{isDM&&other?other.name:c.name}</span>
          </button>;
        })}
      </div>
      {/* Direct message list */}
      <div style={{padding:"10px 10px 6px",flex:1,overflowY:"auto"}}>
        <div style={{fontSize:10,fontWeight:700,color:T.textMuted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>Members</div>
        {orgMembers.filter(m=>m.id!==user.id).map(m=>{
          const dmId=[user.id,m.id].sort().join("_dm_");
          return <button key={m.id} onClick={()=>{
            if(!channels[dmId]){
              onCreate(m.name,"dm",[m.id]);
            } else setActiveId(dmId);
          }} style={{width:"100%",padding:"6px 7px",borderRadius:T.radiusSm,border:"none",background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",gap:7,marginBottom:3,textAlign:"left"}}>
            <Av u={m} size={22}/>
            <div style={{minWidth:0}}><div style={{fontSize:11,color:T.textSecondary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontFamily:T.font}}>{m.name}</div><div style={{fontSize:9,color:ROLE_COLOR[m.role]}}>{ROLE_LABEL[m.role]}</div></div>
          </button>;
        })}
      </div>
    </div>

    {/* Chat area */}
    <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
      {/* Header */}
      <div style={{padding:"11px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10,background:T.card}}>
        <div style={{width:7,height:7,borderRadius:"50%",background:T.success,boxShadow:`0 0 6px ${T.success}`}}/>
        <span style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{ch.name||"Chat"}</span>
        {ch.type==="custom"&&<span style={{fontSize:10,color:T.textMuted}}>· {ch.memberIds?.length} members</span>}
      </div>

      {/* Messages */}
      <div style={{flex:1,overflowY:"auto",padding:"12px 14px",display:"flex",flexDirection:"column",gap:10}}>
        {msgs.length===0&&<div style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"36px 0"}}>No messages yet. Say hello! 👋</div>}
        {msgs.map((msg,i)=>{
          const sender=users[msg.userId]||{name:"Unknown",avatar:"?",color:T.textSecondary};
          const isMe=msg.userId===user.id;
          const grpd=msgs[i-1]?.userId===msg.userId&&(new Date(msg.ts)-new Date(msgs[i-1].ts))<120000;
          const replyMsg=msg.replyTo?msgs.find(m=>m.id===msg.replyTo):null;
          return <div key={msg.id} style={{display:"flex",flexDirection:isMe?"row-reverse":"row",gap:7,alignItems:"flex-end"}} onMouseEnter={()=>setHovId(msg.id)} onMouseLeave={()=>{setHovId(null);setShowEmoji(null);}}>
            {!grpd&&!isMe?<Av u={sender} size={26}/>:<div style={{width:26,flexShrink:0}}/>}
            <div style={{maxWidth:"65%",display:"flex",flexDirection:"column",alignItems:isMe?"flex-end":"flex-start"}}>
              {!grpd&&<span style={{fontSize:9,color:T.textMuted,marginBottom:2,paddingLeft:isMe?0:3}}>{isMe?"You":sender.name} · {timeAgo(msg.ts)}{msg.edited?" (edited)":""}</span>}
              {replyMsg&&<div style={{fontSize:9,color:T.textSecondary,background:T.card,borderRadius:"5px 5px 0 0",padding:"3px 9px",borderLeft:`2px solid ${T.accent}`,maxWidth:"100%",marginBottom:1}}>↩ {replyMsg.text?.slice(0,50)}{replyMsg.text?.length>50?"…":""}</div>}
              {editingId===msg.id
                ?<div style={{display:"flex",gap:5,alignItems:"center"}}><input value={editText} onChange={e=>setEditText(e.target.value)} style={{...IS,fontSize:12,padding:"6px 10px"}} autoFocus/><Btn size="xs" onClick={()=>{onEdit(activeId,msg.id,editText);setEditingId(null);}}>Save</Btn><Btn size="xs" variant="ghost" onClick={()=>setEditingId(null)}>✕</Btn></div>
                :<div style={{background:msg.deleted?T.border:isMe?T.accent:T.card,borderRadius:isMe?"11px 11px 2px 11px":"11px 11px 11px 2px",padding:"8px 12px",opacity:msg.deleted?0.5:1}}>
                  <div style={{fontSize:12,color:msg.deleted?T.textMuted:isMe?"#fff":T.textPrimary,lineHeight:1.5,wordBreak:"break-word",fontStyle:msg.deleted?"italic":"normal"}}>{msg.text}</div>
                </div>}
              {/* Reactions */}
              <div style={{display:"flex",gap:3,marginTop:3,flexWrap:"wrap",justifyContent:isMe?"flex-end":"flex-start"}}>
                {Object.entries(msg.reactions||{}).filter(([,u])=>u.length>0).map(([emoji,uids])=><button key={emoji} onClick={()=>onReact(activeId,msg.id,emoji)} style={{background:uids.includes(user.id)?T.accentDim:T.card,border:`1px solid ${uids.includes(user.id)?T.accent:T.border}`,borderRadius:99,padding:"2px 7px",cursor:"pointer",fontSize:11,display:"flex",alignItems:"center",gap:2,color:T.textSecondary}}>{emoji}<span style={{fontSize:9}}>{uids.length}</span></button>)}
                {hovId===msg.id&&!msg.deleted&&<div style={{display:"flex",gap:2,position:"relative"}}>
                  <button onClick={()=>setShowEmoji(showEmoji===msg.id?null:msg.id)} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:99,padding:"2px 6px",cursor:"pointer",fontSize:11}}>😊</button>
                  <button onClick={()=>setReplyTo(msg.id)} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:99,padding:"2px 6px",cursor:"pointer",fontSize:11}}>↩</button>
                  {isMe&&<><button onClick={()=>{setEditingId(msg.id);setEditText(msg.text);}} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:99,padding:"2px 6px",cursor:"pointer",fontSize:11}}>✏</button>
                  <button onClick={()=>onDelete(activeId,msg.id)} style={{background:T.dangerDim,border:`1px solid ${T.danger}25`,borderRadius:99,padding:"2px 6px",cursor:"pointer",fontSize:11,color:T.danger}}>🗑</button></>}
                  {showEmoji===msg.id&&<div style={{position:"absolute",bottom:"120%",left:0,background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusSm,padding:"6px 8px",display:"flex",gap:3,zIndex:100,boxShadow:"0 8px 20px rgba(0,0,0,0.4)",flexWrap:"wrap",width:180}}>
                    {EMOJIS.map(e=><button key={e} onClick={()=>{onReact(activeId,msg.id,e);setShowEmoji(null);}} style={{background:"none",border:"none",cursor:"pointer",fontSize:16,padding:"2px 3px",borderRadius:5}}>{e}</button>)}
                  </div>}
                </div>}
              </div>
            </div>
          </div>;
        })}
        <div ref={bottomRef}/>
      </div>

      {/* Reply indicator */}
      {replyTo&&<div style={{padding:"5px 14px",background:T.card,borderTop:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:10,color:T.textSecondary}}>↩ Replying: {msgs.find(m=>m.id===replyTo)?.text?.slice(0,50)}</span>
        <button onClick={()=>setReplyTo(null)} style={{background:"none",border:"none",cursor:"pointer",color:T.textMuted,fontSize:13}}>✕</button>
      </div>}

      {/* Input */}
      <div style={{padding:"10px 14px",borderTop:`1px solid ${T.border}`,display:"flex",gap:8,alignItems:"flex-end",background:T.card}}>
        <Av u={user} size={26}/>
        <div style={{flex:1,position:"relative"}}>
          <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(input.trim()){onSend(activeId,input,replyTo);setInput("");setReplyTo(null);}}}} placeholder="Message… (Enter to send, Shift+Enter for newline)" rows={1} style={{width:"100%",padding:"8px 40px 8px 12px",background:T.bg,border:`1px solid ${T.borderLight}`,borderRadius:T.radius,fontSize:12,fontFamily:T.font,color:T.textPrimary,outline:"none",resize:"none",boxSizing:"border-box",lineHeight:1.5}}/>
          <button onClick={()=>{if(input.trim()){onSend(activeId,input,replyTo);setInput("");setReplyTo(null);}}} style={{position:"absolute",right:7,bottom:7,background:T.accent,border:"none",borderRadius:6,width:24,height:24,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:11}}>→</button>
        </div>
      </div>
    </div>

    {showCreate&&<CreateChannelModal user={user} orgMembers={orgMembers.filter(m=>m.id!==user.id)} onCreate={(name,type,ids)=>{const id=onCreate(name,type,ids);setActiveId(Object.keys(channels).at(-1)||"ch_general");setShowCreate(false);}} onClose={()=>setShowCreate(false)}/>}
  </div>;
}

/* ══════════════════════════════════
   VIEW: ANNOUNCEMENTS
══════════════════════════════════ */
function AnnView({user,users,ann,onPost}) {
  const [showM,setShowM]=useState(false);
  const canPost=user.role==="MANAGER"||user.role==="ADMIN";
  const pinned=ann.filter(a=>a.pinned), rest=ann.filter(a=>!a.pinned);
  const tCfg={info:{c:T.accent,icon:"ℹ"},warning:{c:T.warning,icon:"⚠"},success:{c:T.success,icon:"✓"}};
  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>Announcements</h3>
      {canPost&&<Btn size="sm" variant="success" onClick={()=>setShowM(true)}>＋ Post</Btn>}
    </div>
    {!canPost&&<div style={{padding:"9px 14px",background:T.accentDim,border:`1px solid ${T.accent}25`,borderRadius:T.radiusSm,fontSize:11,color:T.textSecondary}}>ℹ Only Managers and Team Leaders can post announcements.</div>}
    {pinned.length>0&&<div><div style={{fontSize:9,fontWeight:700,color:T.warning,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>📌 Pinned</div>{pinned.map(a=><AnnCard key={a.id} a={a} users={users} tCfg={tCfg}/>)}</div>}
    {rest.map(a=><AnnCard key={a.id} a={a} users={users} tCfg={tCfg}/>)}
    {ann.length===0&&<Card><p style={{textAlign:"center",color:T.textMuted,padding:"24px 0",margin:0,fontSize:12}}>No announcements yet.</p></Card>}
    {showM&&<AnnModal onSave={data=>{onPost(data);setShowM(false);}} onClose={()=>setShowM(false)}/>}
  </div>;
}
function AnnCard({a,users,tCfg}) {
  const auth=users[a.createdBy], c=tCfg[a.type]||tCfg.info;
  return <Card style={{marginBottom:10,borderLeft:`3px solid ${c.c}`}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
      <div style={{display:"flex",alignItems:"center",gap:7}}><span style={{color:c.c,fontSize:16}}>{c.icon}</span><span style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{a.title}</span>{a.pinned&&<Badge label="Pinned" color={T.warning} size="xs"/>}</div>
      <span style={{fontSize:10,color:T.textMuted}}>{timeAgo(a.ts)}</span>
    </div>
    <p style={{margin:"0 0 8px",fontSize:12,color:T.textSecondary,lineHeight:1.6}}>{a.body}</p>
    {auth&&<div style={{display:"flex",alignItems:"center",gap:6}}><Av u={auth} size={18}/><span style={{fontSize:10,color:T.textMuted}}>{auth.name} · {ROLE_LABEL[auth.role]}</span></div>}
  </Card>;
}

/* ══════════════════════════════════
   VIEW: CALENDAR
══════════════════════════════════ */
function CalView({tasks}) {
  const today=new Date();
  const [month,setMonth]=useState(today.getMonth());
  const [year,setYear]=useState(today.getFullYear());
  const first=new Date(year,month,1).getDay();
  const dim=new Date(year,month+1,0).getDate();
  const cells=[...Array(first).fill(null),...Array(dim).fill(0).map((_,i)=>i+1)];
  const weeks=[]; for(let i=0;i<cells.length;i+=7)weeks.push(cells.slice(i,i+7));
  const tbd=useMemo(()=>{const m={};tasks.forEach(t=>{if(!t.dueDate)return;const d=new Date(t.dueDate);if(d.getMonth()===month&&d.getFullYear()===year){const k=d.getDate();if(!m[k])m[k]=[];m[k].push(t);}});return m;},[tasks,month,year]);
  const MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <Card>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
        <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>{MN[month]} {year}</h3>
        <div style={{display:"flex",gap:6}}>
          <Btn size="sm" variant="ghost" onClick={()=>month===0?[setMonth(11),setYear(y=>y-1)]:setMonth(m=>m-1)}>‹</Btn>
          <Btn size="sm" variant="ghost" onClick={()=>{setMonth(today.getMonth());setYear(today.getFullYear());}}>Today</Btn>
          <Btn size="sm" variant="ghost" onClick={()=>month===11?[setMonth(0),setYear(y=>y+1)]:setMonth(m=>m+1)}>›</Btn>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:2}}>{DN.map(d=><div key={d} style={{textAlign:"center",fontSize:9,fontWeight:700,color:T.textMuted,padding:"3px 0",letterSpacing:"0.05em"}}>{d}</div>)}</div>
      {weeks.map((week,wi)=><div key={wi} style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:2}}>
        {week.map((day,di)=>{
          const isToday=day&&day===today.getDate()&&month===today.getMonth()&&year===today.getFullYear();
          const dt=day?tbd[day]||[]:[];
          return <div key={di} style={{minHeight:62,background:day?T.bg:"transparent",borderRadius:T.radiusSm,padding:day?"5px 4px":0,border:isToday?`1.5px solid ${T.accent}`:day?`1px solid ${T.border}`:"none"}}>
            {day&&<><div style={{fontSize:10,fontWeight:isToday?800:500,color:isToday?T.accent:T.textSecondary,marginBottom:2}}>{day}</div>
            {dt.slice(0,2).map(t=>{const pr={CRITICAL:T.danger,HIGH:T.warning,MEDIUM:T.accent,LOW:T.success}[t.priority]||T.accent;return <div key={t.id} style={{fontSize:8,color:pr,background:pr+"18",borderRadius:3,padding:"1px 3px",marginBottom:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:600}}>{t.title}</div>;})}
            {dt.length>2&&<div style={{fontSize:8,color:T.textMuted}}>+{dt.length-2}</div>}</>}
          </div>;
        })}
      </div>)}
    </Card>
  </div>;
}

/* ══════════════════════════════════
   VIEW: MEMBERS
══════════════════════════════════ */
function MembersView({user,users,orgTeams,tasks,memberStats,compliments,onRate,onRemove,setModal}) {
  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>Members & Ratings</h3>
    {orgTeams.map(team=>{
      const ids=[team.leaderId,...team.memberIds];
      const tr=calcTeamRating(team,memberStats);
      const leader=users[team.leaderId];
      const tc=compliments.filter(c=>c.teamId===team.id)[0];
      return <Card key={team.id} style={{marginBottom:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <Av u={leader} size={36}/>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{team.name}</div>
              <div style={{fontSize:11,color:T.textSecondary}}>Leader: <span style={{color:T.gold,fontWeight:700}}>{leader?.name||"No Leader (Manager Acting)"}</span></div>
              <Stars value={tr} size={13}/>
            </div>
          </div>
          <div style={{textAlign:"right"}}><div style={{fontSize:20,fontWeight:800,color:T.gold}}>{tr}</div><div style={{fontSize:9,color:T.textMuted}}>Team Rating</div></div>
        </div>
        {tc&&<div style={{padding:"8px 12px",background:T.goldDim,border:`1px solid ${T.gold}25`,borderRadius:T.radiusSm,fontSize:11,color:T.gold,marginBottom:12}}>🏆 {tc.reason.slice(0,90)}</div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:10}}>
          {ids.map(uid=>{
            const m=users[uid]; if(!m)return null;
            const isLeader=team.leaderId===uid;
            const mr=calcAutoRating(memberStats[uid]);
            const st=memberStats[uid];
            const canRemove=user.role==="ADMIN"&&team.leaderId===user.id&&!isLeader;
            return <div key={uid} style={{background:T.bg,borderRadius:T.radiusSm,padding:"12px 14px",border:`1px solid ${T.border}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <Av u={m} size={34}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:12,fontWeight:700,color:T.textPrimary}}>{m.name}</div>
                  <Badge label={isLeader?"Team Leader":ROLE_LABEL[m.role]} color={isLeader?T.gold:ROLE_COLOR[m.role]} size="xs"/>
                </div>
                {canRemove&&<button onClick={()=>{if(window.confirm(`Remove ${m.name}?`))onRemove(team.id,uid);}} style={{background:T.dangerDim,border:`1px solid ${T.danger}25`,color:T.danger,fontSize:9,fontWeight:700,borderRadius:T.radiusSm,padding:"3px 7px",cursor:"pointer"}}>Remove</button>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                <div style={{flex:1}}><ProgressBar value={mr} color={m.color} h={4}/></div>
                <span style={{fontSize:12,fontWeight:800,color:T.gold}}>{mr}</span>
              </div>
              <Stars value={mr} size={11}/>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4,marginTop:8}}>
                {[{l:"Done",v:st?.tasksDone||0},{l:"On-time",v:st?.onTimeDone||0},{l:"Rejects",v:st?.rejections||0}].map(s=><div key={s.l} style={{background:T.card,borderRadius:5,padding:"5px",textAlign:"center",border:`1px solid ${T.border}`}}><div style={{fontSize:13,fontWeight:800,color:T.textPrimary}}>{s.v}</div><div style={{fontSize:8,color:T.textSecondary}}>{s.l}</div></div>)}
              </div>
              {(user.role==="ADMIN"||user.role==="MANAGER")&&<Btn size="xs" variant="gold" style={{width:"100%",justifyContent:"center",marginTop:8}} onClick={()=>setModal({type:"rateUser",data:m})}>⭐ Rate</Btn>}
            </div>;
          })}
        </div>
      </Card>;
    })}
  </div>;
}

/* ══════════════════════════════════
   VIEW: TRACKING (Manager)
══════════════════════════════════ */
function TrackingView({user,users,orgTeams,tasks,memberStats,complaints,compliments,swaps,warnings,onSendVoteReq,onComplaintVote,onResolve,onCompliment,onProposeSwap,onSwapVote,setModal}) {
  const [tab,setTab]=useState("overview");
  const TABS=["overview","tasks","complaints","swaps","compliments"];

  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>Manager Tracking</h3>
      <div style={{display:"flex",gap:6}}>
        <Btn size="sm" variant="gold" onClick={()=>setModal({type:"giveCompliment"})}>🏆 Compliment</Btn>
        <Btn size="sm" variant="danger" onClick={()=>setModal({type:"proposeSwap"})}>🔄 Swap Leader</Btn>
      </div>
    </div>
    <div style={{display:"flex",gap:2,background:T.card,border:`1px solid ${T.border}`,borderRadius:T.radiusSm,padding:3}}>
      {TABS.map(t=><button key={t} onClick={()=>setTab(t)} style={{padding:"6px 14px",borderRadius:6,border:"none",background:tab===t?T.accent:"transparent",color:tab===t?"#fff":T.textSecondary,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:T.font,textTransform:"capitalize"}}>{t}{t==="complaints"&&complaints.filter(c=>c.status==="OPEN"||c.status==="VOTING").length>0?" 🔴":""}</button>)}
    </div>

    {tab==="overview"&&<div style={{display:"flex",flexDirection:"column",gap:12}}>
      {orgTeams.map(team=>{
        const tt=tasks.filter(t=>t.assignedToTeamId===team.id);
        const done=tt.filter(t=>t.status==="DONE").length;
        const pct=tt.length?Math.round((done/tt.length)*100):0;
        const leader=users[team.leaderId];
        const tr=calcTeamRating(team,memberStats);
        return <Card key={team.id}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <Av u={leader} size={40}/>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{team.name}</div>
                <div style={{fontSize:11,color:T.textSecondary}}>Leader: <span style={{color:T.gold,fontWeight:700}}>{leader?.name||<span style={{color:T.warning}}>Manager (Acting)</span>}</span></div>
                <Stars value={tr} size={12}/>
              </div>
            </div>
            <div style={{textAlign:"right"}}><div style={{fontSize:22,fontWeight:800,color:T.gold}}>{tr}</div><div style={{fontSize:9,color:T.textMuted}}>Team Score</div></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
            {[{l:"Total",v:tt.length,c:T.textPrimary},{l:"In Progress",v:tt.filter(t=>t.status==="IN_PROGRESS").length,c:T.accent},{l:"Done",v:done,c:T.success},{l:"Members",v:team.memberIds.length+1,c:T.purple}].map(s=><div key={s.l} style={{background:T.bg,borderRadius:T.radiusSm,padding:"8px",textAlign:"center",border:`1px solid ${T.border}`}}><div style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}</div><div style={{fontSize:9,color:T.textSecondary}}>{s.l}</div></div>)}
          </div>
          <div style={{marginBottom:4}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:10,color:T.textSecondary}}>Completion</span><span style={{fontSize:10,fontWeight:700,color:T.accent}}>{pct}%</span></div><ProgressBar value={pct} h={5}/></div>
          {/* reported tasks */}
          {tt.filter(t=>t.leaderReported).map(t=><div key={t.id} style={{marginTop:8,padding:"6px 10px",background:T.successDim,border:`1px solid ${T.success}25`,borderRadius:T.radiusSm,fontSize:11,color:T.success}}>✓ Leader reported done: <b>{t.title}</b></div>)}
        </Card>;
      })}
    </div>}

    {tab==="tasks"&&<Card>
      <STitle>All Tasks</STitle>
      {tasks.map((t,i)=>{
        const s={TODO:{l:"To Do",c:T.textMuted},IN_PROGRESS:{l:"In Progress",c:T.accent},PROOF_SUBMITTED:{l:"Proof Sub.",c:T.purple},DONE:{l:"Done",c:T.success},BLOCKED:{l:"Blocked",c:T.danger}}[t.status]||{l:t.status,c:T.textMuted};
        const team=orgTeams.find(tm=>tm.id===t.assignedToTeamId);
        return <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:i<tasks.length-1?`1px solid ${T.border}`:"none"}}>
          <div style={{width:5,height:5,borderRadius:"50%",background:s.c,flexShrink:0}}/>
          <div style={{flex:1}}><div style={{fontSize:12,fontWeight:600,color:T.textPrimary}}>{t.title}</div><div style={{fontSize:10,color:T.textSecondary}}>{team?.name} · {t.dueDate?`Due ${new Date(t.dueDate).toLocaleDateString("en-GB")}`:"No due date"}</div></div>
          <Badge label={s.l} color={s.c} size="xs"/>
          {t.leaderReported&&<Badge label="✓ Reported" color={T.success} size="xs"/>}
        </div>;
      })}
    </Card>}

    {tab==="complaints"&&<ComplaintsManagerView users={users} orgTeams={orgTeams} complaints={complaints} onSendVoteReq={onSendVoteReq} onComplaintVote={onComplaintVote} onResolve={onResolve}/>}

    {tab==="swaps"&&<SwapsView user={user} users={users} orgTeams={orgTeams} swaps={swaps} onVote={onSwapVote} setModal={setModal}/>}

    {tab==="compliments"&&<div style={{display:"flex",flexDirection:"column",gap:10}}>
      {compliments.length===0&&<Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>No compliments given yet.</p></Card>}
      {compliments.map(c=>{const team=orgTeams.find(t=>t.id===c.teamId);return <Card key={c.id} glow={T.gold}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}><span style={{fontSize:28}}>🏆</span><div><div style={{fontSize:13,fontWeight:700,color:T.gold}}>{team?.name}</div><div style={{fontSize:10,color:T.textMuted}}>{c.month} · {c.points} pts</div></div></div>
        <p style={{margin:0,fontSize:12,color:T.textSecondary,lineHeight:1.6}}>{c.reason}</p>
      </Card>;})}
    </div>}
  </div>;
}

/* Complaints manager sub-view */
function ComplaintsManagerView({users,orgTeams,complaints,onSendVoteReq,onComplaintVote,onResolve}) {
  const [notes,setNotes]=useState({});
  if(complaints.length===0) return <Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>No complaints raised.</p></Card>;
  return <div style={{display:"flex",flexDirection:"column",gap:12}}>
    {complaints.map(c=>{
      const raiser=users[c.raisedBy], leader=users[c.againstLeader], team=orgTeams.find(t=>t.id===c.teamId);
      const teamMemberIds=team?team.memberIds:[];
      const statusColor={OPEN:T.danger,VOTING:T.warning,CHANGE_APPROVED:T.success,CHANGE_REJECTED:T.textMuted,RESOLVED:T.success}[c.status]||T.textMuted;
      const yesVotes=Object.values(c.votes||{}).filter(v=>v==="yes").length;
      const totalVoters=teamMemberIds.length;
      return <Card key={c.id} style={{borderLeft:`3px solid ${statusColor}`}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
          <div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{c.subject}</div>
          <Badge label={c.status.replace("_"," ")} color={statusColor} size="xs"/>
        </div>
        <p style={{margin:"0 0 10px",fontSize:12,color:T.textSecondary,lineHeight:1.6}}>{c.detail}</p>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:10,flexWrap:"wrap"}}>
          {raiser&&<div style={{display:"flex",alignItems:"center",gap:5}}><Av u={raiser} size={18}/><span style={{fontSize:11,color:T.textSecondary}}>From: {raiser.name}</span></div>}
          {leader&&<span style={{fontSize:11,color:T.warning}}>Against: {leader.name}</span>}
          {team&&<span style={{fontSize:11,color:T.textMuted}}>{team.name}</span>}
          <span style={{fontSize:10,color:T.textMuted,marginLeft:"auto"}}>{timeAgo(c.ts)}</span>
        </div>

        {/* OPEN: manager sends vote request */}
        {c.status==="OPEN"&&<div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}>
          <Btn size="sm" variant="warning" onClick={()=>onSendVoteReq(c.id)}>📨 Send Vote Request to Team</Btn>
          <span style={{fontSize:10,color:T.textMuted}}>Team members will vote on leadership change</span>
        </div>}

        {/* VOTING: show vote progress */}
        {c.status==="VOTING"&&<div style={{padding:"10px 14px",background:T.warningDim,border:`1px solid ${T.warning}25`,borderRadius:T.radiusSm,marginBottom:10}}>
          <div style={{fontSize:11,fontWeight:700,color:T.warning,marginBottom:6}}>📊 Team Vote in Progress</div>
          <div style={{fontSize:11,color:T.textSecondary,marginBottom:8}}>Members are voting on leadership change. Majority decides.</div>
          <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:6}}><span style={{fontSize:11,color:T.textPrimary}}>Yes: <b style={{color:T.success}}>{yesVotes}</b> / No: <b style={{color:T.danger}}>{Object.values(c.votes||{}).filter(v=>v==="no").length}</b> / Pending: <b>{totalVoters-Object.keys(c.votes||{}).length}</b></span></div>
          {teamMemberIds.map(mid=>{const m=users[mid];if(!m)return null; return <div key={mid} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:`1px solid ${T.border}`}}>
            <Av u={m} size={18}/>
            <span style={{fontSize:11,color:T.textSecondary,flex:1}}>{m.name}</span>
            {c.votes[mid]?<Badge label={c.votes[mid]==="yes"?"Yes ✓":"No ✗"} color={c.votes[mid]==="yes"?T.success:T.danger} size="xs"/>:<span style={{fontSize:10,color:T.textMuted}}>Pending</span>}
          </div>;})}
        </div>}

        {(c.status==="CHANGE_APPROVED"||c.status==="CHANGE_REJECTED")&&<div style={{padding:"8px 12px",background:c.status==="CHANGE_APPROVED"?T.successDim:T.dangerDim,borderRadius:T.radiusSm,fontSize:11,color:c.status==="CHANGE_APPROVED"?T.success:T.danger,marginBottom:8}}>
          {c.status==="CHANGE_APPROVED"?"✓ Majority voted YES — leadership change approved. Proceed with leader swap.":"✗ Majority voted NO — no leadership change."}
        </div>}

        {c.status!=="RESOLVED"&&<div style={{display:"flex",gap:6,alignItems:"center"}}>
          <input value={notes[c.id]||""} onChange={e=>setNotes(p=>({...p,[c.id]:e.target.value}))} placeholder="Resolution note…" style={{...IS,flex:1,fontSize:11,padding:"6px 10px"}}/>
          <Btn size="sm" variant="success" onClick={()=>onResolve(c.id,notes[c.id]||"")}>Resolve</Btn>
        </div>}
        {c.managerNote&&<div style={{marginTop:8,fontSize:11,color:T.success}}>✓ {c.managerNote}</div>}
      </Card>;
    })}
  </div>;
}

/* Swaps sub-view */
function SwapsView({user,users,orgTeams,swaps,onVote,setModal}) {
  if(swaps.length===0) return <Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>No leader swap proposals yet. <button onClick={()=>setModal({type:"proposeSwap"})} style={{background:"none",border:"none",cursor:"pointer",color:T.accent,fontSize:12,fontWeight:700}}>Propose one →</button></p></Card>;
  return <div style={{display:"flex",flexDirection:"column",gap:10}}>
    {swaps.map(sw=>{
      const fromTeam=orgTeams.find(t=>t.id===sw.fromTeamId);
      const toTeam=orgTeams.find(t=>t.id===sw.toTeamId);
      const newL=users[sw.newLeaderId];
      const sc={PENDING_VOTES:T.warning,APPROVED:T.success,REJECTED:T.danger,executed:T.success}[sw.status]||T.textMuted;
      const fromIds=fromTeam?[fromTeam.leaderId,...fromTeam.memberIds]:[];
      const toIds=toTeam?[toTeam.leaderId,...toTeam.memberIds]:[];
      const fromYes=Object.values(sw.fromVotes||{}).filter(v=>v==="yes").length;
      const toYes=Object.values(sw.toVotes||{}).filter(v=>v==="yes").length;
      return <Card key={sw.id} style={{borderLeft:`3px solid ${sc}`}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>Leader Swap Proposal</div>
          <Badge label={sw.executionDone?"Executed":sw.status.replace("_"," ")} color={sc} size="xs"/>
        </div>
        <div style={{fontSize:12,color:T.textSecondary,marginBottom:10}}>
          Team: <b style={{color:T.textPrimary}}>{fromTeam?.name}</b>
          {toTeam&&<> ↔ <b style={{color:T.textPrimary}}>{toTeam.name}</b></>}
          {newL&&<> · New Leader: <b style={{color:T.gold}}>{newL.name}</b></>}
        </div>
        {sw.status==="PENDING_VOTES"&&!sw.executionDone&&<div>
          <div style={{fontSize:11,color:T.warning,marginBottom:10}}>⏳ Awaiting team consent votes. Both teams must have majority YES.</div>
          {/* From team votes */}
          {fromTeam&&<div style={{marginBottom:10}}>
            <div style={{fontSize:10,fontWeight:700,color:T.textMuted,textTransform:"uppercase",marginBottom:6}}>{fromTeam.name} — Yes: {fromYes}/{fromIds.length}</div>
            {fromIds.map(mid=>{const m=users[mid];if(!m)return null;return <div key={mid} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:`1px solid ${T.border}`}}>
              <Av u={m} size={18}/><span style={{fontSize:11,color:T.textSecondary,flex:1}}>{m.name}</span>
              {sw.fromVotes[mid]?<Badge label={sw.fromVotes[mid]==="yes"?"Yes":"No"} color={sw.fromVotes[mid]==="yes"?T.success:T.danger} size="xs"/>:<div style={{display:"flex",gap:4}}><Btn size="xs" variant="success" onClick={()=>onVote(sw.id,sw.fromTeamId,mid,"yes")}>Yes</Btn><Btn size="xs" variant="danger" onClick={()=>onVote(sw.id,sw.fromTeamId,mid,"no")}>No</Btn></div>}
            </div>;})}
          </div>}
          {toTeam&&<div>
            <div style={{fontSize:10,fontWeight:700,color:T.textMuted,textTransform:"uppercase",marginBottom:6}}>{toTeam.name} — Yes: {toYes}/{toIds.length}</div>
            {toIds.map(mid=>{const m=users[mid];if(!m)return null;return <div key={mid} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:`1px solid ${T.border}`}}>
              <Av u={m} size={18}/><span style={{fontSize:11,color:T.textSecondary,flex:1}}>{m.name}</span>
              {sw.toVotes[mid]?<Badge label={sw.toVotes[mid]==="yes"?"Yes":"No"} color={sw.toVotes[mid]==="yes"?T.success:T.danger} size="xs"/>:<div style={{display:"flex",gap:4}}><Btn size="xs" variant="success" onClick={()=>onVote(sw.id,sw.toTeamId,mid,"yes")}>Yes</Btn><Btn size="xs" variant="danger" onClick={()=>onVote(sw.id,sw.toTeamId,mid,"no")}>No</Btn></div>}
            </div>;})}
          </div>}
        </div>}
        {(sw.status==="APPROVED"||sw.executionDone)&&<div style={{padding:"8px 12px",background:T.successDim,borderRadius:T.radiusSm,fontSize:11,color:T.success}}>✓ Approved & executed. {newL?.name} is now Team Leader of {fromTeam?.name}.</div>}
        {sw.status==="REJECTED"&&<div style={{padding:"8px 12px",background:T.dangerDim,borderRadius:T.radiusSm,fontSize:11,color:T.danger}}>✗ Rejected by team vote.</div>}
      </Card>;
    })}
  </div>;
}

/* ══════════════════════════════════
   VIEW: WARNINGS
══════════════════════════════════ */
function WarningsManagerView({user,users,orgMembers,warnings,setModal}) {
  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>Warnings Sent</h3>
      <Btn size="sm" variant="danger" onClick={()=>setModal({type:"sendWarning"})}>⚠ Send Warning</Btn>
    </div>
    {warnings.length===0&&<Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>No warnings sent yet.</p></Card>}
    {warnings.map(w=>{const to=users[w.to];const from=users[w.from];return <Card key={w.id} glow={T.warning}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <div style={{fontSize:13,fontWeight:700,color:T.warning}}>⚠ {w.subject}</div>
        <Badge label={w.read?"Read":"Unread"} color={w.read?T.success:T.danger} size="xs"/>
      </div>
      <p style={{margin:"0 0 10px",fontSize:12,color:T.textSecondary,lineHeight:1.6}}>{w.reason}</p>
      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        {to&&<div style={{display:"flex",alignItems:"center",gap:6}}><Av u={to} size={20}/><span style={{fontSize:11,color:T.textSecondary}}>To: {to.name}</span></div>}
        <span style={{fontSize:10,color:T.textMuted,marginLeft:"auto"}}>{timeAgo(w.ts)}</span>
      </div>
    </Card>;})}
  </div>;
}

function WarningsInboxView({user,users,warnings,onRead}) {
  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>My Warnings</h3>
    {warnings.length===0&&<Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>No warnings received. Keep up the good work! 🎉</p></Card>}
    {warnings.map(w=>{const from=users[w.from];return <Card key={w.id} glow={!w.read?T.danger:undefined} style={{borderLeft:`3px solid ${w.read?T.border:T.danger}`}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <div style={{fontSize:13,fontWeight:700,color:T.danger}}>⚠ {w.subject}</div>
        <Badge label={w.read?"Read":"New"} color={w.read?T.textMuted:T.danger} size="xs"/>
      </div>
      <p style={{margin:"0 0 10px",fontSize:12,color:T.textSecondary,lineHeight:1.6}}>{w.reason}</p>
      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        {from&&<div style={{display:"flex",alignItems:"center",gap:6}}><Av u={from} size={20}/><span style={{fontSize:11,color:T.textSecondary}}>From: {from.name}</span></div>}
        <span style={{fontSize:10,color:T.textMuted,marginLeft:"auto"}}>{timeAgo(w.ts)}</span>
        {!w.read&&<Btn size="xs" variant="ghost" onClick={()=>onRead(w.id)}>Mark Read</Btn>}
      </div>
    </Card>;})}
  </div>;
}

/* ══════════════════════════════════
   VIEW: COMPLAINTS (Member)
══════════════════════════════════ */
function ComplaintsView({user,users,orgTeams,orgMembers,complaints,onRaise,swaps,onVote}) {
  const [showM,setShowM]=useState(false);
  const myTeam=orgTeams.find(t=>t.memberIds.includes(user.id));
  const leader=myTeam?users[myTeam.leaderId]:null;
  // Check if there's an active swap vote involving this user's team
  const mySwap=swaps.find(sw=>sw.fromTeamId===myTeam?.id&&sw.status==="PENDING_VOTES"&&!sw.fromVotes?.[user.id]);

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <h3 style={{margin:0,fontSize:14,fontWeight:700,color:T.textPrimary}}>My Complaints</h3>
      <Btn size="sm" variant="danger" onClick={()=>setShowM(true)}>⚠ Raise Complaint</Btn>
    </div>
    <div style={{padding:"9px 14px",background:T.dangerDim,border:`1px solid ${T.danger}25`,borderRadius:T.radiusSm,fontSize:11,color:T.danger}}>
      🔒 Complaints are private and sent directly to the Manager. Use this only for genuine concerns with your Team Leader.
    </div>

    {/* Active swap vote */}
    {mySwap&&<Card glow={T.warning}>
      <div style={{fontSize:13,fontWeight:700,color:T.warning,marginBottom:8}}>🗳 Leadership Vote in Progress</div>
      <div style={{fontSize:12,color:T.textSecondary,marginBottom:12}}>The Manager has requested your vote on a team leadership change. Your vote is confidential.</div>
      <div style={{display:"flex",gap:8}}>
        <Btn variant="success" onClick={()=>onVote(mySwap.id,myTeam.id,user.id,"yes")}>✓ Yes, I want a change in leadership</Btn>
        <Btn variant="danger" onClick={()=>onVote(mySwap.id,myTeam.id,user.id,"no")}>✗ No, I'm fine with current leadership</Btn>
      </div>
    </Card>}

    {/* Complaint voting */}
    {complaints.filter(c=>c.status==="VOTING"&&c.teamId===myTeam?.id&&!c.votes?.[user.id]&&c.raisedBy!==user.id).map(c=><Card key={c.id} glow={T.warning}>
      <div style={{fontSize:13,fontWeight:700,color:T.warning,marginBottom:8}}>🗳 Complaint Vote: {c.subject}</div>
      <p style={{fontSize:12,color:T.textSecondary,margin:"0 0 12px"}}>{c.detail}</p>
      <div style={{display:"flex",gap:8}}>
        <Btn variant="success" onClick={()=>onVote(c.id,user.id,"yes")}>✓ Yes, I want a change in leadership</Btn>
        <Btn variant="danger" onClick={()=>onVote(c.id,user.id,"no")}>✗ No, keep current leadership</Btn>
      </div>
    </Card>)}

    {complaints.length===0&&<Card><p style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:"24px 0"}}>You haven't raised any complaints.</p></Card>}
    {complaints.map(c=>{const against=users[c.againstLeader];return <Card key={c.id} style={{borderLeft:`3px solid ${c.status==="RESOLVED"?T.success:T.danger}`}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{c.subject}</div>
        <Badge label={c.status.replace("_"," ")} color={c.status==="RESOLVED"?T.success:T.danger} size="xs"/>
      </div>
      <p style={{margin:"0 0 8px",fontSize:12,color:T.textSecondary}}>{c.detail}</p>
      {against&&<div style={{fontSize:11,color:T.warning}}>Against: {against.name} · {timeAgo(c.ts)}</div>}
      {c.managerNote&&<div style={{marginTop:8,padding:"6px 10px",background:T.successDim,borderRadius:T.radiusSm,fontSize:11,color:T.success}}>Manager: {c.managerNote}</div>}
    </Card>;})}
    {showM&&<RaiseComplaintModal user={user} users={users} orgTeams={orgTeams} onRaise={d=>{onRaise(d);setShowM(false);}} onClose={()=>setShowM(false)}/>}
  </div>;
}

/* ══════════════════════════════════
   VIEW: AUDIT
══════════════════════════════════ */
function AuditView({audit}) {
  const col={task:T.success,proof:T.purple,member:T.warning,complaint:T.danger,swap:T.cyan,warning:T.danger,compliment:T.gold};
  return <Card><STitle>Audit Log</STitle>
    {audit.length===0&&<p style={{color:T.textMuted,textAlign:"center",padding:"24px 0",fontSize:12}}>No events.</p>}
    {audit.map(e=>{const c=col[e.action.split(":")[0]]||T.accent;return <div key={e.id} style={{display:"flex",gap:8,padding:"9px 0",borderBottom:`1px solid ${T.border}`,alignItems:"flex-start"}}>
      <div style={{width:5,height:5,borderRadius:"50%",background:c,marginTop:4,flexShrink:0}}/>
      <div style={{flex:1}}><span style={{fontSize:11,fontWeight:700,color:T.textPrimary}}>{e.by}</span><span style={{fontSize:11,color:T.textSecondary}}> · {e.action} · </span><span style={{fontSize:11,color:c,fontWeight:600}}>{e.detail}</span></div>
      <span style={{fontSize:10,color:T.textMuted,whiteSpace:"nowrap"}}>{timeAgo(e.ts)}</span>
    </div>;})}
  </Card>;
}

/* ══════════════════════════════════
   VIEW: SETTINGS
══════════════════════════════════ */
function SettingsView({user,org}) {
  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <Card><STitle>Organization</STitle>{[{l:"Name",v:org.name},{l:"Plan",v:org.plan},{l:"ID",v:org.id}].map(r=><div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${T.border}`}}><span style={{fontSize:12,color:T.textSecondary}}>{r.l}</span><span style={{fontSize:12,fontWeight:600,color:T.textPrimary}}>{r.v}</span></div>)}</Card>
    <Card><STitle>Your Profile</STitle><div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}><Av u={user} size={50}/><div><div style={{fontSize:14,fontWeight:700,color:T.textPrimary}}>{user.name}</div><div style={{fontSize:12,color:T.textSecondary,margin:"3px 0"}}>{user.email}</div><Badge label={ROLE_LABEL[user.role]} color={ROLE_COLOR[user.role]}/></div></div></Card>
    <Card><STitle>Permissions</STitle><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{(PERMISSIONS[user.role]||[]).map(p=><span key={p} style={{fontSize:10,color:T.success,background:T.successDim,border:`1px solid ${T.success}25`,borderRadius:99,padding:"2px 9px",fontFamily:T.mono}}>✓ {p}</span>)}</div></Card>
  </div>;
}

/* ══════════════════════════════════
   MODALS
══════════════════════════════════ */

/* Create Task (Manager only) */
function CreateTaskModal({user,orgTeams,users,onSave,onClose}) {
  const [form,setForm]=useState({title:"",desc:"",priority:"MEDIUM",assignedToTeamId:orgTeams[0]?.id||"",dueDate:"",tags:"",proofRequired:true,status:"TODO"});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  return <Modal title="Create Task" icon="📋" onClose={onClose}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{padding:"9px 12px",background:T.accentDim,border:`1px solid ${T.accent}25`,borderRadius:T.radiusSm,fontSize:11,color:T.accent}}>
        Manager assigns tasks to teams. The Team Leader will partition work into subtasks for members.
      </div>
      <div><label style={LS}>Title *</label><input style={IS} value={form.title} onChange={e=>set("title",e.target.value)} placeholder="Task title…"/></div>
      <div><label style={LS}>Description</label><textarea style={{...IS,resize:"vertical",minHeight:70}} value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="What needs to be done?"/></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div><label style={LS}>Priority</label><select style={IS} value={form.priority} onChange={e=>set("priority",e.target.value)}>{["CRITICAL","HIGH","MEDIUM","LOW"].map(p=><option key={p} value={p}>{p}</option>)}</select></div>
        <div><label style={LS}>Assign to Team</label><select style={IS} value={form.assignedToTeamId} onChange={e=>set("assignedToTeamId",e.target.value)}>{orgTeams.map(t=><option key={t.id} value={t.id}>{t.name} (Leader: {users[t.leaderId]?.name||"TBD"})</option>)}</select></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div><label style={LS}>Due Date</label><input type="date" style={IS} value={form.dueDate} onChange={e=>set("dueDate",e.target.value)}/></div>
        <div><label style={LS}>Tags</label><input style={IS} value={form.tags} onChange={e=>set("tags",e.target.value)} placeholder="design, bug, docs"/></div>
      </div>
      <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:12,color:T.textSecondary}}>
        <input type="checkbox" checked={form.proofRequired} onChange={e=>set("proofRequired",e.target.checked)}/> Require proof of completion
      </label>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",paddingTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={()=>{if(form.title.trim())onSave({...form,tags:form.tags.split(",").map(t=>t.trim()).filter(Boolean)});}}>Create Task</Btn>
      </div>
    </div>
  </Modal>;
}

/* Add Subtask */
function AddSubtaskModal({taskId,users,teamMembers,onAdd,onClose}) {
  const [title,setTitle]=useState("");
  const [assignedTo,setAssignedTo]=useState(teamMembers[0]?.id||"");
  return <Modal title="Add Subtask" icon="➕" onClose={onClose} width={420}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div><label style={LS}>Subtask Title *</label><input style={IS} value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?"/></div>
      <div><label style={LS}>Assign To</label><select style={IS} value={assignedTo} onChange={e=>setAssignedTo(e.target.value)}>
        {teamMembers.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
      </select></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={()=>{if(title.trim())onAdd(taskId,{title,assignedTo});}}>Add Subtask</Btn>
      </div>
    </div>
  </Modal>;
}

/* Submit Proof */
function ProofModal({task,stId,user,onSubmit,onClose}) {
  const [type,setType]=useState("link");
  const [value,setValue]=useState("");
  const [note,setNote]=useState("");
  const [file,setFile]=useState(null);
  const fileRef=useRef(null);

  const handleFile=e=>{
    const f=e.target.files[0];
    if(f){setFile(f);setValue(f.name);setType("file");}
  };

  return <Modal title="Submit Proof of Completion" icon="📎" onClose={onClose} width={500}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {task&&<div style={{padding:"10px 14px",background:T.bg,borderRadius:T.radiusSm,border:`1px solid ${T.border}`}}>
        <div style={{fontSize:12,fontWeight:700,color:T.textPrimary,marginBottom:3}}>{task.title}</div>
        <div style={{fontSize:11,color:T.textSecondary}}>{task.desc}</div>
      </div>}
      <div><label style={LS}>Proof Type</label>
        <div style={{display:"flex",gap:7}}>
          {[{id:"link",label:"🔗 Link"},{id:"description",label:"📝 Description"},{id:"file",label:"📁 File"}].map(pt=><button key={pt.id} onClick={()=>setType(pt.id)} style={{padding:"7px 14px",borderRadius:T.radiusSm,border:`1px solid ${type===pt.id?T.accent:T.border}`,background:type===pt.id?T.accentDim:"transparent",color:type===pt.id?T.accent:T.textSecondary,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:T.font}}>{pt.label}</button>)}
        </div>
      </div>
      {type==="link"&&<div><label style={LS}>URL / Link</label><input style={IS} value={value} onChange={e=>setValue(e.target.value)} placeholder="https://..."/></div>}
      {type==="description"&&<div><label style={LS}>Description</label><textarea style={{...IS,minHeight:90,resize:"vertical"}} value={value} onChange={e=>setValue(e.target.value)} placeholder="Describe what was done…"/></div>}
      {type==="file"&&<div>
        <label style={LS}>Attach File</label>
        <div style={{border:`2px dashed ${T.border}`,borderRadius:T.radiusSm,padding:"20px",textAlign:"center",cursor:"pointer",background:T.bg}} onClick={()=>fileRef.current?.click()}>
          {file?<div style={{fontSize:12,color:T.success,fontWeight:600}}>✓ {file.name} ({(file.size/1024).toFixed(1)} KB)</div>:<div style={{fontSize:12,color:T.textMuted}}>Click to browse or drag & drop<div style={{fontSize:10,marginTop:4}}>Any format accepted</div></div>}
        </div>
        <input ref={fileRef} type="file" style={{display:"none"}} onChange={handleFile} accept="*/*"/>
        {!file&&<input style={{...IS,marginTop:8}} value={value} onChange={e=>setValue(e.target.value)} placeholder="Or enter filename / reference manually…"/>}
      </div>}
      <div><label style={LS}>Additional Notes (optional)</label><input style={IS} value={note} onChange={e=>setNote(e.target.value)} placeholder="Notes for the team leader…"/></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="success" disabled={!value.trim()} onClick={()=>onSubmit(task.id,stId,{type,value:file?file.name:value,note,submittedBy:user.id,submittedAt:fi(new Date()),fileName:file?.name})}>Submit Proof</Btn>
      </div>
    </div>
  </Modal>;
}

/* Rate User */
function RateModal({member,onSave,onClose}) {
  const [score,setScore]=useState(3);
  const [note,setNote]=useState("");
  return <Modal title={`Rate ${member?.name}`} icon="⭐" onClose={onClose} width={400}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}><Av u={member} size={40}/><div><div style={{fontSize:13,fontWeight:700,color:T.textPrimary}}>{member?.name}</div><Badge label={ROLE_LABEL[member?.role]} color={ROLE_COLOR[member?.role]}/></div></div>
      <div>
        <label style={LS}>Quality Score (1-5)</label>
        <div style={{display:"flex",gap:6,marginTop:6}}>
          {[1,2,3,4,5].map(n=><button key={n} onClick={()=>setScore(n)} style={{width:34,height:34,borderRadius:T.radiusSm,border:`1px solid ${score>=n?T.gold:T.border}`,background:score>=n?T.goldDim:"transparent",color:score>=n?T.gold:T.textSecondary,cursor:"pointer",fontSize:18}}>{score>=n?"★":"☆"}</button>)}
        </div>
      </div>
      <div><label style={LS}>Note</label><textarea style={{...IS,minHeight:60,resize:"vertical"}} value={note} onChange={e=>setNote(e.target.value)} placeholder="Brief feedback…"/></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="gold" onClick={()=>onSave(member.id,score,note)}>Submit Rating</Btn>
      </div>
    </div>
  </Modal>;
}

/* Send Warning */
function SendWarningModal({users,orgMembers,onSend,onClose}) {
  const [toId,setToId]=useState(orgMembers.filter(m=>m.role!=="MANAGER")[0]?.id||"");
  const [subject,setSubject]=useState("");
  const [reason,setReason]=useState("");
  return <Modal title="Send Warning" icon="⚠" onClose={onClose} width={480}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{padding:"9px 12px",background:T.dangerDim,border:`1px solid ${T.danger}25`,borderRadius:T.radiusSm,fontSize:11,color:T.danger}}>
        ⚠ Warnings are formal. The recipient will be notified immediately.
      </div>
      <div><label style={LS}>Send To</label><select style={IS} value={toId} onChange={e=>setToId(e.target.value)}>
        {orgMembers.filter(m=>m.role!=="MANAGER").map(m=><option key={m.id} value={m.id}>{m.name} — {ROLE_LABEL[m.role]}</option>)}
      </select></div>
      <div><label style={LS}>Subject *</label><input style={IS} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Warning subject…"/></div>
      <div><label style={LS}>Reason / Description *</label><textarea style={{...IS,minHeight:90,resize:"vertical"}} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Describe the reason for this warning…"/></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" disabled={!subject.trim()||!reason.trim()} onClick={()=>onSend(toId,subject,reason)}>Send Warning</Btn>
      </div>
    </div>
  </Modal>;
}

/* Give Compliment */
function GiveComplimentModal({user,orgTeams,onGive,onClose}) {
  const [teamId,setTeamId]=useState(orgTeams[0]?.id||"");
  const [reason,setReason]=useState("");
  const [pts,setPts]=useState(80);
  return <Modal title="Give Team Compliment" icon="🏆" onClose={onClose} width={480}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{padding:"9px 12px",background:T.goldDim,border:`1px solid ${T.gold}25`,borderRadius:T.radiusSm,fontSize:11,color:T.gold}}>
        🌟 Criteria: deadline adherence, task completion rate, work quality & team collaboration.
      </div>
      <div><label style={LS}>Team</label><select style={IS} value={teamId} onChange={e=>setTeamId(e.target.value)}>{orgTeams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
      <div><label style={LS}>Reason / Achievement</label><textarea style={{...IS,minHeight:80,resize:"vertical"}} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Describe why this team deserves a compliment…"/></div>
      <div><label style={LS}>Performance Points: <b style={{color:T.gold}}>{pts}</b> / 100</label><input type="range" min="0" max="100" value={pts} onChange={e=>setPts(Number(e.target.value))} style={{width:"100%",accentColor:T.gold,marginTop:4}}/></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="gold" disabled={!reason.trim()} onClick={()=>onGive(teamId,reason,pts)}>Give Compliment 🎉</Btn>
      </div>
    </div>
  </Modal>;
}

/* Propose Swap */
function ProposeSwapModal({user,users,orgTeams,orgMembers,onPropose,onClose}) {
  const [fromTeamId,setFromTeamId]=useState(orgTeams[0]?.id||"");
  const [toTeamId,setToTeamId]=useState("");
  const [newLeaderId,setNewLeaderId]=useState("");
  const candidates=orgMembers.filter(m=>m.role!=="MANAGER");
  const fromTeam=orgTeams.find(t=>t.id===fromTeamId);
  return <Modal title="Propose Leader Swap" icon="🔄" onClose={onClose} width={500}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{padding:"9px 12px",background:T.dangerDim,border:`1px solid ${T.danger}25`,borderRadius:T.radiusSm,fontSize:11,color:T.danger}}>
        ⚠ Both teams must vote. Majority YES is required from each team to proceed. If no leader is available, Manager acts as temporary leader.
      </div>
      <div><label style={LS}>Team to change leader</label><select style={IS} value={fromTeamId} onChange={e=>setFromTeamId(e.target.value)}>{orgTeams.map(t=><option key={t.id} value={t.id}>{t.name} (current: {users[t.leaderId]?.name||"None"})</option>)}</select></div>
      <div><label style={LS}>New Team Leader</label><select style={IS} value={newLeaderId} onChange={e=>setNewLeaderId(e.target.value)}>
        <option value="">— Select —</option>
        {candidates.map(m=><option key={m.id} value={m.id}>{m.name} ({ROLE_LABEL[m.role]})</option>)}
      </select></div>
      <div><label style={LS}>Second affected team (optional)</label><select style={IS} value={toTeamId} onChange={e=>setToTeamId(e.target.value)}>
        <option value="">— None —</option>
        {orgTeams.filter(t=>t.id!==fromTeamId).map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
      </select></div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" disabled={!fromTeamId||!newLeaderId} onClick={()=>onPropose(fromTeamId,toTeamId||null,newLeaderId)}>Propose Swap</Btn>
      </div>
    </div>
  </Modal>;
}

/* Raise Complaint */
function RaiseComplaintModal({user,users,orgTeams,onRaise,onClose}) {
  const myTeam=orgTeams.find(t=>t.memberIds.includes(user.id));
  const leader=myTeam?users[myTeam.leaderId]:null;
  const [subject,setSubject]=useState("");
  const [detail,setDetail]=useState("");
  return <Modal title="Raise a Complaint" icon="📥" onClose={onClose} width={480}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {leader?<div style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:T.bg,borderRadius:T.radiusSm,border:`1px solid ${T.border}`}}>
        <Av u={leader} size={30}/><div><div style={{fontSize:12,fontWeight:700,color:T.textPrimary}}>{leader.name}</div><div style={{fontSize:10,color:T.textSecondary}}>Your Team Leader — {myTeam?.name}</div></div>
      </div>:<div style={{fontSize:12,color:T.warning}}>⚠ You are not assigned to a team.</div>}
      <div><label style={LS}>Subject *</label><input style={IS} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Brief summary of your concern…"/></div>
      <div><label style={LS}>Description *</label><textarea style={{...IS,minHeight:90,resize:"vertical"}} value={detail} onChange={e=>setDetail(e.target.value)} placeholder="Explain the issue in detail…"/></div>
      <div style={{padding:"8px 12px",background:T.warningDim,border:`1px solid ${T.warning}25`,borderRadius:T.radiusSm,fontSize:11,color:T.warning}}>
        ⚠ This complaint will be reviewed by the Manager. Majority team vote decides if a leadership change is needed.
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" disabled={!leader||!subject.trim()||!detail.trim()} onClick={()=>onRaise({againstLeader:leader?.id,teamId:myTeam?.id,subject,detail})}>Submit Complaint</Btn>
      </div>
    </div>
  </Modal>;
}

/* Create Channel */
function CreateChannelModal({user,orgMembers,onCreate,onClose}) {
  const [name,setName]=useState("");
  const [type,setType]=useState("custom");
  const [selected,setSelected]=useState([]);
  const toggle=id=>setSelected(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
  return <Modal title="Create Group Chat" icon="👥" onClose={onClose} width={460}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div><label style={LS}>Group Name *</label><input style={IS} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Design Team, Sprint Planning…"/></div>
      <div>
        <label style={LS}>Add Members</label>
        <div style={{maxHeight:200,overflowY:"auto",border:`1px solid ${T.border}`,borderRadius:T.radiusSm}}>
          {orgMembers.map(m=><div key={m.id} onClick={()=>toggle(m.id)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",cursor:"pointer",background:selected.includes(m.id)?T.accentDim:"transparent",borderBottom:`1px solid ${T.border}`}}>
            <Av u={m} size={24}/>
            <div style={{flex:1}}><div style={{fontSize:11,color:T.textPrimary,fontWeight:selected.includes(m.id)?700:500}}>{m.name}</div><div style={{fontSize:9,color:ROLE_COLOR[m.role]}}>{ROLE_LABEL[m.role]}</div></div>
            {selected.includes(m.id)&&<span style={{fontSize:14,color:T.accent}}>✓</span>}
          </div>)}
        </div>
        {selected.length>0&&<div style={{fontSize:10,color:T.accent,marginTop:4}}>{selected.length} member(s) selected</div>}
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn disabled={!name.trim()||selected.length===0} onClick={()=>onCreate(name,"custom",selected)}>Create Group</Btn>
      </div>
    </div>
  </Modal>;
}

/* Announcement Modal */
function AnnModal({onSave,onClose}) {
  const [form,setForm]=useState({title:"",body:"",type:"info",pinned:false});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  return <Modal title="Post Announcement" icon="📢" onClose={onClose}>
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div><label style={LS}>Title *</label><input style={IS} value={form.title} onChange={e=>set("title",e.target.value)} placeholder="Announcement title…"/></div>
      <div><label style={LS}>Message *</label><textarea style={{...IS,resize:"vertical",minHeight:80}} value={form.body} onChange={e=>set("body",e.target.value)} placeholder="Write your announcement…"/></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div><label style={LS}>Type</label><select style={IS} value={form.type} onChange={e=>set("type",e.target.value)}><option value="info">Info</option><option value="warning">Warning</option><option value="success">Success</option></select></div>
        <div style={{display:"flex",alignItems:"flex-end",paddingBottom:2}}><label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:12,color:T.textSecondary,fontFamily:T.font}}><input type="checkbox" checked={form.pinned} onChange={e=>set("pinned",e.target.checked)}/> Pin to top</label></div>
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="success" disabled={!form.title.trim()||!form.body.trim()} onClick={()=>onSave(form)}>Post</Btn>
      </div>
    </div>
  </Modal>;
}