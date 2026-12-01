"use client";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function ScrollMotion(){
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);
  const ctx=gsap.context(()=>{
   const words=gsap.utils.toArray(".manifesto-word");
   if(words.length) gsap.fromTo(words,{opacity:0.15},{opacity:1,ease:"none",stagger:0.08,scrollTrigger:{trigger:".manifesto-copy",start:"top 78%",end:"bottom 38%",scrub:true}});
   gsap.fromTo(".process-progress",{scaleX:0},{scaleX:1,ease:"none",scrollTrigger:{trigger:".process-track",start:"top 72%",end:"bottom 55%",scrub:true}});
   gsap.fromTo(".footer-hyperspace",{opacity:0,scaleY:.2},{opacity:1,scaleY:1,ease:"power2.out",scrollTrigger:{trigger:".site-footer",start:"top 90%",end:"top 35%",scrub:true}});
   gsap.utils.toArray<HTMLElement>(".work-card").forEach((card)=>{
    gsap.fromTo(card,{clipPath:"inset(12% 8% 12% 8%)"},{clipPath:"inset(0% 0% 0% 0%)",ease:"none",scrollTrigger:{trigger:card,start:"top 85%",end:"top 25%",scrub:true}});
   });
  });
  const refresh=()=>ScrollTrigger.refresh();
  document.fonts.ready.then(refresh);
  window.addEventListener("load",refresh);
  return ()=>{window.removeEventListener("load",refresh);ctx.revert()};
 },[]);
 return null;
}