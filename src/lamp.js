import * as T from 'three'

// Face outlines in the 880-unit photographic projection, from the rear to the foreground.
const modules = [
 [[54,153],[212,121],[217,254],[59,253]],
 [[201,77],[488,12],[614,39],[615,103],[498,166],[434,177],[338,169],[208,191]],
 [[498,99],[784,38],[849,57],[849,177],[702,209],[498,203]],
 [[110,200],[346,160],[436,177],[438,267],[171,316],[111,303]],
 [[152,309],[237,295],[235,270],[345,254],[349,225],[704,166],[784,184],[785,276],[420,362],[151,402]],
 [[73,391],[351,355],[427,361],[426,453],[196,503],[73,503]],
 [[416,313],[816,256],[858,269],[858,391],[720,414],[418,424]],
 [[26,518],[196,490],[196,466],[349,453],[352,426],[709,386],[791,403],[791,506],[400,567],[82,652],[26,634]],
 [[391,611],[685,589],[766,602],[760,688],[397,696]],
 [[79,585],[394,555],[400,563],[400,701],[83,691]],
 [[397,522],[809,489],[859,502],[859,619],[754,630],[677,616],[397,628]]
]
export async function mountLamp(host,controls){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(2*Math.atan(513.338/2050)*180/Math.PI,1.2,1,5000)
 camera.position.z=2050
 const tex=await new T.TextureLoader().loadAsync('am/media/lamp.webp')
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4)
 const front=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.04})
 const edge=new T.MeshStandardMaterial({color:0xbab1aa,metalness:.52,roughness:.26})
 const rig=new T.Group()
 scene.add(rig,new T.HemisphereLight(0xfffafa,0x554181,2.4))
 const light=new T.DirectionalLight(0xfff2d9,3.5);light.position.set(8,6,2);scene.add(light)
 const parts=modules.map((poly,i)=>{
  const shape=new T.Shape(poly.map(([x,y])=>new T.Vector2(x-440,366.67-y)))
  const geo=new T.ExtrudeGeometry(shape,{depth:14,bevelEnabled:false})
  const pos=geo.attributes.position,uv=geo.attributes.uv
  for(let n=0;n<pos.count;n++)uv.setXY(n,(pos.getX(n)+440)/880,(366.67+pos.getY(n))/733.34)
  geo.computeBoundingBox()
  const center=geo.boundingBox.getCenter(new T.Vector3())
  geo.center()
  const mesh=new T.Mesh(geo,[front,edge]);mesh.renderOrder=i+1;rig.add(mesh)
  return {mesh,center,i,dir:center.x>0?1:-1}
 })
 let raf=0,visible=true,mx=0,my=0,scroll=0,first=0,flip=-10,lastTick=0
 function resize(){const w=host.clientWidth*1.4;renderer.setSize(Math.min(2160,w*Math.min(2,window.devicePixelRatio)),Math.min(2160,w*Math.min(2,window.devicePixelRatio))/1.2,false);wake()}
 const observer=new ResizeObserver(resize)
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake()})
 function wake(){if(!raf&&visible)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0
  if(!visible)return
  if(!first)first=now
  const t=(now-first)/1000,dt=Math.min(.1,(now-lastTick)/1000);lastTick=now
  const follow=1-Math.exp(-dt*8)
  mx+=(controls.x-mx)*follow;my+=(controls.y-my)*follow;scroll+=(controls.scroll-scroll)*follow
  rig.rotation.y=mx*.145+scroll*.15;rig.rotation.x=-my*.09-scroll*.08
  parts.forEach(({mesh,center,i,dir})=>{
   const start=Math.max(0,1-Math.max(0,t-(i%4)*.064)/1.08)**3
   const pulse=Math.min(1,Math.max(0,(now/1000-flip-i*.025)/.95))
   const wave=Math.sin(Math.PI*pulse)**2
   const away=Math.max(0,scroll*1.2-(i%4)*.08)
   mesh.position.set(center.x+dir*(start*130+wave*28+away*48),center.y+start*(i%2?110:-105)+wave*dir*15+away*center.y*.42,-7+(i-5)*.12+wave*56+away*(i%3)*34)
   mesh.rotation.y=dir*(start*1.23+wave*.78+away*.49)
   mesh.rotation.x=wave*.19+away*dir*.25
  })
  renderer.render(scene,camera)
  if(t<1.3||now/1000-flip<1.4||Math.abs(mx-controls.x)+Math.abs(my-controls.y)+Math.abs(scroll-controls.scroll)>.001)wake()
 }
 canvas.setAttribute('aria-hidden','true')
 canvas.addEventListener('webglcontextlost',()=>{host.classList.remove('live');visible=false})
 host.append(canvas);resize();observer.observe(host);io.observe(host)
 host.classList.add('live')
 controls.wake=wake;controls.flip=()=>{flip=performance.now()/1000;wake()}
 return ()=>{io.disconnect();observer.disconnect();cancelAnimationFrame(raf);host.classList.remove('live');canvas.remove();controls.wake=controls.flip=null;parts.forEach(p=>p.mesh.geometry.dispose());tex.dispose();front.dispose();edge.dispose();renderer.dispose()}
}
