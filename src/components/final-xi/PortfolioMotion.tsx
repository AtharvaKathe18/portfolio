"use client";
import {useEffect} from "react";
import {portfolioHref} from "./portfolio-routes";
/** Progressive enhancement: no content is hidden when JS or IntersectionObserver is unavailable. */
export default function PortfolioMotion(){
 useEffect(()=>{
  // Old shared /portfolio#projects (etc.) links still reach their dedicated page.
  const redirectLegacy=()=>{
   if(window.location.pathname.replace(/\/$/,"")!=="/portfolio")return;
   const target=portfolioHref(window.location.hash.slice(1));
   if(target!=="/portfolio")window.location.replace(target);
  };
  redirectLegacy();
  window.addEventListener("hashchange",redirectLegacy);
  return()=>window.removeEventListener("hashchange",redirectLegacy);
 },[]);
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  const root=document.querySelector(".ap-shell");if(!root)return;
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("ap-revealed");observer.unobserve(entry.target);}}},{threshold:.08});
  root.querySelectorAll("[data-reveal]").forEach(el=>observer.observe(el));
  return()=>observer.disconnect();
 },[]);
 return null;
}
