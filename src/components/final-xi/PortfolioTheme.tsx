"use client";
import {useEffect,useRef,useState} from "react";
import {Moon,Sun} from "lucide-react";

type Theme="light"|"dark";
const storageKey="atharva-portfolio-theme";
export default function PortfolioTheme(){
 const [theme,setTheme]=useState<Theme>("light");
 const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  let saved:Theme="light";
  try{if(localStorage.getItem(storageKey)==="dark")saved="dark";}catch{/* Storage may be disabled. */}
  setTheme(saved);
  button.current?.closest(".ap-shell")?.setAttribute("data-theme",saved);
 },[]);
 function toggle(){
  const next=theme==="light"?"dark":"light";
  setTheme(next);
  button.current?.closest(".ap-shell")?.setAttribute("data-theme",next);
  try{localStorage.setItem(storageKey,next);}catch{/* Theme still works for this page. */}
 }
 return <button ref={button} className="ap-theme-button" type="button" aria-label={theme==="light"?"Switch to dark theme":"Switch to light theme"} onClick={toggle}>{theme==="light"?<Moon size={18}/>:<Sun size={18}/>}</button>;
}
