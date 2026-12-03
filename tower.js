import * as T from 'three';
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from './vendor/examples/jsm/environments/RoomEnvironment.js';
const stage=document.querySelector('#stage'),tip=document.querySelector('#tip');
const labels=['认识视频','生成原理','模型与工具','从脚本到成片'];
const sections={'Pricing':1,'About Us':2,'Our Work':3,'Services':4};
const chapters=['a','w','s','t','l','m','d','e'];
const chapterNames=['何为视频','AI 视频这三年','视频三要素','AI 是怎么做到的','时长与算力','模型与工具','一条片子怎么做','看案例'];
let dark=false,sound=false;
const wind=new Audio('art/a2-wind-loop.mp3'),birds=new Audio('art/b2-birds.mp3');
for(const audio of [wind,birds]){audio.loop=true;audio.preload='none';audio.volume=.25}
function syncSound(){for(const audio of [wind,birds]){if(sound && !document.hidden && (audio===wind||!dark))audio.play().catch(()=>{});else audio.pause()}}
document.querySelector('#sound').onclick=e=>{sound=!sound;e.currentTarget.setAttribute('aria-pressed',sound);e.currentTarget.setAttribute('aria-label',sound?'关闭声音':'开启声音');syncSound()};
document.addEventListener('visibilitychange',syncSound);
const scene=new T.Scene(),hemisphere=new T.HemisphereLight(0xfbf5e8,0x98a9bb,1.3),sun=new T.DirectionalLight(0xffefd5,2.2);
sun.position.set(-10,20,12);scene.add(hemisphere,sun);
document.querySelector('#night').onclick=e=>{dark=!dark;document.body.classList.toggle('dark',dark);e.currentTarget.textContent=dark?'☀':'☾';e.currentTarget.setAttribute('aria-pressed',dark);hemisphere.intensity=dark?.35:1.3;sun.intensity=dark?.48:2.2;syncSound()};
async function start(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});stage.append(renderer.domElement);renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;room.dispose();pm.dispose();
 const camera=new T.PerspectiveCamera(31,1,.1,200);
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const z=w<620?26:23;camera.position.set(0,25.3-z*.36,z);camera.lookAt(0,25.3,0)}resize();addEventListener('resize',resize);
 const model=(await new GLTFLoader().loadAsync('art/centrepoint-ufo.glb')).scene;scene.add(model);
 model.traverse(mesh=>{if(!mesh.isMesh)return;const m=mesh.material=mesh.material.clone(),key=mesh.userData.artwork_key||m.userData.artwork_key;
 if(key){m.color.set(0xffffff);m.roughness=.68;m.metalness=0;m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.32;m.side=T.DoubleSide;if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
 else {m.roughness=Math.max(m.roughness,.33);m.metalness=.72;m.envMapIntensity=.85}
 });
 const beacon=new T.Mesh(new T.SphereGeometry(.065,12,8),new T.MeshBasicMaterial({color:0xff5151}));const bounds=new T.Box3().setFromObject(model);beacon.position.set(0,bounds.max.y+.025,0);scene.add(beacon);
 const pointer=new T.Vector2(),ray=new T.Raycaster();
 function target(e){pointer.set(e.clientX/stage.clientWidth*2-1,1-e.clientY/stage.clientHeight*2);ray.setFromCamera(pointer,camera);let hit=ray.intersectObject(model,true)[0];if(!hit)return;let key=hit.object.userData.section,num=sections[key];let anchor='';let label=labels[num-1];if(hit.object.userData.artwork_key==='contact'){let part=Math.min(7,Math.max(0,Math.floor(hit.uv.x*8)));num=1+Math.floor(part/2);anchor='#chapter-'+chapters[part];label=chapterNames[part]}if(num)return {url:'notebook/study.html?module='+num+anchor,label};}
 let angle=.10,velocity=0,hold=0,drag=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 stage.onpointerdown=e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,last:e.clientX,y:e.clientY,moved:false};stage.setPointerCapture(e.pointerId);tip.hidden=true};
 stage.onpointermove=e=>{if(drag){if(drag.id!==e.pointerId)return;let dx=e.clientX-drag.last;drag.last=e.clientX;if(Math.abs(e.clientX-drag.x)>4)drag.moved=true;angle+=dx*.009;velocity=dx*.08;return}const t=target(e);stage.style.cursor=t?'pointer':'grab';tip.hidden=!t;if(t){tip.textContent=t.label;tip.style.left=Math.min(innerWidth-150,e.clientX+12)+'px';tip.style.top=Math.min(innerHeight-40,e.clientY+18)+'px'}};
 stage.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const tap=!drag.moved&&Math.abs(e.clientY-drag.y)<8;drag=null;hold=performance.now()+750;if(tap){const t=target(e);if(t)location.assign(t.url)}};
 stage.onpointercancel=()=>drag=null;stage.onpointerleave=()=>tip.hidden=true;
 stage.onwheel=e=>{e.preventDefault();angle+=(e.deltaX||e.deltaY)*.003;hold=performance.now()+650;tip.hidden=true};
 addEventListener('keydown',e=>{if(e.target!==document.body)return;if(e.key==='ArrowRight')angle+=.18;if(e.key==='ArrowLeft')angle-=.18;if(e.code==='Space'){e.preventDefault();paused=!paused}});
 let before=performance.now();renderer.setAnimationLoop(now=>{let dt=Math.min(.05,(now-before)/1000);before=now;if(!drag){angle+=velocity*dt;velocity*=Math.exp(-dt*6);if(!paused&&now>hold)angle+=dt*.14}model.rotation.y=angle;beacon.visible=Math.sin(now/450)>.1;renderer.render(scene,camera)});
}
start().catch(()=>document.querySelector('#fallback').hidden=false);
