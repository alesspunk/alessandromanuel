import React,{useState,useEffect,useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {projects} from './projects'

const media='am/media/', cv='am/files/Alessandro_Manuel_Resume_EN.pdf'
const icon=(name='arrow-up-right')=><i className="ico" style={{maskImage:'url(am/icons/'+name+'.svg)',WebkitMaskImage:'url(am/icons/'+name+'.svg)'}} aria-hidden="true"/>
function useReduced(){
 const [r,set]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>set(m.matches);m.addEventListener('change',change);return()=>m.removeEventListener('change',change)},[])
 return r
}
function Header(){
 const [open,set]=useState(false),button=useRef()
 useEffect(()=>{const outside=e=>{if(!e.target.closest('header'))set(false)};window.addEventListener('pointerdown',outside);return()=>window.removeEventListener('pointerdown',outside)},[])
 useEffect(()=>{function key(e){if(open&&e.key==='Escape'){set(false);button.current.focus()}}document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[open])
 return <header onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))set(false)}}>
  <a className="brand" href="#top" onClick={()=>set(false)}><img alt="" width="96" height="53" src="am/mark.svg"/>Alessandro Manuel</a>
  <div className="role"><span>Senior Product Designer</span><br/><span>Miami, FL · 10+ years</span></div>
  <button ref={button} className="hamburger" aria-label={open?'Close menu':'Open menu'} aria-controls="nav" aria-expanded={open} onClick={()=>set(!open)}>{icon(open?'x':'list')}</button>
  <nav id="nav" className={open?'open':''} onClick={()=>set(false)}><a href="#work">Work</a><a href="#about">About</a><a href={cv} target="_blank" rel="noopener">Résumé {icon()}</a><a href="#contact">Contact {icon()}</a></nav>
 </header>
}
function Preview({active,update}){
 const ref=useRef()
 useEffect(()=>{
   if(!active)return
   const video=ref.current
   let timer
   const stop=()=>{clearTimeout(timer);video.pause();video.classList.remove('running');update(false)}
   const observer=new IntersectionObserver(([entry])=>{
    stop()
    if(entry.intersectionRatio>.8)timer=setTimeout(()=>{video.currentTime=0;video.play().catch(()=>{})},3700)
   },{threshold:[0,.8,1]})
   observer.observe(video)
   return()=>{observer.disconnect();stop()}
 },[active])
 return <video muted playsInline preload="none" className="screen" aria-hidden="true" ref={ref} src={media+'usa.mp4'} onPlaying={e=>{e.currentTarget.classList.add('running');update(true)}} onEnded={e=>{e.currentTarget.classList.remove('running');update(false)}}/>
}
function Hero({reduced,open,blocked}){
 const [showStop,setStop]=useState(false),[quiet,setQuiet]=useState(false)
 const [side,setSide]=useState(0), [turns,setTurns]=useState(0)
 const stage=useRef(),lamp=useRef(),handle=useRef(),gesture=useRef(),motion=useRef({x:0,y:0,scroll:0})
 const flip=()=>{setSide(s=>1-s);setTurns(i=>i+1);motion.current.flip?.()}
 useEffect(()=>{
  const art=stage.current,c=motion.current
  if(reduced)return
  let dispose,disposed=false
  function scroll(){const s=Math.min(1,Math.max(0,window.scrollY/(art.offsetHeight+70)));c.scroll=s;art.style.setProperty('--scroll',s);c.wake?.()}
  function point(e){if(e.pointerType==='touch')return;const r=art.getBoundingClientRect();c.x=(e.clientX-r.left)/r.width*2-1;c.y=(e.clientY-r.top)/r.height*2-1;update()}
  function update(){art.style.setProperty('--rx',c.x);art.style.setProperty('--ry',c.y);c.wake?.()}
  function reset(){c.x=c.y=0;update()}
  import('./lamp').then(async({mountLamp})=>{if(disposed)return;dispose=await mountLamp(lamp.current,c);if(disposed)dispose?.()}).catch(()=>{})
  scroll();window.addEventListener('scroll',scroll,{passive:true});art.addEventListener('pointermove',point);art.addEventListener('pointerleave',reset)
  return()=>{disposed=true;dispose?.();window.removeEventListener('scroll',scroll);art.removeEventListener('pointermove',point);art.removeEventListener('pointerleave',reset);art.removeAttribute('style')}
 },[reduced])
 function down(e){gesture.current={x:e.clientX,y:e.clientY}}
 function up(e){let s=gesture.current;gesture.current=null;if(s&&Math.abs(s.x-e.clientX)>45&&Math.abs(s.y-e.clientY)<52){flip();handle.current=performance.now()}}
 return <section className="hero" aria-labelledby="title">
  <div className="copy">
   <p className="from">From Dessau to Miami.</p>
   <h1 id="title"><span>My first</span> <span>design system</span> <span>was a lamp.</span></h1>
   <p className="lead">Today I design digital products<br/>and the systems behind them.</p>
   <button className="explore link" aria-live="polite" onClick={()=>open(side)}>Explore {side?'Sandals':'OKY Cash'} {icon()}</button>
  </div>
  <figure ref={stage} className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={()=>gesture.current=null}>
   <div className="lamp" ref={lamp}><img src={media+'lamp.webp'} alt="Sculptural reinterpretation of the modular light in cobalt and illuminated white" fetchPriority="high"/></div>
   <button className="flipZone" onClick={()=>{if(!handle.current||performance.now()-handle.current>350)flip()}} aria-label={side?'Flip to OKY Cash':'Flip to Sandals proposal'}>
    <span className="tilt"><span className="phone" style={{transform:'rotateY('+(turns*180)+'deg)'}}>
     {['01','island'].map((src,k)=><span className={'face f'+k} key={src}><img className="screen" src={media+src+'.webp'} alt=""/>{!k&&<Preview update={setStop} active={!quiet&&!reduced&&!side&&!blocked}/>}<img className="frame" src={media+'bezel.webp'} alt=""/></span>)}
    </span></span>
   </button>
   <figcaption><em>Modular light, Dessau 2012 &nbsp; / &nbsp; {side?'Sandals':'OKY'}, Miami</em><span className="actions">{showStop&&<button aria-label="Stop preview" onClick={()=>setQuiet(true)}>{icon('pause')}</button>}<button onClick={flip}>{icon('arrows-clockwise')} Flip</button></span></figcaption>
  </figure>
 </section>
}
function Film({p,auto=false}){
 const v=useRef(),[playing,set]=useState(false),[error,fail]=useState(false)
 useEffect(()=>{let el=v.current;if(auto){el.play().catch(()=>{});return}
 const observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)el.pause()})
 observer.observe(el);return()=>observer.disconnect()},[auto])
 return <div className="film"><video ref={v} muted playsInline loop controls={playing} preload="none" poster={media+p.cover+'.webp'} src={media+p.cover+'.mp4'} aria-label={p.title+' walkthrough'} onPlay={e=>{document.querySelectorAll('.film video').forEach(other=>{if(other!==e.target)other.pause()});set(true)}} onPause={()=>set(false)} onError={()=>fail(true)}/>
 {error?<a className="play" href={media+p.cover+'.mp4'}>Open video</a>:!playing&&<button className="play" aria-label={'Play '+p.title} onClick={()=>v.current.play().catch(()=>fail(true))}>{icon('play')} Play film</button>}
 </div>
}
function Case({index,open,close,reduced}){
 const d=useRef(),p=projects[index]
 useLayoutEffect(()=>{const el=d.current;el.showModal();document.body.classList.add('locked');return()=>{el.close();document.body.classList.remove('locked')}},[])
 useLayoutEffect(()=>{d.current.scrollTop=0;d.current.querySelector('.close').focus({preventScroll:true})},[index])
 return <dialog ref={d} aria-labelledby="case-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===d.current)close()}}>
  <div className="bar"><b>{p.title}</b><button className="close" onClick={close}>Close {icon('x')}</button></div>
  <article key={index}>
   <p className="tag">{p.role} &nbsp; / &nbsp; {p.place}</p><h2 id="case-title">{p.headline}</h2><p>{p.body}</p>
   {p.film?<Film p={p} auto={!reduced}/>:<img className="mainPic" src={media+p.cover+'.webp'} alt={p.id==='liberty'?'Component library and spacing guidelines':'Workshop notes for the institute website'}/>}
   <p>{p.detail}</p><div className={'gallery '+p.id}>{p.gallery.map((src,i)=><img key={src} src={media+src+'.webp'} alt={p.alt[i]}/>)}</div>
   <small>{p.caption}</small>
   {p.url&&<a className="link" target="_blank" rel="noopener" href={p.url}>{p.link} {icon()}</a>}
   <button className="next" onClick={()=>open((index+1)%projects.length)}>Next · {projects[(index+1)%projects.length].title} {icon('arrow-right')}</button>
  </article>
 </dialog>
}
export function App(){
 const reduced=useReduced()
 const active=()=>projects.findIndex(p=>'#case-'+p.id===location.hash)
 const [index,setIndex]=useState(active)
 useEffect(()=>{
  function handle(){setIndex(active())}
  window.addEventListener('hashchange',handle);return()=>window.removeEventListener('hashchange',handle)
 },[])
 function open(i){
  document.querySelectorAll('main video').forEach(v=>v.pause())
  history[index<0?'pushState':'replaceState']({project:true},'','#case-'+projects[i].id);setIndex(i)
 }
 function close(){if(history.state?.project)history.back();else{history.replaceState(null,'',location.pathname+location.search);setIndex(-1)}}
 useLayoutEffect(()=>{
  if(reduced)return
  const ctx=gsap.context(()=>{
    gsap.from('h1 span',{yPercent:55,opacity:0,rotationX:-55,transformOrigin:'left bottom',duration:.82,ease:'power4.out',stagger:.09})
    gsap.from('.from,.lead,.explore',{y:18,opacity:0,duration:.7,stagger:.11,delay:.2,ease:'power2.out'})
    gsap.from('.tilt',{rotationY:-110,yPercent:24,opacity:0,duration:1.25,delay:.14,ease:'power4.out',clearProps:'transform,opacity'})
  })
  const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;target.classList.add('seen');io.unobserve(target)}),{threshold:.06})
  document.querySelectorAll('.reveal').forEach(e=>{io.observe(e);e.classList.add('ready')})
  return()=>{ctx.revert();io.disconnect();document.querySelectorAll('.reveal').forEach(e=>e.classList.remove('ready','seen'))}
 },[reduced])
 return <div id="top">
  <a className="skip" href="#work">Skip to work</a>
  <Header/>
  <main>
   <Hero reduced={reduced} open={open} blocked={index>=0}/>
   <section id="work" className="section"><h2>Selected work</h2>
    <div className="grid">{projects.map((p,i)=><article key={p.id} className={'card reveal '+p.id}>
      {p.film?<Film p={p}/>:<button className="image" aria-label={'Explore '+p.title} onClick={()=>open(i)}><img loading="lazy" src={media+p.cover+'.webp'} alt=""/></button>}
      <div className="meta"><span>0{i+1} / {p.role}</span><span>{p.place}</span></div>
      <h3><button onClick={()=>open(i)}>{p.title} {icon()}</button></h3><p>{p.intro}</p>
    </article>)}</div>
   </section>
   <section id="about" className="section"><h2>About</h2>
    <div className="about reveal"><figure><img loading="lazy" src={media+'am0.webp'} alt="Alessandro sitting in the Bauhaus building in Dessau"/><figcaption>Dessau, Germany</figcaption></figure>
    <div><h3>I’m Alessandro.</h3><p>In Dessau, I designed a lamp you could build one light at a time. I still like starting with a single piece and seeing how far it can go.</p><p>I’m a senior product designer based in Miami. Over the past decade, I’ve led design teams, built a shared design system across markets and shaped the mobile experience at OKY.</p>
    <p>I studied computer science in Panama and earned my M.A. in Information Design at Hochschule Anhalt in Dessau.</p>
    <details><summary>See the original lamp {icon('plus')}</summary><img loading="lazy" src={media+'lamp0.webp'} alt="The original interlocking modular light, Dessau, 2012"/></details>
    </div></div>
   </section>
  </main>
  <footer id="contact"><div className="reveal"><h2>Let’s talk.</h2><a className="email" href="mailto:alesspunk@gmail.com">alesspunk@gmail.com {icon()}</a></div>
  <div className="foot"><span>Alessandro Manuel · Miami, FL</span><a href="https://www.linkedin.com/in/alessandro-manuel" target="_blank" rel="noopener">LinkedIn {icon()}</a><a href={cv} target="_blank" rel="noopener">Résumé {icon()}</a><a href="am/files/Alessandro_Manuel_CV_ES.pdf" target="_blank" rel="noopener" lang="es">CV en español {icon()}</a><a href="#top">Back to top {icon('arrow-up')}</a></div></footer>
  {index>=0&&<Case index={index} open={open} close={close} reduced={reduced}/>}
 </div>
}
