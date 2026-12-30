import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const host=document.querySelector('[data-wood-scene]');
if(host) {
 const load=new T.TextureLoader();
 const prefix='/assets/textures/home/';
 const maps=await Promise.all(['wood_table_worn-Diffuse','wood_table_worn-nor_gl','rock_01-Diffuse','rock_01-nor_gl'].map(n=>load.loadAsync(prefix+n+'.webp'))).catch(()=>null);
 if(maps)setup(maps);
}
function setup(maps){
 let renderer;
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{return}
 const canvas=renderer.domElement;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Cinco figuras de madeira sobre uma base de pedra, conectadas por fios dourados. Arraste para girar.');canvas.tabIndex=0;host.prepend(canvas);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x06140d,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,50);camera.position.set(3.1,2.7,7.9);camera.lookAt(0,1.1,0);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.06).texture;scene.environmentIntensity=.18;room.dispose();pmrem.dispose();
 scene.add(new T.HemisphereLight(0xffdb9d,0x14271a,1.05));
 const sun=new T.DirectionalLight(0xffdfa6,3.3);sun.position.set(-3.8,5.3,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-3;sun.shadow.camera.right=3;sun.shadow.camera.top=4;sun.shadow.camera.bottom=-3;sun.shadow.normalBias=.025;sun.shadow.bias=-.0002;sun.shadow.radius=4;scene.add(sun);
 const rim=new T.DirectionalLight(0xffefce,1.7);rim.position.set(3.4,3,-3);scene.add(rim);
 const fill=new T.DirectionalLight(0xffedce,.85);fill.position.set(0,1.5,4);scene.add(fill);
 maps.forEach((m,i)=>{m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);if(i%2===0)m.colorSpace=T.SRGBColorSpace;});
 for(let i=0;i<2;i++){maps[i].repeat.set(1.2,1.6);maps[i].center.set(.5,.5);maps[i].rotation=Math.PI*.5;}
 const wood=new T.MeshStandardMaterial({map:maps[0],normalMap:maps[1],normalScale:new T.Vector2(.3,.3),color:0xf4d6a6,roughness:.91,metalness:0});
 const pale=wood.clone();pale.color.set(0xffedca);
 const dark=wood.clone();dark.color.set(0xc3a57a);dark.roughness=.93;
 for(let i=2;i<4;i++)maps[i].repeat.set(1.6,1.6);
 const stone=new T.MeshStandardMaterial({map:maps[2],normalMap:maps[3],normalScale:new T.Vector2(1.25,1.25),roughness:1,color:0x858a7c,metalness:0});
function finishWood(material, light, dark) {
 material.onBeforeCompile=shader=>{
  shader.uniforms.woodLight={value:new T.Color(light)};
  shader.uniforms.woodDark={value:new T.Color(dark)};
  shader.vertexShader='varying vec3 timberPosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n timberPosition=position;');
  shader.fragmentShader=`varying vec3 timberPosition;
uniform vec3 woodLight;
uniform vec3 woodDark;
float whash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float wnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(whash(i),whash(i+vec3(1,0,0)),f.x),mix(whash(i+vec3(0,1,0)),whash(i+vec3(1,1,0)),f.x),f.y),mix(mix(whash(i+vec3(0,0,1)),whash(i+vec3(1,0,1)),f.x),mix(whash(i+vec3(0,1,1)),whash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wfbm(vec3 p){return .54*wnoise(p)+.27*wnoise(p*2.1)+.13*wnoise(p*4.3)+.06*wnoise(p*8.5);}
`+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec3 wp=timberPosition*vec3(2.1,.75,2.1);
float wander=wfbm(wp*2.0);
float radius=length(wp.xz+vec2(.48,.11)+vec2(sin(wp.y*.8),cos(wp.y*.5))*.08);
float band=radius*23.+(wander-.5)*2.1;
float grain=pow(.5+.5*sin(band*6.283185),12.);
float fine=pow(.5+.5*sin(band*6.283185*5.+wfbm(wp*15.)*2.),9.);
float shade=clamp(grain*.32+fine*.10+wfbm(wp*25.)*.23,.03,.8);
vec3 timber=mix(woodLight,woodDark,shade);
diffuseColor.rgb=timber*(.90+.10*dot(diffuseColor.rgb,vec3(.333)));
`);
 };
 material.customProgramCacheKey=()=> 'wood-grain-1';
}
finishWood(wood,0xb58d57,0x594024);
finishWood(pale,0xd4b077,0x795735);
finishWood(dark,0x947044,0x3e2b19);
 const group=new T.Group();scene.add(group);group.rotation.y=-.28;
 const disk=new T.Shape();disk.absarc(0,0,1.89,0,Math.PI*2,false);
 const diskGeometry=new T.ExtrudeGeometry(disk,{depth:.17,bevelEnabled:true,bevelThickness:.035,bevelSize:.045,bevelSegments:4,curveSegments:128,steps:1});
 diskGeometry.rotateX(-Math.PI/2);
 const plinth=new T.Mesh(diskGeometry,stone);plinth.position.y=.015;plinth.castShadow=true;plinth.receiveShadow=true;
 group.add(plinth);
 const ground=new T.Mesh(new T.CircleGeometry(3.8,80),new T.ShadowMaterial({color:0x000000,opacity:.4}));ground.rotation.x=-Math.PI/2;ground.position.y=-.065;ground.receiveShadow=true;scene.add(ground);
 const silhouette=new T.SplineCurve([new T.Vector2(.002,0),new T.Vector2(.25,.005),new T.Vector2(.31,.045),new T.Vector2(.32,.2),new T.Vector2(.29,.47),new T.Vector2(.22,.78),new T.Vector2(.12,.97),new T.Vector2(.078,1.045),new T.Vector2(.002,1.06)]);
 const bodyGeometry=new T.LatheGeometry(silhouette.getPoints(60),72),headGeometry=new T.SphereGeometry(.24,48,36);
 const configs=[[-.85,-.25,1.17,dark],[.05,-.62,1.34,wood],[.84,-.1,1.04,pale],[-.45,.7,.86,wood],[.77,.73,.72,pale]];
 for(let [x,z,size,mat]of configs){let p=new T.Group(),body=new T.Mesh(bodyGeometry,mat),head=new T.Mesh(headGeometry,mat);head.position.y=1.235;head.scale.set(.94,1.1,.91);p.add(body,head);p.position.set(x,.22,z);p.scale.setScalar(size);for(let m of [body,head]){m.castShadow=true;m.receiveShadow=true}group.add(p)}
 const gold=new T.MeshStandardMaterial({color:0xe2b364,roughness:.32,metalness:.72,emissive:0x9e5b14,emissiveIntensity:.4});
 const glow=new T.MeshBasicMaterial({color:0xffcb69,transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending});
 const points=configs.map(([x,z,s])=>new T.Vector3(x,.22+s*.7,z));
 const filaments=[];
 for(let [a,b]of [[0,1],[1,2],[2,4],[4,3],[3,0],[0,2]]){let mid=points[a].clone().lerp(points[b],.5);mid.y-=.16;let path=new T.CatmullRomCurve3([points[a],mid,points[b]]);const core=new T.Mesh(new T.TubeGeometry(path,40,.005,6,false),gold);const halo=new T.Mesh(new T.TubeGeometry(path,40,.014,6,false),glow);group.add(core,halo);filaments.push(core)}
 let seed=37;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 const particlePos=new Float32Array(60*3);for(let i=0;i<60;i++){particlePos[i*3]=(rand()-.5)*7;particlePos[i*3+1]=rand()*4.3;particlePos[i*3+2]=(rand()-.5)*4}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(particlePos,3));const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,216,142,1)');gr.addColorStop(.18,'rgba(255,196,105,.6)');gr.addColorStop(1,'rgba(255,170,70,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,32,32);const particles=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),color:0xf1d198,size:.035,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));scene.add(particles);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let rotation=-.28,target=rotation,drag=false,lastX=0,lastY=0,visible=true,last=0,raf=0,elapsed=0,frames=0,userUntil=0;
 const schedule=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)};
 function draw(t){raf=0;const dt=last?Math.min((t-last)/1000,.05):.016;last=t;const moving=!reduced.matches;if(moving&&!drag&&t>userUntil){target+=dt*.045;elapsed+=dt}
 rotation+=(target-rotation)*Math.min(1,dt*7);group.rotation.y=rotation;
 particles.rotation.y=Math.sin(elapsed*.11)*.15;particles.position.y=Math.sin(elapsed*.13)*.055;
 renderer.render(scene,camera);if(++frames===1){host.dataset.ready='true';host.classList.add('is-ready');host.parentElement.classList.add('scene-live')}if(visible&&!document.hidden&&(moving||drag||Math.abs(rotation-target)>.001))schedule()}
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);host.classList.add('is-dragging');schedule()});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)+6){drag=false;return}target+=dx*.008;lastX=e.clientX;lastY=e.clientY;userUntil=performance.now()+3500;schedule()});
 const release=()=>{drag=false;host.classList.remove('is-dragging');schedule()};for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowRight'?.3:-.3;userUntil=performance.now()+4000;schedule()}});
 new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.position.set(3.1,2.7,7.9);camera.zoom=w/h<.85?.92:1.07;camera.updateProjectionMatrix();camera.lookAt(0,1.08,0);schedule()}).observe(host);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){last=0;schedule()}},{rootMargin:'120px'}).observe(host);
 document.addEventListener('visibilitychange',()=>{last=0;schedule()});reduced.addEventListener('change',schedule);
 canvas.addEventListener('webglcontextlost',()=>{host.classList.remove('is-ready');host.parentElement.classList.remove('scene-live');visible=false});
 schedule();
}
