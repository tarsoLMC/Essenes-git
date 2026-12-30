import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host=document.querySelector('.es-stage');
const menuButton=document.querySelector('.es-menu-toggle');
const menu=document.querySelector('.es-menu-panel');
if(menuButton&&menu){
 const close=()=>{menu.hidden=true;menuButton.setAttribute('aria-expanded','false')};
 menuButton.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open))});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();menuButton.focus()}});
 document.addEventListener('click',e=>{if(!e.target.closest('header'))close()});
}
if(host) start();
function start(){
 let renderer;
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{host.classList.add('es-unavailable');return}
 const canvas=renderer.domElement;
 canvas.setAttribute('aria-label','Escultura 3D de cinco figuras e arcos. Arraste na horizontal para girar.');
 canvas.setAttribute('role','img');
 canvas.tabIndex=0;
 host.prepend(canvas);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.setClearColor(0x000000,0);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(34,1,.1,70);
 camera.position.set(4.6,3.6,7.8);camera.lookAt(0,1.3,0);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
 const environment=pmrem.fromScene(room,.05);
 scene.environment=environment.texture;scene.environmentIntensity=.8;
 room.dispose();pmrem.dispose();
 scene.add(new T.HemisphereLight(0xfff9e7,0x667152,2.4));
 const sun=new T.DirectionalLight(0xffe1ac,4.1);sun.position.set(-3,6,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-4;sun.shadow.camera.right=4;sun.shadow.camera.top=4;sun.shadow.camera.bottom=-4;sun.shadow.normalBias=.035;sun.shadow.bias=-.0003;sun.shadow.radius=5;scene.add(sun);
 const fill=new T.DirectionalLight(0xfffdf0,2);fill.position.set(5,3,-4);scene.add(fill);
 function stone(dark=false){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');const image=ctx.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const n=Math.sin(x*.031+Math.sin(y*.025)*2.5+Math.sin((x+y)*.017))*Math.sin(y*.019)+Math.sin(x*.091+y*.043)*.18;
   const vein=Math.pow(Math.abs(Math.sin(x*.012+y*.023+n*1.6)),25);
   const k=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;
   let rgb=dark?[23+vein*44+n*4,57+vein*35+n*5,39+vein*17+n*3]:[231+n*5-vein*13+k*2,219+n*5-vein*15+k*2,194+n*6-vein*16+k*2];
   const i=(y*512+x)*4;image.data[i]=rgb[0];image.data[i+1]=rgb[1];image.data[i+2]=rgb[2];image.data[i+3]=255
  }ctx.putImageData(image,0,0);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;return texture;
 }
 const ivory=new T.MeshPhysicalMaterial({color:0xfff8e6,map:stone(),roughness:.28,clearcoat:.55,clearcoatRoughness:.22});
 const green=new T.MeshPhysicalMaterial({color:0xffffff,map:stone(true),roughness:.16,clearcoat:1,clearcoatRoughness:.12});
 const glass=new T.MeshPhysicalMaterial({color:0xa8bd82,roughness:.11,metalness:0,transmission:.83,thickness:.65,ior:1.46,clearcoat:1,attenuationColor:new T.Color(0x729344),attenuationDistance:1.7});
 const gold=new T.MeshStandardMaterial({color:0xb88d43,metalness:.84,roughness:.22});
 const group=new T.Group();scene.add(group);
 const base=new T.Mesh(new T.CylinderGeometry(2.12,2.12,.19,112),ivory);base.position.y=.05;base.castShadow=true;base.receiveShadow=true;group.add(base);
 const second=new T.Mesh(new T.CylinderGeometry(1.85,1.85,.17,112),ivory);second.position.set(-.08,.23,-.05);second.castShadow=true;second.receiveShadow=true;group.add(second);
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x4b4228,opacity:.19}));floor.rotation.x=-Math.PI/2;floor.position.y=-.055;floor.receiveShadow=true;scene.add(floor);
 const curve=new T.CatmullRomCurve3([new T.Vector3(.01,0,0),new T.Vector3(.26,.015,0),new T.Vector3(.34,.065,0),new T.Vector3(.35,.22,0),new T.Vector3(.33,.47,0),new T.Vector3(.27,.76,0),new T.Vector3(.18,.96,0),new T.Vector3(.11,1.04,0),new T.Vector3(.06,1.08,0),new T.Vector3(.01,1.09,0)]);
 const bodyGeo=new T.LatheGeometry(curve.getPoints(46).map(v=>new T.Vector2(v.x,v.y)),64);
 const headGeo=new T.SphereGeometry(.255,48,32);
 const configs=[[-.96,-.35,1.18,green],[.25,-.53,1.31,ivory],[-.34,.61,.78,glass],[.52,.64,.63,ivory],[1.35,.12,1.12,glass]];
 for(const [x,z,scale,mat]of configs){
  const pawn=new T.Group();const body=new T.Mesh(bodyGeo,mat);const head=new T.Mesh(headGeo,mat);head.position.y=1.32;head.scale.set(.93,1.02,.94);pawn.add(body,head);pawn.position.set(x,.32,z);pawn.scale.setScalar(scale);
  for(const m of [head,body]){m.castShadow=true;m.receiveShadow=true}group.add(pawn);
 }
 function arc(rx,rz,y,tilt){
  const pts=[];for(let i=0;i<=160;i++){const a=i/160*Math.PI*2;pts.push(new T.Vector3(Math.cos(a)*rx,0,Math.sin(a)*rz))}
  const ring=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),160,.016,8,true),gold);
  ring.position.y=y;ring.rotation.z=tilt;ring.rotation.x=.15;group.add(ring);return ring
 }
 arc(2.4,1.67,1.05,.26);arc(2.31,1.48,1.83,-.23);
 for(const a of [0,2.2,4.5]){const dot=new T.Mesh(new T.SphereGeometry(.042,16,12),gold);dot.position.set(Math.cos(a)*2.4,1.05+Math.cos(a)*.3,Math.sin(a)*1.67);group.add(dot)}
 group.rotation.y=-.32;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),pause=host.querySelector('.es-motion'),reset=host.querySelector('.es-reset');
 let playing=!reduced.matches,drag=false,target=group.rotation.y,rotation=target,py=0,px=0,touch=false,offset=0,visible=true,last=0,raf=0,elapsed=0,frames=0;
 function state(){if(pause){pause.textContent=playing?'Pausar movimento':'Retomar movimento';pause.setAttribute('aria-pressed',String(!playing))}host.dataset.motion=playing?'running':'paused'}
 state();
 function schedule(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
 function frame(time){
  raf=0;const dt=last?Math.min((time-last)/1000,.05):.016;last=time;
  if(playing&&!drag){target+=dt*.11;elapsed+=dt;}
  rotation+=(target-rotation)*Math.min(1,dt*8);group.rotation.y=rotation;
  group.rotation.z=playing?Math.sin(elapsed*.25)*.018:0;
  const cameraTargetX=4.6+offset*.16;camera.position.x+=(cameraTargetX-camera.position.x)*.035;camera.lookAt(0,1.26,0);
  renderer.render(scene,camera);if(++frames===21)host.dataset.frame='21';
  if(visible&&!document.hidden&&(playing||drag||Math.abs(target-rotation)>.001))schedule()
 }
 pause?.addEventListener('click',()=>{playing=!playing;last=0;state();schedule()});
 reset?.addEventListener('click',()=>{target=-.32;schedule()});
 canvas.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;drag=true;touch=e.pointerType==='touch';if(!touch)canvas.setPointerCapture(e.pointerId);host.classList.add('dragging');schedule()});
 canvas.addEventListener('pointermove',e=>{
  if(!drag){offset=(e.offsetX/canvas.clientWidth-.5)*2;return}
  if(touch&&Math.abs(e.clientY-py)>Math.abs(e.clientX-px)+8){drag=false;host.classList.remove('dragging');return}
  target+=(e.clientX-px)*.008;px=e.clientX;py=e.clientY;schedule()
 });
 function release(){drag=false;host.classList.remove('dragging');schedule()}
 for(const ev of ['pointerup','pointercancel','lostpointercapture','pointerleave'])canvas.addEventListener(ev,release);
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowRight'?.35:-.35;schedule()}});
 reduced.addEventListener('change',()=>{playing=!reduced.matches;state();schedule()});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){last=0;schedule()}},{threshold:.02}).observe(host);
 document.addEventListener('visibilitychange',()=>{last=0;schedule()});
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.position.set(w/h<1?5.9:4.6,w/h<1?4.4:3.6,w/h<1?10.1:7.8);camera.fov=34;camera.zoom=1.18;camera.updateProjectionMatrix();camera.lookAt(0,1.26,0);last=0;schedule()
 }
 new ResizeObserver(resize).observe(host);resize();host.classList.add('es-ready');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;state();host.classList.add('es-unavailable')});
}
