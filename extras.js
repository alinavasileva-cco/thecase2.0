import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
export function setupExtras({scene,camera,renderer,loader,keys,aim,isReady}){
const $=id=>document.getElementById(id);
const red=$('redfox-dialog'),hero=$('hero-dialog');
const slides=['./assets/portfolio/redfox-01.webp','./assets/portfolio/redfox-02.webp'];let index=0;
function slide(i){index=Math.max(0,Math.min(slides.length-1,i));$('redfox-slide').src=slides[index];$('redfox-counter').textContent=(index+1)+' / '+slides.length;$('redfox-prev').disabled=index===0;$('redfox-next').disabled=index===slides.length-1}
function openRed(){keys.clear();slide(0);if(!red.open)red.showModal()}
$('redfox-prev').onclick=()=>slide(index-1);$('redfox-next').onclick=()=>slide(index+1);$('redfox-close').onclick=()=>red.close();$('redfox-map').onclick=()=>{camera.position.set(1,1.75,-27.85);aim(1,0);openRed()};
red.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();slide(index+(e.key==='ArrowRight'?1:-1))}});
const b=document.createElement('canvas');b.width=1024;b.height=160;const c=b.getContext('2d');c.fillStyle='#101112';c.fillRect(0,0,1024,160);c.fillStyle='#e74b35';c.fillRect(24,22,10,116);c.font='bold 92px Arial';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('RED FOX',65,80);c.font='27px Arial';c.fillText('ПРЕЗЕНТАЦИЯ',655,83);
const texture=new THREE.CanvasTexture(b);texture.colorSpace=THREE.SRGBColorSpace;
const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.8,.72),new THREE.MeshBasicMaterial({map:texture}));sign.position.set(5.58,4.14,-27.85);sign.rotation.y=-Math.PI/2;scene.add(sign);
const hitbox=new THREE.Mesh(new THREE.PlaneGeometry(11.9,4.35),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hitbox.position.set(5.53,2.18,-27.85);hitbox.rotation.y=-Math.PI/2;scene.add(hitbox);
let start=null;const ray=new THREE.Raycaster();
renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>7||!isReady()||hero.open||red.open)return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects([hitbox,sign],false)[0];if(hit&&hit.distance<22)openRed()});
for(const z of [-24.8,-30.85]){const l=new THREE.PointLight(0xffe6c6,24,7,2);l.position.set(7.7,3.55,z);scene.add(l)}
let loaded=false,resize=()=>{};
$('hero-open').onclick=async()=>{keys.clear();if(!hero.open)hero.showModal();if(loaded){resize();return}loaded=true;const stage=$('hero-stage'),status=$('hero-status');try{const hs=new THREE.Scene();hs.background=new THREE.Color(0x25282c);const hr=new THREE.WebGLRenderer({antialias:true});hr.setPixelRatio(Math.min(devicePixelRatio,1.5));hr.toneMapping=THREE.ACESFilmicToneMapping;stage.prepend(hr.domElement);const hc=new THREE.PerspectiveCamera(42,1,.05,120),ctrl=new OrbitControls(hc,hr.domElement);ctrl.enableDamping=true;ctrl.enablePan=false;hs.add(new THREE.HemisphereLight(0xfff4e8,0x69717d,2.2));for(const [x,y,z,p] of [[-5,7,7,3],[6,2,4,1.5],[1,6,-6,2]]){const l=new THREE.DirectionalLight(0xfff4e9,p);l.position.set(x,y,z);hs.add(l)}
const gltf=await loader.loadAsync('./assets/hero/hero-portrait.glb');hs.add(gltf.scene);const box=new THREE.Box3().setFromObject(gltf.scene),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),r=Math.max(size.x,size.y,size.z);ctrl.target.copy(center);hc.position.copy(center).add(new THREE.Vector3(r*.25,r*.12,r*1.65));ctrl.minDistance=r*.6;ctrl.maxDistance=r*3;ctrl.update();resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;hr.setSize(w,h,false);hc.aspect=w/h;hc.updateProjectionMatrix()};new ResizeObserver(resize).observe(stage);resize();function loop(){requestAnimationFrame(loop);if(hero.open){ctrl.update();hr.render(hs,hc)}}loop();status.hidden=true;window.__TC_HERO_READY__=true}catch(e){status.textContent='Не удалось загрузить портрет: '+e.message;loaded=false;console.error(e)}};
$('hero-close').onclick=()=>hero.close();for(const d of [hero,red])d.addEventListener('close',()=>keys.clear());
$('walk').onclick=()=>{document.getElementById('arrows').style.display='grid';renderer.domElement.tabIndex=0;renderer.domElement.focus()};
}
