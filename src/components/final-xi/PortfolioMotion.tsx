"use client";
import {useEffect} from "react";
/** Progressive enhancement: no content is hidden when JS or IntersectionObserver is unavailable. */
export default function PortfolioMotion(){
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  const root=document.querySelector(".ap-shell");if(!root)return;
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("ap-revealed");observer.unobserve(entry.target);}}},{threshold:.08});
  root.querySelectorAll("[data-reveal]").forEach(el=>observer.observe(el));
  return()=>observer.disconnect();
 },[]);
 return null;
}
