import {readFile,writeFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const cleanRole=role=>role.replace(/^.*?\|\s*/,'').trim();
const welshRoles={'Director':'Cyfarwyddwr','Head Developer':'Prif Ddatblygwr','Co-Director':'Cyd-gyfarwyddwr','Developers':'Datblygwyr','Management':'Rheolwyr'};
export async function buildTeamPages(){
 const roster=JSON.parse(await readFile(new URL('assets/team.json',root),'utf8'));
 if(!roster.members?.length||new Set(roster.members.map(m=>m.id)).size!==roster.members.length)throw new Error('The team roster must contain distinct members.');
 const members=[...roster.members].sort((a,b)=>b.rank-a.rank||(cleanRole(a.role)==='Director'?-1:0)-(cleanRole(b.role)==='Director'?-1:0)||a.username.localeCompare(b.username));
 for(const member of members){
  if(!Number.isSafeInteger(member.id)||member.rank<roster.minimumRole.rank||!member.username||!/^assets\/team\/\d+\.png$/.test(member.avatarSrc))throw new Error('Invalid team member in saved Roblox roster.');
  if(!(await stat(new URL(member.avatarSrc,root))).isFile())throw new Error('Missing avatar for '+member.username);
 }
 for(const language of ['en-GB','cy']){
  const welsh=language==='cy';const prefix=welsh?'../':'';
  const cards=members.map(member=>{
   const role=cleanRole(member.role);
   const label=welsh?(welshRoles[role]||role):role;
   const alt=welsh?'Avatar Roblox '+member.username:member.username+'’s Roblox avatar';
   return `<a class="team-card" href="https://www.roblox.com/users/${member.id}/profile" target="_blank" rel="noopener noreferrer"><div class="team-portrait"><img src="${prefix}${escape(member.avatarSrc)}" alt="${escape(alt)}" width="420" height="420" loading="lazy"></div><div class="team-copy"><span class="team-role">${escape(label)}</span><h3>@${escape(member.username)}</h3><p>${welsh?'Gweld proffil Roblox':'View Roblox profile'} <span aria-hidden="true">↗</span></p></div></a>`;
  }).join('\n');
  const date=new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'Europe/London'}).format(new Date(roster.generatedAt));
  const note=welsh?`${members.length} aelod o’r tîm. Gwiriwyd y rhestr a’r afatarau ar ${date}. Ewch i broffiliau Roblox i weld y diweddaraf.`:`${members.length} team members. Roster and avatars checked on ${date}. Visit Roblox profiles for the latest.`;
  const fragment=`<div class="team-grid">\n${cards}\n</div><p class="team-sync">${escape(note)}</p>`;
  const filename=new URL((welsh?'cy/':'')+'meet-the-team.html',root);
  const html=await readFile(filename,'utf8');
  if(!html.includes('<!-- TEAM -->')||!html.includes('<!-- /TEAM -->'))throw new Error('Missing team page insertion markers.');
  await writeFile(filename,html.replace(/<!-- TEAM -->[\s\S]*?<!-- \/TEAM -->/,'<!-- TEAM -->\n'+fragment+'\n<!-- /TEAM -->'),'utf8');
 }
 return {members:members.length};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])console.log(await buildTeamPages());
