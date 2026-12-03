import{b as j,l as r,j as s,m as p,n as w,ab as a,ac as y,F as N,q as k,f as S,bb as A,ba as G,b9 as L,bc as V,cI as F,b8 as X,ar as W,at as f,au as B,u as J,af as M,e as H,aA as E,cJ as K,aM as O,g as U,i as Z,r as Q,C as ee}from"./index-XnYm16LD.js";import{f as D}from"./image-plus-BD9M5qum.js";const re=["id"],te=["stop-color"],ie=["stop-color"],oe=["viewBox"],le=["d","stroke-width"],ae=["d","stroke-width"],se={success:(r(),k(V)),error:(r(),k(L)),warning:(r(),k(G)),info:(r(),k(A))};var ne=j({name:"ProgressCircle",props:{clsPrefix:{type:String,required:!0},status:{type:String,required:!0},strokeWidth:{type:Number,required:!0},fillColor:[String,Object],railColor:String,railStyle:[String,Object],percentage:{type:Number,default:0},offsetDegree:{type:Number,default:0},showIndicator:{type:Boolean,required:!0},indicatorTextColor:String,unit:String,viewBoxWidth:{type:Number,required:!0},gapDegree:{type:Number,required:!0},gapOffsetDegree:{type:Number,default:0}},setup(e,{slots:n}){const c=S(()=>{const t="gradient",{fillColor:i}=e;return typeof i=="object"?`${t}-${F(JSON.stringify(i))}`:t});function m(t,i,l,h){const{gapDegree:v,viewBoxWidth:b,strokeWidth:x}=e,d=50,$=0,g=d,o=0,_=100,P=50+x/2,C=`M ${P},${P} m ${$},${g}
      a ${d},${d} 0 1 1 ${o},-100
      a ${d},${d} 0 1 1 0,${_}`,z=Math.PI*2*d;return{pathString:C,pathStyle:{stroke:h==="rail"?l:typeof e.fillColor=="object"?`url(#${c.value})`:l,strokeDasharray:`${Math.min(t,100)/100*(z-v)}px ${b*8}px`,strokeDashoffset:`-${v/2}px`,transformOrigin:i?"center":void 0,transform:i?`rotate(${i}deg)`:void 0}}}const u=()=>{const t=typeof e.fillColor=="object",i=t?e.fillColor.stops[0]:"",l=t?e.fillColor.stops[1]:"";return t&&(r(),s("defs",null,[p("linearGradient",{id:c.value,x1:"0%",y1:"100%",x2:"100%",y2:"0%"},[p("stop",{offset:"0%","stop-color":i},null,8,te),p("stop",{offset:"100%","stop-color":l},null,8,ie)],8,re)]))};return()=>{const{fillColor:t,railColor:i,strokeWidth:l,offsetDegree:h,status:v,percentage:b,showIndicator:x,indicatorTextColor:d,unit:$,gapOffsetDegree:g,clsPrefix:o}=e,{pathString:_,pathStyle:P}=m(100,0,i,"rail"),{pathString:C,pathStyle:z}=m(b,h,t,"fill"),R=100+l;return r(),s("div",{class:a(`${o}-progress-content`),role:"none"},[p("div",{class:a(`${o}-progress-graph`),"aria-hidden":!0},[p("div",{class:a(`${o}-progress-graph-circle`),style:w({transform:g?`rotate(${g}deg)`:void 0})},[(r(),s("svg",{viewBox:`0 0 ${R} ${R}`},[y(()=>u()),p("g",null,[p("path",{class:a(`${o}-progress-graph-circle-rail`),d:_,"stroke-width":l,"stroke-linecap":"round",fill:"none",style:w(P)},null,14,le)]),p("g",null,[p("path",{class:a([`${o}-progress-graph-circle-fill`,b===0&&`${o}-progress-graph-circle-fill--empty`]),d:C,"stroke-width":l,"stroke-linecap":"round",fill:"none",style:w(z)},null,14,ae)])],8,oe))],6)],2),x?(r(),s("div",{key:0},[n.default?(r(),s("div",{key:0,class:a(`${o}-progress-custom-content`),role:"none"},[y(()=>n.default())],2)):(r(),s(N,{key:1},[v!=="default"?(r(),s("div",{key:0,class:a(`${o}-progress-icon`),"aria-hidden":!0},[(r(),k(X,{clsPrefix:o},{default:()=>se[v]},1032,["clsPrefix"]))],2)):(r(),s("div",{key:1,class:a(`${o}-progress-text`),style:w({color:d}),role:"none"},[p("span",{class:a(`${o}-progress-text__percentage`)},[y(()=>b)],2),p("span",{class:a(`${o}-progress-text__unit`)},[y(()=>$)],2)],6))],64))])):y(()=>null)],2)}}});const ce={success:(r(),k(V)),error:(r(),k(L)),warning:(r(),k(G)),info:(r(),k(A))};var de=j({name:"ProgressLine",props:{clsPrefix:{type:String,required:!0},percentage:{type:Number,default:0},railColor:String,railStyle:[String,Object],fillColor:[String,Object],status:{type:String,required:!0},indicatorPlacement:{type:String,required:!0},indicatorTextColor:String,unit:{type:String,default:"%"},processing:{type:Boolean,required:!0},showIndicator:{type:Boolean,required:!0},height:[String,Number],railBorderRadius:[String,Number],fillBorderRadius:[String,Number]},setup(e,{slots:n}){const c=S(()=>D(e.height)),m=S(()=>typeof e.fillColor=="object"?`linear-gradient(to right, ${e.fillColor?.stops[0]} , ${e.fillColor?.stops[1]})`:e.fillColor),u=S(()=>e.railBorderRadius!==void 0?D(e.railBorderRadius):e.height!==void 0?D(e.height,{c:.5}):""),t=S(()=>e.fillBorderRadius!==void 0?D(e.fillBorderRadius):e.railBorderRadius!==void 0?D(e.railBorderRadius):e.height!==void 0?D(e.height,{c:.5}):"");return()=>{const{indicatorPlacement:i,railColor:l,railStyle:h,percentage:v,unit:b,indicatorTextColor:x,status:d,showIndicator:$,processing:g,clsPrefix:o}=e;return r(),s("div",{class:a(`${o}-progress-content`),role:"none"},[p("div",{class:a(`${o}-progress-graph`),"aria-hidden":!0},[p("div",{class:a([`${o}-progress-graph-line`,{[`${o}-progress-graph-line--indicator-${i}`]:!0}])},[p("div",{class:a(`${o}-progress-graph-line-rail`),style:w([{backgroundColor:l,height:c.value,borderRadius:u.value},h])},[p("div",{class:a([`${o}-progress-graph-line-fill`,g&&`${o}-progress-graph-line-fill--processing`]),style:w({maxWidth:`${e.percentage}%`,background:m.value,height:c.value,lineHeight:c.value,borderRadius:t.value})},[i==="inside"?(r(),s("div",{key:0,class:a(`${o}-progress-graph-line-indicator`),style:w({color:x})},[n.default?(r(),s(N,{key:0},[y(()=>n.default())],64)):(r(),s(N,{key:1},[y(()=>`${v}${b}`)],64))],6)):y(()=>null)],6)],6)],2)],2),$&&i==="outside"?(r(),s("div",{key:0},[n.default?(r(),s("div",{key:0,class:a(`${o}-progress-custom-content`),style:w({color:x}),role:"none"},[y(()=>n.default())],6)):(r(),s(N,{key:1},[d==="default"?(r(),s("div",{key:0,role:"none",class:a(`${o}-progress-icon ${o}-progress-icon--as-text`),style:w({color:x})},[y(()=>v),y(()=>b)],6)):(r(),s("div",{key:1,class:a(`${o}-progress-icon`),"aria-hidden":!0},[(r(),k(X,{clsPrefix:o},{default:()=>ce[d]},1032,["clsPrefix"]))],2))],64))])):y(()=>null)],2)}}});const ge=["id"],ue=["stop-color"],fe=["stop-color"],pe=["d","stroke-width"],he=["d","stroke-width"],ye=["viewBox"];function T(e,n,c=100){return`m ${c/2} ${c/2-e} a ${e} ${e} 0 1 1 0 ${2*e} a ${e} ${e} 0 1 1 0 -${2*e}`}var me=j({name:"ProgressMultipleCircle",props:{clsPrefix:{type:String,required:!0},viewBoxWidth:{type:Number,required:!0},percentage:{type:Array,default:[0]},strokeWidth:{type:Number,required:!0},circleGap:{type:Number,required:!0},showIndicator:{type:Boolean,required:!0},fillColor:{type:Array,default:()=>[]},railColor:{type:Array,default:()=>[]},railStyle:{type:Array,default:()=>[]}},setup(e,{slots:n}){const c=S(()=>e.percentage.map((u,t)=>`${Math.PI*u/100*(e.viewBoxWidth/2-e.strokeWidth/2*(1+2*t)-e.circleGap*t)*2}, ${e.viewBoxWidth*8}`)),m=(u,t)=>{const i=e.fillColor[t],l=typeof i=="object"?i.stops[0]:"",h=typeof i=="object"?i.stops[1]:"";return typeof e.fillColor[t]=="object"&&(r(),s("linearGradient",{id:`gradient-${t}`,x1:"100%",y1:"0%",x2:"0%",y2:"100%"},[p("stop",{offset:"0%","stop-color":l},null,8,ue),p("stop",{offset:"100%","stop-color":h},null,8,fe)],8,ge))};return()=>{const{viewBoxWidth:u,strokeWidth:t,circleGap:i,showIndicator:l,fillColor:h,railColor:v,railStyle:b,percentage:x,clsPrefix:d}=e;return r(),s("div",{class:a(`${d}-progress-content`),role:"none"},[p("div",{class:a(`${d}-progress-graph`),"aria-hidden":!0},[p("div",{class:a(`${d}-progress-graph-circle`)},[(r(),s("svg",{viewBox:`0 0 ${u} ${u}`},[p("defs",null,[y(()=>x.map(($,g)=>m($,g)))]),y(()=>x.map(($,g)=>(r(),s("g",{key:g},[p("path",{class:a(`${d}-progress-graph-circle-rail`),d:T(u/2-t/2*(1+2*g)-i*g,t,u),"stroke-width":t,"stroke-linecap":"round",fill:"none",style:w([{strokeDashoffset:0,stroke:v[g]},b[g]])},null,14,pe),p("path",{class:a([`${d}-progress-graph-circle-fill`,$===0&&`${d}-progress-graph-circle-fill--empty`]),d:T(u/2-t/2*(1+2*g)-i*g,t,u),"stroke-width":t,"stroke-linecap":"round",fill:"none",style:w({strokeDasharray:c.value[g],strokeDashoffset:0,stroke:typeof h[g]=="object"?`url(#gradient-${g})`:h[g]})},null,14,he)]))))],8,ye))],2)],2),l&&n.default?(r(),s("div",{key:0},[p("div",{class:a(`${d}-progress-text`)},[y(()=>n.default())],2)])):y(()=>null)],2)}}}),ve=W([f("progress",{display:"inline-block"},[f("progress-icon",`
 color: var(--n-icon-color);
 transition: color .3s var(--n-bezier);
 `),B("line",`
 width: 100%;
 display: block;
 `,[f("progress-content",`
 display: flex;
 align-items: center;
 `,[f("progress-graph",{flex:1})]),f("progress-custom-content",{marginLeft:"14px"}),f("progress-icon",`
 width: 30px;
 padding-left: 14px;
 height: var(--n-icon-size-line);
 line-height: var(--n-icon-size-line);
 font-size: var(--n-icon-size-line);
 `,[B("as-text",`
 color: var(--n-text-color-line-outer);
 text-align: center;
 width: 40px;
 font-size: var(--n-font-size);
 padding-left: 4px;
 transition: color .3s var(--n-bezier);
 `)])]),B("circle, dashboard",{width:"120px"},[f("progress-custom-content",`
 position: absolute;
 left: 50%;
 top: 50%;
 transform: translateX(-50%) translateY(-50%);
 display: flex;
 align-items: center;
 justify-content: center;
 `),f("progress-text",`
 position: absolute;
 left: 50%;
 top: 50%;
 transform: translateX(-50%) translateY(-50%);
 display: flex;
 align-items: center;
 color: inherit;
 font-size: var(--n-font-size-circle);
 color: var(--n-text-color-circle);
 font-weight: var(--n-font-weight-circle);
 transition: color .3s var(--n-bezier);
 white-space: nowrap;
 `),f("progress-icon",`
 position: absolute;
 left: 50%;
 top: 50%;
 transform: translateX(-50%) translateY(-50%);
 display: flex;
 align-items: center;
 color: var(--n-icon-color);
 font-size: var(--n-icon-size-circle);
 `)]),B("multiple-circle",`
 width: 200px;
 color: inherit;
 `,[f("progress-text",`
 font-weight: var(--n-font-weight-circle);
 color: var(--n-text-color-circle);
 position: absolute;
 left: 50%;
 top: 50%;
 transform: translateX(-50%) translateY(-50%);
 display: flex;
 align-items: center;
 justify-content: center;
 transition: color .3s var(--n-bezier);
 `)]),f("progress-content",{position:"relative"}),f("progress-graph",{position:"relative"},[f("progress-graph-circle",[W("svg",{verticalAlign:"bottom"}),f("progress-graph-circle-fill",`
 stroke: var(--n-fill-color);
 transition:
 opacity .3s var(--n-bezier),
 stroke .3s var(--n-bezier),
 stroke-dasharray .3s var(--n-bezier);
 `,[B("empty",{opacity:0})]),f("progress-graph-circle-rail",`
 transition: stroke .3s var(--n-bezier);
 overflow: hidden;
 stroke: var(--n-rail-color);
 `)]),f("progress-graph-line",[B("indicator-inside",[f("progress-graph-line-rail",`
 height: 16px;
 line-height: 16px;
 border-radius: 10px;
 `,[f("progress-graph-line-fill",`
 height: inherit;
 border-radius: 10px;
 `),f("progress-graph-line-indicator",`
 background: #0000;
 white-space: nowrap;
 text-align: right;
 margin-left: 14px;
 margin-right: 14px;
 height: inherit;
 font-size: 12px;
 color: var(--n-text-color-line-inner);
 transition: color .3s var(--n-bezier);
 `)])]),B("indicator-inside-label",`
 height: 16px;
 display: flex;
 align-items: center;
 `,[f("progress-graph-line-rail",`
 flex: 1;
 transition: background-color .3s var(--n-bezier);
 `),f("progress-graph-line-indicator",`
 background: var(--n-fill-color);
 font-size: 12px;
 transform: translateZ(0);
 display: flex;
 vertical-align: middle;
 height: 16px;
 line-height: 16px;
 padding: 0 10px;
 border-radius: 10px;
 position: absolute;
 white-space: nowrap;
 color: var(--n-text-color-line-inner);
 transition:
 right .2s var(--n-bezier),
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 `)]),f("progress-graph-line-rail",`
 position: relative;
 overflow: hidden;
 height: var(--n-rail-height);
 border-radius: 5px;
 background-color: var(--n-rail-color);
 transition: background-color .3s var(--n-bezier);
 `,[f("progress-graph-line-fill",`
 background: var(--n-fill-color);
 position: relative;
 border-radius: 5px;
 height: inherit;
 width: 100%;
 max-width: 0%;
 transition:
 background-color .3s var(--n-bezier),
 max-width .2s var(--n-bezier);
 `,[B("processing",[W("&::after",`
 content: "";
 background-image: var(--n-line-bg-processing);
 animation: progress-processing-animation 2s var(--n-bezier) infinite;
 `)])])])])])]),W("@keyframes progress-processing-animation",`
 0% {
 position: absolute;
 left: 0;
 top: 0;
 bottom: 0;
 right: 100%;
 opacity: 1;
 }
 66% {
 position: absolute;
 left: 0;
 top: 0;
 bottom: 0;
 right: 0;
 opacity: 0;
 }
 100% {
 position: absolute;
 left: 0;
 top: 0;
 bottom: 0;
 right: 0;
 opacity: 0;
 }
 `)]);const be=["aria-valuenow","role"],xe={...J.props,processing:Boolean,type:{type:String,default:"line"},gapDegree:Number,gapOffsetDegree:Number,status:{type:String,default:"default"},railColor:[String,Array],railStyle:[String,Array],color:[String,Array,Object],viewBoxWidth:{type:Number,default:100},strokeWidth:{type:Number,default:7},percentage:[Number,Array],unit:{type:String,default:"%"},showIndicator:{type:Boolean,default:!0},indicatorPosition:{type:String,default:"outside"},indicatorPlacement:{type:String,default:"outside"},indicatorTextColor:String,circleGap:{type:Number,default:1},height:Number,borderRadius:[String,Number],fillBorderRadius:[String,Number],offsetDegree:Number};var Ce=j({name:"Progress",props:xe,setup(e){const n=S(()=>e.indicatorPlacement||e.indicatorPosition),c=S(()=>{if(e.gapDegree||e.gapDegree===0)return e.gapDegree;if(e.type==="dashboard")return 75}),{mergedClsPrefixRef:m,inlineThemeDisabled:u}=H(e),t=J("Progress","-progress",ve,K,e,m),i=S(()=>{const{status:h}=e,{common:{cubicBezierEaseInOut:v},self:{fontSize:b,fontSizeCircle:x,railColor:d,railHeight:$,iconSizeCircle:g,iconSizeLine:o,textColorCircle:_,textColorLineInner:P,textColorLineOuter:C,lineBgProcessing:z,fontWeightCircle:R,[O("iconColor",h)]:q,[O("fillColor",h)]:I}}=t.value;return{"--n-bezier":v,"--n-fill-color":I,"--n-font-size":b,"--n-font-size-circle":x,"--n-font-weight-circle":R,"--n-icon-color":q,"--n-icon-size-circle":g,"--n-icon-size-line":o,"--n-line-bg-processing":z,"--n-rail-color":d,"--n-rail-height":$,"--n-text-color-circle":_,"--n-text-color-line-inner":P,"--n-text-color-line-outer":C}}),l=u?E("progress",S(()=>e.status[0]),i,e):void 0;return{mergedClsPrefix:m,mergedIndicatorPlacement:n,gapDeg:c,cssVars:u?void 0:i,themeClass:l?.themeClass,onRender:l?.onRender}},render(){const{type:e,cssVars:n,indicatorTextColor:c,showIndicator:m,status:u,railColor:t,railStyle:i,color:l,percentage:h,viewBoxWidth:v,strokeWidth:b,mergedIndicatorPlacement:x,unit:d,borderRadius:$,fillBorderRadius:g,height:o,processing:_,circleGap:P,mergedClsPrefix:C,gapDeg:z,gapOffsetDegree:R,themeClass:q,$slots:I,onRender:Y}=this;return Y?.(),r(),s("div",{class:a([q,`${C}-progress`,`${C}-progress--${e}`,`${C}-progress--${u}`]),style:w(n),"aria-valuemax":100,"aria-valuemin":0,"aria-valuenow":h,role:e==="circle"||e==="line"||e==="dashboard"?"progressbar":"none"},[e==="circle"||e==="dashboard"?(r(),k(ne,{key:0,clsPrefix:C,status:u,showIndicator:m,indicatorTextColor:c,railColor:t,fillColor:l,railStyle:i,offsetDegree:this.offsetDegree,percentage:h,viewBoxWidth:v,strokeWidth:b,gapDegree:z===void 0?e==="dashboard"?75:0:z,gapOffsetDegree:R,unit:d},M(I),1032,["clsPrefix","status","showIndicator","indicatorTextColor","railColor","fillColor","railStyle","offsetDegree","percentage","viewBoxWidth","strokeWidth","gapDegree","gapOffsetDegree","unit"])):(r(),s(N,{key:1},[e==="line"?(r(),k(de,{key:0,clsPrefix:C,status:u,showIndicator:m,indicatorTextColor:c,railColor:t,fillColor:l,railStyle:i,percentage:h,processing:_,indicatorPlacement:x,unit:d,fillBorderRadius:g,railBorderRadius:$,height:o},M(I),1032,["clsPrefix","status","showIndicator","indicatorTextColor","railColor","fillColor","railStyle","percentage","processing","indicatorPlacement","unit","fillBorderRadius","railBorderRadius","height"])):(r(),s(N,{key:1},[e==="multiple-circle"?(r(),k(me,{key:0,clsPrefix:C,strokeWidth:b,railColor:t,fillColor:l,railStyle:i,viewBoxWidth:v,percentage:h,showIndicator:m,circleGap:P},M(I),1032,["clsPrefix","strokeWidth","railColor","fillColor","railStyle","viewBoxWidth","percentage","showIndicator","circleGap"])):y(()=>null)],64))],64))],14,be)}});/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const we=U("DatabaseIcon",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);function Se(e){const n=Q(null);let c=null;const m=S(()=>{const l=n.value;return l?l.total?Math.max(2,Math.min(100,Math.round(l.done/l.total*100))):5:0});function u(){n.value&&(c&&clearTimeout(c),c=setTimeout(async()=>{if(n.value)try{const l=await ee.job(n.value.id);n.value=l,l.running?u():e&&e()}catch{c=null}},800))}function t(l){n.value=l,u()}function i(){c&&clearTimeout(c),c=null,n.value=null}return Z(i),{job:n,jobPct:m,startJob:t,clearJob:i}}export{we as D,Ce as P,Se as u};
