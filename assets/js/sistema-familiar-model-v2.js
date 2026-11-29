(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FamilyModel=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='essenes_sistema_familiar_v2',OLD_KEY='essenes_sistema_familiar_v1';
const ROLES={parents:['Pai','Mãe','Pai ou mãe adotiva','Padrasto ou madrasta','Responsável ou pessoa que cuidou de mim'],siblings:['Irmão ou irmã','Meio-irmão ou meia-irmã','Irmão ou irmã por adoção','Irmão ou irmã de criação'],partners:['Parceiro(a) atual','Ex-companheiro(a)','Relacionamento importante'],children:['Filho ou filha','Filho ou filha adotiva','Filho ou filha de criação','Enteado(a)','Neto ou neta','Bisneto ou bisneta'],paternal:['Avô paterno','Avó paterna','Bisavô ou bisavó paterna','Tio ou tia paterna','Primo ou prima paterna','Filho(a) de primo(a) paterno(a)','Ex-parceiro(a) do pai','Meio-irmão ou meia-irmã paterna','Outro familiar paterno'],maternal:['Avô materno','Avó materna','Bisavô ou bisavó materna','Tio ou tia materna','Primo ou prima materna','Filho(a) de primo(a) materno(a)','Ex-parceiro(a) da mãe','Meio-irmão ou meia-irmã materna','Outro familiar materno'],other:['Pessoa importante','Familiar de criação','Cuidador(a)','Padrinho ou madrinha','Outro vínculo']};
const RELATIONS=[['child','É filho(a) de'],['adoptedChild','É filho(a) adotivo(a) de'],['raisedChild','Foi criado(a) por'],['parent','É pai/mãe de'],['adoptiveParent','É pai/mãe adotivo(a) de'],['raisingParent','Criou / cuidou de'],['sibling','É irmão ou irmã de'],['partner','É parceiro(a) atual de'],['exPartner','Foi parceiro(a) de'],['other','Tem outra ligação com']];
const GENERATIONS=[[-4,'Gerações anteriores'],[-3,'Bisavós'],[-2,'Avós'],[-1,'Pais e tios'],[0,'Você, irmãos e primos'],[1,'Filhos'],[2,'Netos'],[3,'Bisnetos'],[4,'Gerações seguintes']];
let seq=0;function id(){return 'p_'+Date.now().toString(36)+'_'+(++seq).toString(36)+'_'+Math.random().toString(36).slice(2,6)}
function fresh(){return {version:2,story:'',people:[{id:'self',group:'self',role:'Você',name:'',marital:'',unknown:false,birthYear:'',deathYear:'',deceased:false,order:'',notes:'',branch:'center',generation:0,links:[]}],events:[],milestones:[]}}
function defaults(group,role){let generation=0,branch='center',relation='',target='';if(group==='parents'){generation=-1;branch=role==='Pai'?'paternal':role==='Mãe'?'maternal':'center';relation=role.includes('adotiva')?'adoptiveParent':role.includes('Padrasto')||role.includes('cuidou')?'raisingParent':'parent';target='self'}else if(group==='siblings'){relation='sibling';target='self'}else if(group==='partners'){relation=role==='Parceiro(a) atual'?'partner':'exPartner';target='self'}else if(group==='children'){generation=role.includes('Bisneto')?3:role.includes('Neto')?2:1;if(generation===1&&!role.includes('Enteado')){relation=role.includes('adotiva')?'adoptedChild':role.includes('criação')?'raisedChild':'child';target='self'}}else if(group==='paternal'||group==='maternal'){branch=group;generation=role.includes('Bisav')?-3:role.startsWith('Avô')||role.startsWith('Avó')?-2:role.startsWith('Tio')||role.startsWith('Ex-parceiro')?-1:role.startsWith('Filho(a) de primo')?1:0}return {generation,branch,relation,target}}
function makePerson(group,role){role=role||(ROLES[group]||ROLES.other)[0];let d=defaults(group,role);return {id:id(),group,role,name:'',unknown:false,birthYear:'',deathYear:'',deceased:false,order:'',notes:'',branch:d.branch,generation:d.generation,links:d.relation?[{id:id(),relation:d.relation,target:d.target}]:[]}}
function makeMilestone(){return {id:id(),title:'',year:'',personId:'',notes:''}}
function makeEvent(){return {id:id(),type:'Perda gestacional',customLabel:'',year:'',order:'',parents:['self'],notes:''}}
function nameOf(p){return p.id==='self'?(p.name.trim()||'Você'):p.unknown?'DESCONHECIDO':(p.name.trim()||p.role||'Nome não informado')}
function link(l,relation,target){if(target&&target!==l.id)l.links.push({id:id(),relation,target})}
function fromV1(old){let out=fresh(),self=out.people[0];out.story=String(old.story||'');self.name=String(old.center?.name||'');self.marital=String(old.center?.marital||'');const father=String(old.parents?.father||''),mother=String(old.parents?.mother||'');if(father){let p=makePerson('parents','Pai');p.id='father';p.name=father;out.people.push(p)}if(mother){let p=makePerson('parents','Mãe');p.id='mother';p.name=mother;out.people.push(p)}if(old.center?.spouse){let p=makePerson('partners','Parceiro(a) atual');p.id='spouse';p.name=String(old.center.spouse);out.people.push(p)}
const partnerIds=new Set((old.people||[]).filter(p=>p.group==='partner').map(p=>p.id));if(old.center?.spouse)partnerIds.add('spouse');
for(const raw of (Array.isArray(old.people)?old.people:[])){if(!raw||!raw.id)continue;if(String(raw.type||'').includes('Perda')){let e=makeEvent();e.id=String(raw.id);e.type=raw.name?'Outro termo':'Perda gestacional';e.customLabel=String(raw.name||'');e.legacyUnknown=!!raw.unknown;e.year=/^\d{4}$/.test(raw.year||'')?raw.year:'';e.order=!e.year?String(raw.year||''):'';let t=raw.parent||'self';e.parents=partnerIds.has(t)?['self',t]:[t];out.events.push(e);continue}
let group=raw.group==='partner'?'partners':raw.group==='desc'?'children':raw.group==='paternal'?'paternal':raw.group==='maternal'?'maternal':'other';let role=String(raw.type||'Pessoa importante');let p=makePerson(group,role);p.id=String(raw.id);p.name=String(raw.name||'');p.unknown=!!raw.unknown;p.birthYear=/^\d{4}$/.test(raw.year||'')?String(raw.year):'';p.order=!p.birthYear?String(raw.year||''):'';p.links=[];let target=String(raw.parent||'');let text=role.toLowerCase();
if(group==='partners')link(p,'exPartner','self');else if(group==='children'){if(target){link(p,text.includes('adot')?'adoptedChild':'child',target);if(partnerIds.has(target)&&!text.includes('enteado'))link(p,text.includes('adot')?'adoptedChild':'child','self')}else if(!text.includes('neto')&&!text.includes('enteado'))link(p,text.includes('adot')?'adoptedChild':'child','self')}else if(group==='paternal'||group==='maternal'){let parentId=group==='paternal'?'father':'mother';let parentExists=out.people.some(x=>x.id===parentId);if(target){link(p,text.includes('tio')?'sibling':text.includes('avô')||text.includes('avó')?'parent':text.includes('ex-companheiro')?'exPartner':text.includes('irmão')?'sibling':'child',target)}else if(parentExists&&(text.startsWith('avô')||text.startsWith('avó')))link(p,'parent',parentId);else if(parentExists&&text.includes('tio'))link(p,'sibling',parentId);else if(text.includes('irmão'))link(p,'sibling','self')}
out.people.push(p)}return out}
function parseData(raw){
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const str=v=>typeof v==='string';
 const optionalText=v=>v==null||str(v)||typeof v==='number';
 const idOk=v=>str(v)&&v.length>0;
 const unique=xs=>new Set(xs.map(x=>x.id)).size===xs.length;
 if(!record(raw))throw Error('formato');
 if(raw.version===1||(!raw.version&&raw.center)){
  if(!Array.isArray(raw.people)||raw.people.length>500||raw.people.some(p=>!record(p)))throw Error('formato');
  raw=fromV1(raw);
 }
 if(raw.version!==2||!Array.isArray(raw.people)||!Array.isArray(raw.events)||raw.people.length>500||raw.events.length>500)throw Error('formato');
 const milestones=raw.milestones===undefined?[]:raw.milestones;
 if(!Array.isArray(milestones)||milestones.length>500||!optionalText(raw.story))throw Error('formato');
 const groups=['self',...Object.keys(ROLES)],branches=['center','paternal','maternal'];
 const people=raw.people.map(p=>{
  if(!record(p)||!idOk(p.id)||!str(p.name)||!str(p.role)||!groups.includes(p.group)||((p.id==='self')!==(p.group==='self'))||!Array.isArray(p.links)||p.links.length>500||p.links.some(l=>!record(l)||!idOk(l.id)||!str(l.target)||!RELATIONS.some(r=>r[0]===l.relation))||!unique(p.links)||!optionalText(p.birthYear)||!optionalText(p.order)||(p.customRole!=null&&!str(p.customRole)))throw Error('pessoa');
  const d=defaults(p.group,p.role),branch=p.branch??d.branch,generation=p.generation??d.generation;
  if(!branches.includes(branch)||!Number.isInteger(Number(generation))||Number(generation)<-4||Number(generation)>4)throw Error('posicao');
  return {...p,branch,generation:Number(generation)};
 });
 if(!unique(people)||!people.some(p=>p.id==='self'))throw Error('pessoas');
 const events=raw.events.map(e=>{
  if(!record(e)||!idOk(e.id)||!str(e.type)||(e.customLabel!=null&&!str(e.customLabel))||!Array.isArray(e.parents)||e.parents.length>500||e.parents.some(x=>!str(x))||!optionalText(e.year)||!optionalText(e.order))throw Error('registro');
  return e;
 });
 if(!unique(events)||milestones.some(m=>!record(m)||!idOk(m.id)||!str(m.title)||!optionalText(m.year)||(m.personId!=null&&!str(m.personId)))||!unique(milestones))throw Error('registros');
 return {...raw,people,events,milestones};
}
function load(storage){
 if(!storage)return {data:fresh(),migrated:false,invalid:false};
 let v2,v1;
 try{v2=storage.getItem(KEY);v1=v2===null?storage.getItem(OLD_KEY):null}catch(e){return {data:fresh(),migrated:false,invalid:false,unavailable:true}}
 if(v2===null&&v1===null)return {data:fresh(),migrated:false,invalid:false};
 let data;try{data=parseData(JSON.parse(v2??v1))}catch(e){return {data:fresh(),migrated:false,invalid:true}}
 if(v2===null){try{storage.setItem(KEY,JSON.stringify(data))}catch(e){return {data,migrated:true,invalid:false,unavailable:true}}}
 return {data,migrated:v2===null,invalid:false};
}
function save(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}}
function graph(data){let persons=(data.people||[]),ids=new Set(persons.map(p=>p.id)),edges=[],seen=new Set();for(const p of persons){for(const l of p.links||[]){if(!l.target||!ids.has(l.target)||l.target===p.id)continue;let parent=['parent','adoptiveParent','raisingParent'].includes(l.relation),child=['child','adoptedChild','raisedChild'].includes(l.relation);let from=child?l.target:p.id,to=child?p.id:l.target,kind=child||parent?'parent':['partner','exPartner'].includes(l.relation)?'partner':l.relation;let subtype=({adoptedChild:'adotivo',adoptiveParent:'adotivo',raisedChild:'criação',raisingParent:'criação',exPartner:'anterior',partner:'atual'})[l.relation]||'';let endpoints=(kind==='partner'||kind==='sibling'||kind==='other')?[from,to].sort().join('|'):from+'|'+to;let key=[kind,subtype,endpoints].join('|');if(!seen.has(key)){seen.add(key);edges.push({id:l.id,from,to,kind,subtype})}}}return edges}
function validate(data){let issues=[],ids=new Set((data.people||[]).map(p=>p.id));if(ids.size!==(data.people||[]).length)issues.push('Há pessoas com identificadores duplicados.');for(const p of data.people||[]){for(const l of p.links||[]){if(l.target&&!ids.has(l.target))issues.push('Um vínculo de '+nameOf(p)+' aponta para uma pessoa que não está no mapa.');if(l.target===p.id)issues.push('Uma pessoa não pode estar ligada a ela mesma.')}}let children=new Map();for(const e of graph(data))if(e.kind==='parent'){if(!children.has(e.from))children.set(e.from,[]);children.get(e.from).push(e.to)}let visiting=new Set(),visited=new Set();function cycle(id){if(visiting.has(id))return true;if(visited.has(id))return false;visiting.add(id);for(const child of children.get(id)||[])if(cycle(child))return true;visiting.delete(id);visited.add(id);return false}if([...ids].some(cycle))issues.push('Confira os vínculos de descendência: existe uma sequência que retorna à mesma pessoa.');return issues}
return {KEY,OLD_KEY,ROLES,RELATIONS,GENERATIONS,defaults,fresh,makePerson,makeEvent,makeMilestone,nameOf,fromV1,parseData,load,save,graph,validate};
});
