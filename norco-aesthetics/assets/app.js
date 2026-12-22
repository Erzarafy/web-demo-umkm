(function(){
"use strict";
var React=window.React,ReactDOM=window.ReactDOM,htm=window.htm;
if(!React||!ReactDOM||!htm)return;
var html=htm.bind(React.createElement);
var BOOKSY="https://norcoaesthetics.booksy.com/";
var useState=React.useState,useEffect=React.useEffect,useRef=React.useRef;

var CONCERNS=[
 {id:"jaw",label:"Jawline and teeth grinding",short:"£250",title:"Masseter treatment for jawline slimming and TMJ relief",text:"For a wider or square jawline, jaw clenching or teeth grinding. Book a treatment planning consultation on Booksy and note that you want the masseter area assessed.",price:"£250, 30 minutes"},
 {id:"lips",label:"Lip shape and volume",short:"from £145",title:"Lip filler, 0.8ml or 1ml",text:"0.8ml suits a subtle enhancement or top up. 1ml suits first time lip filler or a fuller maintenance result. The amount can be discussed at your appointment.",price:"From £145, 1 hour"},
 {id:"skin",label:"Skin quality and glow",short:"from £80",title:"Skin boosters, Profhilo, Jalupro and PRP",text:"For hydration, texture, firmness and glow. Skin boosters start at £150, PRP microneedling is £200 and HydraFacial is £80.",price:"From £80"},
 {id:"eyes",label:"Dark or tired under eyes",short:"£150",title:"Under eye skin booster and polynucleotides",text:"For dull or dark under eyes, fine lines and hydration. A course may be advised after assessment.",price:"£150 per session"},
 {id:"unsure",label:"Not sure where to start",short:"consultation",title:"Treatment planning consultation",text:"Start with a consultation if you know the result you want but not the treatment name. Sophie assesses your facial anatomy, goals and suitability before a plan is made.",price:"Book on Booksy"}
];

var GROUPS=[
 {id:"lips",name:"Lips",note:"Lip filler with topical numbing cream before treatment.",items:[
  {name:"0.8ml Lip Filler",desc:"1 hour. A subtle enhancement or top up for previously filled lips.",price:"£145"},
  {name:"1ml Lip Filler",desc:"1 hour. Shape and volume for first time lip filler or a fuller maintenance result.",price:"£160"}]},
 {id:"jaw",name:"Jawline, neck and anti-wrinkle routes",note:"Consultation and suitability assessment come first for prescription treatments.",items:[
  {name:"Masseter Botox, jawline slimming and TMJ relief",desc:"30 minutes. For jaw clenching, teeth grinding and a wider jawline.",price:"£250"},
  {name:"Nefertiti Neck Lift",desc:"30 minutes. A non-surgical treatment for the neck and jawline contour.",price:"£250"},
  {name:"Underarm Botox for excessive sweating",desc:"45 minutes. Price listed for both underarms.",price:"£250"},
  {name:"Two week post Botox review and top up",desc:"15 minutes. Review appointment after anti-wrinkle treatment.",price:"Free"}]},
 {id:"skin",name:"Skin boosters and regeneration",note:"Courses are listed where Booksy shows a package price.",items:[
  {name:"Under Eye Skin Booster",desc:"45 minutes. For dull or dark under eyes, hydration and fine lines.",price:"£150"},
  {name:"Polynucleotides, face or under eyes",desc:"30 minutes per session. Three session package listed at £400.",price:"£150"},
  {name:"Profhilo Skin Remodelling",desc:"1 hour. Booksy states the price includes two sessions one month apart and an aftercare kit.",price:"£360"},
  {name:"Jalupro Skin Booster",desc:"45 minutes. Three sessions two weeks apart listed at £400.",price:"£150"}]},
 {id:"prp",name:"PRP and facials",note:"Platelet rich plasma treatments use a sample of your own blood, prepared in clinic.",items:[
  {name:"HydraFacial, the ultimate facial",desc:"45 minutes. Cleansing, exfoliation, extraction and hydration.",price:"£80"},
  {name:"PRP Microneedling",desc:"1 hour. Microneedling combined with platelet rich plasma.",price:"£200"},
  {name:"Vampire Facial, face and neck",desc:"1 hour 30 minutes. PRP skin rejuvenation for face and neck.",price:"£275"},
  {name:"Vampire Facial, face, neck and chest",desc:"1 hour 30 minutes. PRP rejuvenation across face, neck and décolletage.",price:"£350"},
  {name:"PRP Joint Rejuvenation",desc:"1 hour 30 minutes. PRP therapy for joints and soft tissue repair.",price:"£150"}]}
];

var GALLERY=[
 {src:"img/gallery-profile.jpg?v=1",alt:"Side profile result published by Norco Aesthetics",title:"Profile balancing",text:"Published by the clinic on Booksy."},
 {src:"img/gallery-nose.jpg?v=1",alt:"Facial profile result published by Norco Aesthetics",title:"Facial profile",text:"Published by the clinic on Booksy."},
 {src:"img/gallery-lower-face.jpg?v=1",alt:"Lower face and lip result published by Norco Aesthetics",title:"Lower face and lips",text:"Published by the clinic on Booksy."},
 {src:"img/gallery-lips.jpg?v=1",alt:"Lip filler before and after published by Norco Aesthetics",title:"Lip filler result",text:"Published by the clinic on Booksy."}
];

var FAQS=[
 {q:"Where is Norco Aesthetics?",a:"Norco Aesthetics is on Lockemor Road, Bristol BS13 0RB."},
 {q:"How do I book an appointment?",a:"Use the Booksy link on this page. Booksy is the booking system linked from the Norco Aesthetics Instagram profile, and it holds live availability."},
 {q:"I want jawline slimming assessed. What do I choose?",a:"Choose the treatment planning consultation route on Booksy and state that you want the masseter area assessed for jawline slimming, clenching or teeth grinding. The listed masseter treatment price is £250 for 30 minutes, subject to suitability."},
 {q:"What are the treatment prices?",a:"Public Booksy prices include HydraFacial at £80, lip filler from £145, skin boosters from £150, masseter treatment at £250 and PRP microneedling at £200. The Booksy price range for the clinic is £30 to £550."},
 {q:"Is this the official Norco Aesthetics website?",a:"No. This is a website demo created by WebGampang using public treatment, price, photo and contact information from Norco Aesthetics on Booksy and Instagram."}
];

function trackBooksy(){if(window.gtag)gtag("event","booksy_click",{link_url:BOOKSY});}
function BookBtn(props){
 return html`<a class=${"btn "+(props.variant||"")} href=${BOOKSY} target="_blank" rel="noopener" onClick=${trackBooksy}>${props.children}</a>`;
}

function Header(){
 var ref=useRef(null);
 useEffect(function(){
  function onScroll(){if(ref.current)ref.current.classList.toggle("scrolled",window.scrollY>40);}
  onScroll();window.addEventListener("scroll",onScroll,{passive:true});
  return function(){window.removeEventListener("scroll",onScroll);};
 },[]);
 return html`<header ref=${ref}><div class="wrap nav">
  <a class="brand" href="#top"><strong>NORCO</strong><span>AESTHETICS</span></a>
  <nav class="links" aria-label="Main">
   <a href="#concerns">Treatments by concern</a><a href="#prices">Prices</a><a href="#sophie">Meet Sophie</a><a href="#visit">Visit</a>
  </nav>
  <${BookBtn}>Book on Booksy<//>
 </div></header>`;
}

function Hero(){
 var state=useState(50),pos=state[0],setPos=state[1];
 function move(e){
  var r=e.currentTarget.getBoundingClientRect();
  var x=(e.touches?e.touches[0].clientX:e.clientX);
  setPos(Math.max(4,Math.min(96,((x-r.left)/r.width)*100)));
 }
 var fly=[
  ["img/gallery-lips.jpg","f1"],["img/gallery-profile.jpg","f2"],["img/gallery-nose.jpg","f3"],
  ["img/gallery-lower-face.jpg","f4"],["img/lips-detail.jpg","f5"],["img/hero.jpg","f6"],
  ["img/gallery-lips.jpg","f7"],["img/gallery-profile.jpg","f8"],["img/gallery-nose.jpg","f9"],
  ["img/gallery-lower-face.jpg","f10"]
 ];
 var reviews=[
  ["★★★★★","5.0 rating on Booksy","r1"],["★★★★★","172 client reviews","r2"],
  ["★★★★★","Rated 5.0 in Bristol BS13","r3"],["★★★★★","172 reviews and counting","r4"]
 ];
 return html`<div class="hero" id="top">
  <div class="hero-word" data-hero-word="true" aria-hidden="true">NORCO NORCO</div>
  <div class="wrap hero-grid">
   <div class="hero-copy">
    <span class="eyebrow" data-hero="1"><i></i>Bristol BS13, led by Sophie, GDC Registered Dental Nurse</span>
    <h1 data-hero="2">See the result, then <span class="gold">book the treatment</span> in Bristol</h1>
    <p class="lead" data-hero="3">See real client results first, then check the price and book through Booksy. Drag the handle on the photo to compare before and after.</p>
    <div class="hero-actions" data-hero="4">
     <a class="btn" href="#prices">See treatment prices</a>
     <a class="btn ghost" href="#concerns">Start with your concern</a>
    </div>
    <div class="hero-meta" data-hero="5">
     <div><strong>5.0</strong><span>Booksy, 172 reviews</span></div>
     <div><strong>£80</strong><span>HydraFacial, 45 minutes</span></div>
     <div><strong>£145</strong><span>Lip filler from, 1 hour</span></div>
    </div>
   </div>
   <div class="hero-visual">
    <div class="ba-slider" data-hero-img="1" onPointerDown=${move} onPointerMove=${function(e){if(e.buttons)move(e);}} role="slider" aria-label="Before and after comparison" aria-valuenow=${Math.round(pos)}>
     <img class="ba-before" src="img/ba-before-hd.jpg?v=1" alt="Client before treatment at Norco Aesthetics"/>
     <img class="ba-after" src="img/ba-after-hd.jpg?v=1" alt="Client after treatment at Norco Aesthetics" style=${{clipPath:"inset(0 0 0 "+pos+"%)"}}/>
     <span class="ba-lab left">Before</span><span class="ba-lab right">After</span>
     <span class="ba-line" style=${{left:pos+"%"}}></span>
     <span class="ba-knob" style=${{left:pos+"%"}}>‹ ›</span>
    </div>
    <div class="ba-hint">Drag to compare</div>
    <div class="hero-arch-line" aria-hidden="true"></div>
    <figure class="hero-main" data-hero-img="1"><img src="img/hero.jpg?v=1" width="540" height="1180" alt="Client profile after a Norco Aesthetics facial treatment in Bristol" fetchpriority="high" data-parallax="8"/></figure>
    <figure class="hero-card" data-hero-img="2"><img src="img/lips-detail.jpg?v=1" width="640" height="427" alt="Lip filler result at Norco Aesthetics" loading="lazy"/><figcaption>Lip filler result</figcaption></figure>
    <div class="hero-badge" data-hero-img="3" aria-hidden="true">
     <svg viewBox="0 0 120 120"><defs><path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs><text><textPath href="#badge-circle">NORCO AESTHETICS • BRISTOL BS13 • </textPath></text></svg>
     <strong>5.0</strong><span>172 reviews</span>
    </div>
    <div class="hero-chip" data-hero-img="3"><span class="chip-label">Jawline slimming</span><strong>Masseter £250</strong><span>30 minutes, book on Booksy</span></div>
    <div class="hero-side" aria-hidden="true">Profile balancing, Bristol</div>
   </div>
  </div>
 </div>`;
}

function Quick(){
 var items=[
  ["Lip filler","From £145","1 hour","Natural shape and volume, assessed first.","img/gallery-lips.jpg"],
  ["Jawline slimming","£250","30 minutes","Masseter treatment, no booking note needed.","img/gallery-profile.jpg"],
  ["Skin boosters","From £150","30 to 45 minutes","Hydration and skin quality, course prices listed.","img/gallery-nose.jpg"],
  ["PRP treatments","From £150","1 hour","Regeneration options with prices before booking.","img/gallery-lower-face.jpg"]
 ];
 return html`<section class="quick" id="popular"><div class="wrap">
  <p class="kicker" data-reveal="1">Most booked</p>
  <h2 data-reveal="1">Popular treatments, prices first</h2>
  <p class="section-lead" data-reveal="1">Sophie assesses your face first and aims for a natural result. If a treatment is not suitable, she will say so before you book.</p>
  <div class="quick-grid">
   ${items.map(function(it){return html`<article class="quick-card" key=${it[0]} data-reveal="1">
    <img src=${it[4]} alt=${it[0]+" result at Norco Aesthetics Bristol"} loading="lazy"/>
    <div><h3>${it[0]}</h3><p>${it[3]}</p>
    <div class="quick-meta"><strong>${it[1]}</strong><span>${it[2]}</span></div>
    <div class="quick-actions"><a class="quick-book" href=${BOOKSY} target="_blank" rel="noopener" onClick=${trackBooksy}>Book this treatment</a>
    <a class="quick-ask" href="mailto:norcoaesthetics@gmail.com?subject=Treatment%20question%20for%20Norco%20Aesthetics">Ask first</a></div>
    </div></article>`;})}
  </div>
 </div></section>`;
}

function Marquee(){
 var words=["LIP FILLER","PROFILE BALANCING","SKIN BOOSTERS","PRP","HYDRAFACIAL","JAWLINE SLIMMING","POLYNUCLEOTIDES","BRISTOL BS13"];
 var row=words.concat(words);
 return html`<div class="marquee" aria-hidden="true"><div class="marquee-track">${row.map(function(w,i){return html`<span key=${i}>${w}</span>`;})}</div></div>`;
}

function Concerns(){
 var state=useState("jaw"),active=state[0],setActive=state[1];
 var current=CONCERNS.filter(function(c){return c.id===active;})[0];
 return html`<section id="concerns"><div class="wrap">
  <p class="kicker" data-reveal="1">Treatments by concern</p>
  <h2 data-reveal="1">Facial treatments in Bristol, start with your concern</h2>
  <p class="section-lead" data-reveal="1">Pick a concern and the matching treatment route is shown here, so the reason for your consultation is clear before you reach the booking page.</p>
  <div class="concern-grid">
   <div class="concern-list" role="group" aria-label="Choose a concern">
    ${CONCERNS.map(function(c){return html`<button key=${c.id} type="button" class="concern-btn" aria-pressed=${active===c.id} onClick=${function(){setActive(c.id);}}><b>${c.label}</b><span>${c.short}</span></button>`;})}
   </div>
   <div class="concern-panel" key=${current.id} data-panel="1" aria-live="polite">
    <h3>${current.title}</h3><p>${current.text}</p>
    <div class="concern-price">${current.price}</div>
    <${BookBtn}>Book this route on Booksy<//>
   </div>
  </div>
 </div></section>`;
}

function Sophie(){
 return html`<section id="sophie" style=${{paddingTop:"10px"}}><div class="wrap split">
  <figure data-reveal="1"><img src="img/sophie-studio.jpg?v=1" width="880" height="1100" alt="Sophie, founder of Norco Aesthetics in Bristol" loading="lazy" data-parallax="7"/></figure>
  <div>
   <p class="kicker" data-reveal="1">Meet Sophie</p>
   <h2 data-reveal="1">Meet Sophie at the Bristol clinic</h2>
   <p class="section-lead" style=${{marginBottom:"0"}} data-reveal="1">Sophie is the owner and founder of Norco Aesthetics. Her public profile describes bespoke aesthetics and profile balancing, with natural and refined enhancements as the aim. The clinic has moved into a new treatment room and is expanding its space and treatment offer.</p>
   <ul class="facts" data-reveal="1">
    <li><strong>Qualification</strong><span>GDC Registered Dental Nurse</span></li>
    <li><strong>Experience</strong><span>Five years running Norco Aesthetics full time</span></li>
    <li><strong>Clinic</strong><span>Lockemor Road, Bristol BS13 0RB</span></li>
    <li><strong>Booking</strong><span>Booksy, linked from Instagram</span></li>
    <li><strong>Contact</strong><span>norcoaesthetics@gmail.com</span></li>
   </ul>
  </div>
 </div></section>`;
}

function Prices(){
 var qState=useState(""),query=qState[0],setQuery=qState[1];
 var tState=useState("all"),tab=tState[0],setTab=tState[1];
 var q=query.trim().toLowerCase();
 var visible=GROUPS.filter(function(g){return tab==="all"||g.id===tab;}).map(function(g){
  return {group:g,items:g.items.filter(function(i){return !q||(i.name+" "+i.desc).toLowerCase().indexOf(q)>-1;})};
 }).filter(function(x){return x.items.length>0;});
 var tabs=[{id:"all",name:"All treatments"}].concat(GROUPS.map(function(g){return {id:g.id,name:g.name.split(",")[0]};}));
 return html`<section class="prices" id="prices"><div class="wrap">
  <p class="kicker" data-reveal="1">Price list</p>
  <h2 data-reveal="1">Norco Aesthetics treatment prices</h2>
  <p class="section-lead" data-reveal="1">Prices and appointment lengths below are the public Booksy listings checked for this demo. The full live menu and availability stay on Booksy.</p>
  <div class="price-tools">
   <input class="search" type="search" placeholder="Search treatments, for example lip or PRP" aria-label="Search treatments" value=${query} onInput=${function(e){setQuery(e.target.value);}}/>
   <div class="tabs" role="group" aria-label="Filter by category">
    ${tabs.map(function(t){return html`<button key=${t.id} type="button" class="tab" aria-pressed=${tab===t.id} onClick=${function(){setTab(t.id);}}>${t.name}</button>`;})}
   </div>
  </div>
  ${visible.map(function(x){return html`<div class="group" key=${x.group.id}>
   <h3>${x.group.name}</h3><p>${x.group.note}</p>
   <ul class="price-list">${x.items.map(function(i){return html`<li class="price-item" key=${i.name}>
    <div><div class="price-name">${i.name}</div><div class="price-desc">${i.desc}</div></div>
    <div class="price-side"><div class="price-value">${i.price}</div><a class="book-link" href=${BOOKSY} target="_blank" rel="noopener" onClick=${trackBooksy}>Book on Booksy</a></div>
   </li>`;})}</ul>
  </div>`;})}
  ${visible.length===0?html`<p class="section-lead" style=${{marginTop:"34px"}}>No treatment matches that search. Clear the search to see the full price list.</p>`:null}
 </div></section>`;
}

function Gallery(){
 var ref=useRef(null),barRef=useRef(null);
 function onScroll(){
  var el=ref.current;if(!el||!barRef.current)return;
  var max=el.scrollWidth-el.clientWidth;
  var pct=max>0?18+(el.scrollLeft/max)*82:100;
  barRef.current.style.width=pct+"%";
 }
 return html`<section id="results"><div class="wrap">
  <div class="gallery-head">
   <div><p class="kicker" data-reveal="1">Client results</p><h2 data-reveal="1">Client results from Norco Aesthetics</h2></div>
   <p class="section-lead" style=${{marginBottom:"0"}} data-reveal="1">Photographs published by the clinic on Booksy and Instagram. Swipe through the gallery. Results and suitability vary.</p>
  </div>
  <div class="gallery" ref=${ref} onScroll=${onScroll}>
   ${GALLERY.map(function(g){return html`<figure key=${g.src}><div class="frame"><img src=${g.src} width="360" height="360" alt=${g.alt} loading="lazy"/></div><figcaption><strong>${g.title}</strong>${g.text}</figcaption></figure>`;})}
  </div>
  <div class="progress" aria-hidden="true"><i ref=${barRef}></i></div>
 </div></section>`;
}

function Visit(){
 return html`<section class="visit" id="visit"><div class="wrap">
  <p class="kicker" data-reveal="1">Visit</p>
  <h2 data-reveal="1">Visit Norco Aesthetics in Bristol</h2>
  <p class="section-lead" data-reveal="1">Lockemor Road, Bristol BS13 0RB. Booking and live availability remain on Booksy, so this website does not replace the clinic booking system.</p>
  <div class="visit-grid">
   <div data-reveal="1"><h3>Opening hours on Booksy</h3>
    <ul class="hours">
     <li><span>Monday to Wednesday</span><strong>10:00 to 14:30</strong></li>
     <li><span>Thursday</span><strong>17:00 to 20:30</strong></li>
     <li><span>Saturday</span><strong>09:00 to 13:00</strong></li>
    </ul></div>
   <div data-reveal="1"><h3>Contact the clinic</h3>
    <p>Email <a href="mailto:norcoaesthetics@gmail.com">norcoaesthetics@gmail.com</a><br/>
    Instagram <a href="https://www.instagram.com/norcoaesthetics/" target="_blank" rel="noopener">@norcoaesthetics</a></p>
    <${BookBtn}>Check availability on Booksy<//>
   </div>
  </div>
 </div></section>`;
}

function Faq(){
 return html`<section id="faq"><div class="wrap">
  <p class="kicker" data-reveal="1">Questions</p>
  <h2 data-reveal="1">Norco Aesthetics questions before booking</h2>
  <p class="section-lead" data-reveal="1">Direct answers from the clinic public listings.</p>
  ${FAQS.map(function(f){return html`<details key=${f.q}><summary><span>${f.q}</span><span class="toggle"><span class="open">View answer</span><span class="close">Close</span></span></summary><p class="answer">${f.a}</p></details>`;})}
 </div></section>`;
}

function Intro(props){
 var fly=[
  ["img/gallery-lips.jpg","i1"],["img/gallery-profile.jpg","i5"],
  ["img/gallery-nose.jpg","i7"],["img/lips-detail.jpg","i8"]
 ];
 var reviews=[
  ["★★★★★","5.0, 172 reviews on Booksy","ir2"]
 ];
 return html`<div class="intro" data-intro="1">
  <div class="intro-giant" aria-hidden="true">${"NORCO".split("").map(function(c,i){return html`<span key=${i} data-intro-letter="1">${c}</span>`;})}</div>
  <img class="intro-portrait" data-intro-portrait="1" src="img/hero.jpg?v=1" alt="Client result at Norco Aesthetics in Bristol"/>
  <div class="intro-fly" aria-hidden="true">
   ${fly.map(function(f,i){return html`<img key=${i} class=${"intro-photo "+f[1]} data-intro-fly="1" src=${f[0]} alt="" loading="lazy"/>`;})}
   ${reviews.map(function(r,i){return html`<div key=${"r"+i} class=${"intro-review "+r[2]} data-intro-review="1"><b>${r[0]}</b><span>${r[1]}</span></div>`;})}
  </div>
  <div class="intro-copy" data-intro-copy="1">
   <p class="intro-eyebrow">Bristol BS13, led by Sophie, GDC Registered Dental Nurse</p>
   <h2>Lip filler and <span>skin treatments</span></h2>
   <p class="intro-sub">Profile balancing in Bristol. Prices listed before you book on Booksy.</p>
   <div class="intro-info">
    <span>Lip filler from £145</span><span>Masseter £250</span><span>Skin boosters from £150</span><span>5.0, 172 reviews</span>
   </div>
   <div class="intro-actions"><button class="btn intro-cta" onClick=${props.onEnter}>Enter the clinic</button>
   <button class="intro-skip" onClick=${props.onPrices}>See treatment prices</button></div>
  </div>
 </div>`;
}

function App(){
 var state=useState(false),entered=state[0],setEntered=state[1];
 var qa=location.search.indexOf("qa=1")!==-1;
 var desktop=window.innerWidth>900;
 useEffect(function(){if(!qa)initMotion();},[]);
 useEffect(function(){
  if(desktop&&!entered&&!qa){document.body.style.overflow="hidden";}
  else{document.body.style.overflow="";}
  return function(){document.body.style.overflow="";};
 },[entered]);
 function enter(target){
  var el=document.querySelector("[data-intro]");
  function done(){setEntered(true);setTimeout(function(){if(target){var t=document.querySelector(target);if(t)t.scrollIntoView({behavior:"smooth"});}else window.scrollTo(0,0);},60);}
  if(el&&window.gsap&&!qa){
   window.gsap.timeline({onComplete:done})
    .to("[data-intro-copy]",{y:-40,opacity:0,duration:.55,ease:"expo.in"})
    .to("[data-intro-fly],[data-intro-review]",{scale:.6,opacity:0,duration:.6,stagger:.03,ease:"expo.in"},"<")
    .to("[data-intro-portrait]",{scale:1.12,opacity:0,duration:.8,ease:"expo.in"},"<")
    .to(el,{yPercent:-100,duration:.95,ease:"expo.inOut"},"-=0.35");
  }else done();
 }
 return html`<div>
  ${desktop&&!entered&&!qa?html`<${Intro} onEnter=${function(){enter(null);}} onPrices=${function(){enter("#prices");}}/>`:null}
  <${Header}/>
  <main>
   <${Hero}/><${Marquee}/><${Quick}/><${Concerns}/><${Sophie}/><${Prices}/><${Gallery}/><${Visit}/><${Faq}/>
  </main>
  <div class="sticky-bar"><span>Lip filler from £145</span><a href="#prices">Prices</a><a class="sticky-book" href=${BOOKSY} target="_blank" rel="noopener" onClick=${trackBooksy}>Book on Booksy</a></div>
  <footer><div class="wrap">Norco Aesthetics, Lockemor Road, Bristol BS13 0RB. Email norcoaesthetics@gmail.com. Booking through Booksy.</div></footer>
  <a class="watermark" href="https://webgampang.com/" target="_blank" rel="noopener"><b>Website demo created by WebGampang.</b> This demo may not be used for official purposes. Official use requires WebGampang services, otherwise copyright sanctions apply.</a>
 </div>`;
}

function initMotion(){
 var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduce||!window.gsap)return;
 var gsap=window.gsap;
 if(window.ScrollTrigger)gsap.registerPlugin(window.ScrollTrigger);
 if(window.Lenis&&window.innerWidth>900){
  var lenis=new window.Lenis({duration:1.15,smoothWheel:true});
  if(window.ScrollTrigger)lenis.on("scroll",window.ScrollTrigger.update);
  gsap.ticker.add(function(time){lenis.raf(time*1000);});
  gsap.ticker.lagSmoothing(0);
 }
 var tl=gsap.timeline({defaults:{ease:"expo.out"}});
 tl.from("[data-hero]",{y:34,opacity:0,duration:1,stagger:.09})
   .from("[data-hero-img='1']",{clipPath:"inset(100% 0 0 0)",duration:1.25},"-=0.75")
   .from("[data-hero-img='2']",{y:46,opacity:0,rotate:-3,duration:.95},"-=0.7")
   .from("[data-hero-img='3']",{y:26,opacity:0,duration:.8},"-=0.65")
   .from("[data-hero-word]",{xPercent:-4,opacity:0,duration:1.4},"-=1.1");
 if(window.innerWidth>900){
  gsap.from("[data-intro-letter]",{yPercent:70,opacity:0,rotate:5,duration:1.35,stagger:.09,ease:"expo.out",delay:.1});
  gsap.from("[data-intro-portrait]",{clipPath:"inset(100% 0 0 0)",duration:1.35,ease:"expo.out",delay:.35});
  gsap.from("[data-intro-fly]",{scale:0,opacity:0,duration:.9,stagger:.07,ease:"back.out(1.7)",delay:.7,clearProps:"scale"});
  gsap.utils.toArray("[data-intro-fly]").forEach(function(el,i){
   gsap.to(el,{y:(i%2?16:-16),x:(i%3-1)*10,rotate:(i%2?4:-4),duration:2.6+(i%4)*.5,yoyo:true,repeat:-1,ease:"sine.inOut",delay:1.4+i*.13});
  });
  gsap.from("[data-intro-review]",{y:26,opacity:0,scale:.85,duration:.8,stagger:.3,ease:"back.out(1.8)",delay:1.15});
  gsap.utils.toArray("[data-intro-review]").forEach(function(el,i){
   gsap.to(el,{y:-11,duration:2.2+i*.4,yoyo:true,repeat:-1,ease:"sine.inOut",delay:2+i*.3});
  });
  gsap.from("[data-intro-copy]",{y:44,opacity:0,duration:1.05,ease:"expo.out",delay:.85});
 }
 if(window.ScrollTrigger){
  gsap.to("[data-hero-word]",{xPercent:-9,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
  gsap.utils.toArray("[data-reveal]").forEach(function(el){
   gsap.from(el,{y:30,opacity:0,duration:.95,ease:"expo.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
  });
  gsap.utils.toArray("[data-parallax]").forEach(function(img){
   gsap.fromTo(img,{yPercent:-4},{yPercent:4,ease:"none",scrollTrigger:{trigger:img.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
  });
 }
 var panel=document.querySelector("[data-panel]");
 if(panel&&window.MutationObserver){
  var first=true;
  new MutationObserver(function(){
   if(first){first=false;return;}
   gsap.fromTo(panel,{y:16,opacity:.35},{y:0,opacity:1,duration:.65,ease:"expo.out"});
  }).observe(panel.parentElement,{childList:true});
 }
}

ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
})();
