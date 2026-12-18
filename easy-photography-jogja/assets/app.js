
(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce)document.documentElement.classList.add('js-motion');
var header=document.querySelector('header');
function onScroll(){if(header)header.classList.toggle('scrolled',scrollY>40);
 var bg=document.querySelector('.hero .collage');
 if(bg&&!reduce&&scrollY<innerHeight)bg.style.transform='translateY('+(scrollY*0.045)+'px)';}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if('IntersectionObserver' in window&&!reduce){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('[data-reveal]').forEach(function(el){io.observe(el);});
}else{document.querySelectorAll('[data-reveal]').forEach(function(el){el.classList.add('in');});}
document.querySelectorAll('.collage .tile').forEach(function(t){t.addEventListener('mouseenter',function(){t.classList.add('is-hover');});t.addEventListener('mouseleave',function(){t.classList.remove('is-hover');});});
document.addEventListener('click',function(e){var a=e.target.closest('a[href*="wa.me"]');if(a&&window.gtag)gtag('event','whatsapp_click',{link_url:a.href,page:location.pathname});});
})();
