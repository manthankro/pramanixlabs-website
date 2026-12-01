export type Tier="none"|"low"|"mid"|"high";
interface NavigatorWithDeviceMemory extends Navigator{deviceMemory?:number}
export function detectTier():Tier{
 if(typeof window==="undefined")return"none";
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return"none";
 const canvas=document.createElement("canvas");
 if(!canvas.getContext("webgl2"))return"none";
 const cores=navigator.hardwareConcurrency??4;
 const memory=(navigator as NavigatorWithDeviceMemory).deviceMemory??4;
 const touch=window.matchMedia("(pointer: coarse)").matches;
 if(cores<=4||memory<=2)return"low";
 return touch?"mid":"high";
}