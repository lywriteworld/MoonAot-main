import{a$ as Ln,b0 as xt,b1 as En,b as ke,h as On,b2 as Nn,r as W,d as wt,b3 as Hn,a as qe,b4 as je,at as a,av as z,au as m,b5 as Wn,ar as X,u as Le,l as i,q as K,b6 as Un,e as ct,aj as Xt,aA as dt,f as ne,j as w,ac as T,aG as wn,ab as P,b7 as yt,b8 as ut,b9 as jn,ba as Kn,bb as Jn,bc as Xn,m as n,bd as _e,ae as et,be as st,aM as oe,bf as Ct,c as Gn,bg as qn,bh as Gt,bi as Ze,w as Qe,aC as me,s as Ke,bj as at,bk as Yn,bl as Yt,aF as ze,bm as Qn,bn as Qt,bo as Zn,bp as eo,bq as to,n as we,F as ve,i as Cn,ay as no,br as vt,S as oo,bs as ao,bt as Zt,bu as jt,bv as At,aJ as ro,bw as lo,aL as Ft,bx as Ne,by as io,ah as Sn,aH as so,bz as uo,bA as co,Q as Ie,bB as Dt,bC as Lt,o as kn,ak as fo,af as en,bD as bo,I as vo,aa as ho,bE as po,bF as go,an as mo,g as ft,x as k,O as se,y as c,A as de,k as xo,z as tn,bG as ht,v as pe,B as pt,bH as yo,a6 as Ye,bI as wo,M as Be,aT as Co,bJ as nn,C as He,D as nt,E as lt,Z as Et,a2 as So,bK as on,aQ as ko,$ as Ro,bL as zo,bM as To}from"./index-XnYm16LD.js";import{c as $o,a as an,u as Kt,V as Po,b as Bo,B as Io,o as _o,S as We}from"./Select-jxHXSqov.js";import{i as Vo,I as Mo,a as Ao,u as St}from"./Input-BGWWdYeq.js";import{u as Fo,D as Do,P as Lo}from"./useJobPolling-1MwmDsPg.js";import{u as rn,S as Eo,I as Oo}from"./save-DGdl-tZE.js";import{_ as No}from"./PageHeader.vue_vue_type_script_setup_true_lang-DGc6VdNf.js";import{I as ln,F as sn}from"./image-plus-BD9M5qum.js";import{R as Ho}from"./refresh-cw-DiWmiqi0.js";var Wo=/\s/;function Uo(e){for(var r=e.length;r--&&Wo.test(e.charAt(r)););return r}var jo=/^\s+/;function Ko(e){return e&&e.slice(0,Uo(e)+1).replace(jo,"")}var dn=NaN,Jo=/^[-+]0x[0-9a-f]+$/i,Xo=/^0b[01]+$/i,Go=/^0o[0-7]+$/i,qo=parseInt;function un(e){if(typeof e=="number")return e;if(Ln(e))return dn;if(xt(e)){var r=typeof e.valueOf=="function"?e.valueOf():e;e=xt(r)?r+"":r}if(typeof e!="string")return e===0?e:+e;e=Ko(e);var u=Xo.test(e);return u||Go.test(e)?qo(e.slice(2),u?2:8):Jo.test(e)?dn:+e}var Ot=function(){return En.Date.now()},Yo="Expected a function",Qo=Math.max,Zo=Math.min;function ea(e,r,u){var b,f,A,F,C,S,p=0,x=!1,M=!1,I=!0;if(typeof e!="function")throw new TypeError(Yo);r=un(r)||0,xt(u)&&(x=!!u.leading,M="maxWait"in u,A=M?Qo(un(u.maxWait)||0,r):A,I="trailing"in u?!!u.trailing:I);function L(H){var J=b,O=f;return b=f=void 0,p=H,F=e.apply(O,J),F}function _(H){return p=H,C=setTimeout(E,r),x?L(H):F}function U(H){var J=H-S,O=H-p,R=r-J;return M?Zo(R,A-O):R}function j(H){var J=H-S,O=H-p;return S===void 0||J>=r||J<0||M&&O>=A}function E(){var H=Ot();if(j(H))return re(H);C=setTimeout(E,U(H))}function re(H){return C=void 0,I&&b?L(H):(b=f=void 0,F)}function ge(){C!==void 0&&clearTimeout(C),p=0,b=S=f=C=void 0}function ue(){return C===void 0?F:re(Ot())}function G(){var H=Ot(),J=j(H);if(b=arguments,f=this,S=H,J){if(C===void 0)return _(S);if(M)return clearTimeout(C),C=setTimeout(E,r),L(S)}return C===void 0&&(C=setTimeout(E,r)),F}return G.cancel=ge,G.flush=ue,G}var ta="Expected a function";function na(e,r,u){var b=!0,f=!0;if(typeof e!="function")throw new TypeError(ta);return xt(u)&&(b="leading"in u?!!u.leading:b,f="trailing"in u?!!u.trailing:f),ea(e,r,{leading:b,maxWait:r,trailing:f})}const oa=an(".v-x-scroll",{overflow:"auto",scrollbarWidth:"none"},[an("&::-webkit-scrollbar",{width:0,height:0})]),aa=ke({name:"XScroll",props:{disabled:Boolean,onScroll:Function},setup(){const e=W(null);function r(f){!(f.currentTarget.offsetWidth<f.currentTarget.scrollWidth)||f.deltaY===0||(f.currentTarget.scrollLeft+=f.deltaY+f.deltaX,f.preventDefault())}const u=Nn();return oa.mount({id:"vueuc/x-scroll",head:!0,anchorMetaName:$o,ssr:u}),Object.assign({selfRef:e,handleWheel:r},{scrollTo(...f){var A;(A=e.value)===null||A===void 0||A.scrollTo(...f)}})},render(){return On("div",{ref:"selfRef",onScroll:this.onScroll,onWheel:this.disabled?void 0:this.handleWheel,class:"v-x-scroll"},this.$slots)}});function ra(e){const{lineHeight:r,borderRadius:u,fontWeightStrong:b,baseColor:f,dividerColor:A,actionColor:F,textColor1:C,textColor2:S,closeColorHover:p,closeColorPressed:x,closeIconColor:M,closeIconColorHover:I,closeIconColorPressed:L,infoColor:_,successColor:U,warningColor:j,errorColor:E,fontSize:re}=e;return{...Hn,fontSize:re,lineHeight:r,titleFontWeight:b,borderRadius:u,border:`1px solid ${A}`,color:F,titleTextColor:C,iconColor:S,contentTextColor:S,closeBorderRadius:u,closeColorHover:p,closeColorPressed:x,closeIconColor:M,closeIconColorHover:I,closeIconColorPressed:L,borderInfo:`1px solid ${qe(f,je(_,{alpha:.25}))}`,colorInfo:qe(f,je(_,{alpha:.08})),titleTextColorInfo:C,iconColorInfo:_,contentTextColorInfo:S,closeColorHoverInfo:p,closeColorPressedInfo:x,closeIconColorInfo:M,closeIconColorHoverInfo:I,closeIconColorPressedInfo:L,borderSuccess:`1px solid ${qe(f,je(U,{alpha:.25}))}`,colorSuccess:qe(f,je(U,{alpha:.08})),titleTextColorSuccess:C,iconColorSuccess:U,contentTextColorSuccess:S,closeColorHoverSuccess:p,closeColorPressedSuccess:x,closeIconColorSuccess:M,closeIconColorHoverSuccess:I,closeIconColorPressedSuccess:L,borderWarning:`1px solid ${qe(f,je(j,{alpha:.33}))}`,colorWarning:qe(f,je(j,{alpha:.08})),titleTextColorWarning:C,iconColorWarning:j,contentTextColorWarning:S,closeColorHoverWarning:p,closeColorPressedWarning:x,closeIconColorWarning:M,closeIconColorHoverWarning:I,closeIconColorPressedWarning:L,borderError:`1px solid ${qe(f,je(E,{alpha:.25}))}`,colorError:qe(f,je(E,{alpha:.08})),titleTextColorError:C,iconColorError:E,contentTextColorError:S,closeColorHoverError:p,closeColorPressedError:x,closeIconColorError:M,closeIconColorHoverError:I,closeIconColorPressedError:L}}const la={common:wt,self:ra};var ia=a("alert",`
 line-height: var(--n-line-height);
 border-radius: var(--n-border-radius);
 position: relative;
 transition: background-color .3s var(--n-bezier);
 background-color: var(--n-color);
 text-align: start;
 word-break: break-word;
`,[z("border",`
 border-radius: inherit;
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 transition: border-color .3s var(--n-bezier);
 border: var(--n-border);
 pointer-events: none;
 `),m("closable",[a("alert-body",[z("title",`
 padding-right: 24px;
 `)])]),z("icon",{color:"var(--n-icon-color)"}),a("alert-body",{padding:"var(--n-padding)"},[z("title",{color:"var(--n-title-text-color)"}),z("content",{color:"var(--n-content-text-color)"})]),Wn({originalTransition:"transform .3s var(--n-bezier)",enterToProps:{transform:"scale(1)"},leaveToProps:{transform:"scale(0.9)"}}),z("icon",`
 position: absolute;
 left: 0;
 top: 0;
 align-items: center;
 justify-content: center;
 display: flex;
 width: var(--n-icon-size);
 height: var(--n-icon-size);
 font-size: var(--n-icon-size);
 margin: var(--n-icon-margin);
 `),z("close",`
 transition:
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 position: absolute;
 right: 0;
 top: 0;
 margin: var(--n-close-margin);
 `),m("show-icon",[a("alert-body",{paddingLeft:"calc(var(--n-icon-margin-left) + var(--n-icon-size) + var(--n-icon-margin-right))"})]),m("right-adjust",[a("alert-body",{paddingRight:"calc(var(--n-close-size) + var(--n-padding) + 2px)"})]),a("alert-body",`
 border-radius: var(--n-border-radius);
 transition: border-color .3s var(--n-bezier);
 `,[z("title",`
 transition: color .3s var(--n-bezier);
 font-size: 16px;
 line-height: 19px;
 font-weight: var(--n-title-font-weight);
 `,[X("& +",[z("content",{marginTop:"9px"})])]),z("content",{transition:"color .3s var(--n-bezier)",fontSize:"var(--n-font-size)"})]),z("icon",{transition:"color .3s var(--n-bezier)"})]);const sa={...Le.props,title:String,showIcon:{type:Boolean,default:!0},type:{type:String,default:"default"},bordered:{type:Boolean,default:!0},closable:Boolean,onClose:Function,onAfterLeave:Function,onAfterHide:Function};var da=ke({name:"Alert",inheritAttrs:!1,props:sa,slots:Object,setup(e){const{mergedClsPrefixRef:r,mergedBorderedRef:u,inlineThemeDisabled:b,mergedRtlRef:f}=ct(e),A=Le("Alert","-alert",ia,la,e,r),F=Xt("Alert",f,r),C=ne(()=>{const{common:{cubicBezierEaseInOut:L},self:_}=A.value,{fontSize:U,borderRadius:j,titleFontWeight:E,lineHeight:re,iconSize:ge,iconMargin:ue,iconMarginRtl:G,closeIconSize:H,closeBorderRadius:J,closeSize:O,closeMargin:R,closeMarginRtl:Q,padding:ie}=_,{type:V}=e,{left:Z,right:ce}=st(ue);return{"--n-bezier":L,"--n-color":_[oe("color",V)],"--n-close-icon-size":H,"--n-close-border-radius":J,"--n-close-color-hover":_[oe("closeColorHover",V)],"--n-close-color-pressed":_[oe("closeColorPressed",V)],"--n-close-icon-color":_[oe("closeIconColor",V)],"--n-close-icon-color-hover":_[oe("closeIconColorHover",V)],"--n-close-icon-color-pressed":_[oe("closeIconColorPressed",V)],"--n-icon-color":_[oe("iconColor",V)],"--n-border":_[oe("border",V)],"--n-title-text-color":_[oe("titleTextColor",V)],"--n-content-text-color":_[oe("contentTextColor",V)],"--n-line-height":re,"--n-border-radius":j,"--n-font-size":U,"--n-title-font-weight":E,"--n-icon-size":ge,"--n-icon-margin":ue,"--n-icon-margin-rtl":G,"--n-close-size":O,"--n-close-margin":R,"--n-close-margin-rtl":Q,"--n-padding":ie,"--n-icon-margin-left":Z,"--n-icon-margin-right":ce}}),S=b?dt("alert",ne(()=>e.type[0]),C,e):void 0,p=W(!0),x=()=>{const{onAfterLeave:L,onAfterHide:_}=e;L&&L(),_&&_()};return{rtlEnabled:F,mergedClsPrefix:r,mergedBordered:u,visible:p,handleCloseClick:()=>{Promise.resolve(e.onClose?.()).then(L=>{L!==!1&&(p.value=!1)})},handleAfterLeave:()=>{x()},mergedTheme:A,cssVars:b?void 0:C,themeClass:S?.themeClass,onRender:S?.onRender}},render(){return this.onRender?.(),i(),K(Un,{onAfterLeave:this.handleAfterLeave},{default:()=>{const{mergedClsPrefix:e,$slots:r}=this,u={class:[`${e}-alert`,this.themeClass,this.closable&&`${e}-alert--closable`,this.showIcon&&`${e}-alert--show-icon`,!this.title&&this.closable&&`${e}-alert--right-adjust`,this.rtlEnabled&&`${e}-alert--rtl`],style:this.cssVars,role:"alert"};return this.visible?(i(),w("div",et({key:1},et(this.$attrs,u)),[T(()=>this.closable&&(i(),K(wn,{clsPrefix:e,class:P(`${e}-alert__close`),onClick:this.handleCloseClick},null,8,["clsPrefix","class","onClick"]))),T(()=>this.bordered&&(i(),w("div",{class:P(`${e}-alert__border`)},null,2))),T(()=>this.showIcon&&(i(),w("div",{class:P(`${e}-alert__icon`),"aria-hidden":"true"},[T(()=>yt(r.icon,()=>[(i(),K(ut,{clsPrefix:e},{default:()=>{switch(this.type){case"success":return i(),K(Xn,{key:3});case"info":return i(),K(Jn,{key:4});case"warning":return i(),K(Kn,{key:5});case"error":return i(),K(jn,{key:6});default:return null}}},1032,["clsPrefix"]))]))],2))),n("div",{class:P([`${e}-alert-body`,this.mergedBordered&&`${e}-alert-body--bordered`])},[T(()=>_e(r.header,b=>{const f=b||this.title;return f?(i(),w("div",{key:2,class:P(`${e}-alert-body__title`)},[T(()=>f)],2)):null})),T(()=>r.default&&(i(),w("div",{class:P(`${e}-alert-body__content`)},[T(()=>r.default())],2)))],2)],16)):null}},1032,["onAfterLeave"])}}),ua=ke({name:"ChevronLeft",render(){return(()=>{const e=Ct("dfe229c2639b2082");return e[0]||(e[0]=n("svg",{viewBox:"0 0 16 16",fill:"none",xmlns:"http://www.w3.org/2000/svg"},[n("path",{d:"M10.3536 3.14645C10.5488 3.34171 10.5488 3.65829 10.3536 3.85355L6.20711 8L10.3536 12.1464C10.5488 12.3417 10.5488 12.6583 10.3536 12.8536C10.1583 13.0488 9.84171 13.0488 9.64645 12.8536L5.14645 8.35355C4.95118 8.15829 4.95118 7.84171 5.14645 7.64645L9.64645 3.14645C9.84171 2.95118 10.1583 2.95118 10.3536 3.14645Z",fill:"currentColor"})],-1))})()}}),ca=ke({name:"ChevronRight",render(){return(()=>{const e=Ct("6ab04425f4fcb756");return e[0]||(e[0]=n("svg",{viewBox:"0 0 16 16",fill:"none",xmlns:"http://www.w3.org/2000/svg"},[n("path",{d:"M5.64645 3.14645C5.45118 3.34171 5.45118 3.65829 5.64645 3.85355L9.79289 8L5.64645 12.1464C5.45118 12.3417 5.45118 12.6583 5.64645 12.8536C5.84171 13.0488 6.15829 13.0488 6.35355 12.8536L10.8536 8.35355C11.0488 8.15829 11.0488 7.84171 10.8536 7.64645L6.35355 3.14645C6.15829 2.95118 5.84171 2.95118 5.64645 3.14645Z",fill:"currentColor"})],-1))})()}}),Rn=ke({name:"Add",render(){return(()=>{const e=Ct("b30130fbba5c5b23");return e[0]||(e[0]=n("svg",{width:"512",height:"512",viewBox:"0 0 512 512",fill:"none",xmlns:"http://www.w3.org/2000/svg"},[n("path",{d:"M256 112V400M400 256H112",stroke:"currentColor","stroke-width":"32","stroke-linecap":"round","stroke-linejoin":"round"})],-1))})()}}),fa=ke({name:"Remove",render(){return(()=>{const e=Ct("a77472467b8adb0a");return e[0]||(e[0]=n("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 512 512"},[n("line",{x1:"400",y1:"256",x2:"112",y2:"256",style:`
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 32px;
      `})],-1))})()}});function ba(e){const{textColorDisabled:r}=e;return{iconColorDisabled:r}}const va=Gn({name:"InputNumber",common:wt,peers:{Button:qn,Input:Vo},self:ba});var ha=X([a("input-number-suffix",`
 display: inline-block;
 margin-right: 10px;
 `),a("input-number-prefix",`
 display: inline-block;
 margin-left: 10px;
 `)]);function pa(e){return e==null||typeof e=="string"&&e.trim()===""?null:Number(e)}function ga(e){return e.includes(".")&&(/^(-)?\d+.*(\.|0)$/.test(e)||/^-?\d*$/.test(e))||e==="-"||e==="-0"}function Nt(e){return e==null?!0:!Number.isNaN(e)}function cn(e,r){return typeof e!="number"?"":r===void 0?String(e):e.toFixed(r)}function Ht(e){if(e===null)return null;if(typeof e=="number")return e;{const r=Number(e);return Number.isNaN(r)?null:r}}const fn=800,bn=100,ma={...Le.props,autofocus:Boolean,loading:{type:Boolean,default:void 0},placeholder:String,defaultValue:{type:Number,default:null},value:Number,step:{type:[Number,String],default:1},min:[Number,String],max:[Number,String],size:String,disabled:{type:Boolean,default:void 0},validator:Function,bordered:{type:Boolean,default:void 0},showButton:{type:Boolean,default:!0},buttonPlacement:{type:String,default:"right"},inputProps:Object,readonly:Boolean,clearable:Boolean,keyboard:{type:Object,default:{}},updateValueOnInput:{type:Boolean,default:!0},round:{type:Boolean,default:void 0},parse:Function,format:Function,precision:Number,status:String,"onUpdate:value":[Function,Array],onUpdateValue:[Function,Array],onFocus:[Function,Array],onBlur:[Function,Array],onClear:[Function,Array],onChange:[Function,Array]};var gt=ke({name:"InputNumber",props:ma,slots:Object,setup(e){const{mergedBorderedRef:r,mergedClsPrefixRef:u,mergedRtlRef:b,mergedComponentPropsRef:f}=ct(e),A=Le("InputNumber","-input-number",ha,va,e,u),{localeRef:F}=Ao("InputNumber"),C=Gt(e,{mergedSize:g=>{const{size:N}=e;if(N)return N;const{mergedSize:Y}=g||{};if(Y?.value)return Y.value;const be=f?.value?.InputNumber?.size;return be||"medium"}}),{mergedSizeRef:S,mergedDisabledRef:p,mergedStatusRef:x}=C,M=W(null),I=W(null),L=W(null),_=W(e.defaultValue),U=ze(e,"value"),j=St(U,_),E=W(""),re=g=>{const N=String(g).split(".")[1];return N?N.length:0},ge=g=>{const N=[e.min,e.max,e.step,g].map(Y=>Y===void 0?0:re(Y));return Math.max(...N)},ue=Ze(()=>{const{placeholder:g}=e;return g!==void 0?g:F.value.placeholder}),G=Ze(()=>{const g=Ht(e.step);return g!==null?g===0?1:Math.abs(g):1}),H=Ze(()=>{const g=Ht(e.min);return g!==null?g:null}),J=Ze(()=>{const g=Ht(e.max);return g!==null?g:null}),O=()=>{const{value:g}=j;if(Nt(g)){const{format:N,precision:Y}=e;N?E.value=N(g):g===null||Y===void 0||re(g)>Y?E.value=cn(g,void 0):E.value=cn(g,Y)}else E.value=String(g)};O();const R=g=>{const{value:N}=j;if(g===N){O();return}const{"onUpdate:value":Y,onUpdateValue:be,onChange:he}=e,{nTriggerFormInput:l,nTriggerFormChange:v}=C;he&&me(he,g),be&&me(be,g),Y&&me(Y,g),_.value=g,l(),v()},Q=({offset:g,doUpdateIfValid:N,fixPrecision:Y,isInputing:be})=>{const{value:he}=E;if(be&&ga(he))return!1;const l=(e.parse||pa)(he);if(l===null)return N&&R(null),null;if(Nt(l)){const v=re(l),{precision:y}=e;if(y!==void 0&&y<v&&!Y)return!1;let D=Number.parseFloat((l+g).toFixed(y??ge(l)));if(Nt(D)){const{value:ee}=J,{value:o}=H;if(ee!==null&&D>ee){if(!N||be)return!1;D=ee}if(o!==null&&D<o){if(!N||be)return!1;D=o}return e.validator&&!e.validator(D)?!1:(N&&R(D),D)}}return!1},ie=Ze(()=>Q({offset:0,doUpdateIfValid:!1,isInputing:!1,fixPrecision:!1})===!1),V=Ze(()=>{const{value:g}=j;if(e.validator&&g===null)return!1;const{value:N}=G;return Q({offset:-N,doUpdateIfValid:!1,isInputing:!1,fixPrecision:!1})!==!1}),Z=Ze(()=>{const{value:g}=j;if(e.validator&&g===null)return!1;const{value:N}=G;return Q({offset:+N,doUpdateIfValid:!1,isInputing:!1,fixPrecision:!1})!==!1});function ce(g){const{onFocus:N}=e,{nTriggerFormFocus:Y}=C;N&&me(N,g),Y()}function Te(g){if(g.target===M.value?.wrapperElRef)return;const N=Q({offset:0,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0});if(N!==!1){const he=M.value?.inputElRef;he&&(he.value=String(N||"")),j.value===N&&O()}else O();const{onBlur:Y}=e,{nTriggerFormBlur:be}=C;Y&&me(Y,g),be(),Ke(()=>{O()})}function B(g){const{onClear:N}=e;N&&me(N,g)}function t(){const{value:g}=Z;if(!g){ye();return}const{value:N}=j;if(N===null)e.validator||R(Ae());else{const{value:Y}=G;Q({offset:Y,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0})}}function d(){const{value:g}=V;if(!g){$e();return}const{value:N}=j;if(N===null)e.validator||R(Ae());else{const{value:Y}=G;Q({offset:-Y,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0})}}const ae=ce,Ee=Te;function Ae(){if(e.validator)return null;const{value:g}=H,{value:N}=J;return g!==null?Math.max(0,g):N!==null?Math.min(0,N):0}function xe(g){B(g),R(null)}function Ce(g){L.value?.$el.contains(g.target)&&g.preventDefault(),I.value?.$el.contains(g.target)&&g.preventDefault(),M.value?.activate()}let Ve=null,Me=null,Re=null;function $e(){Re&&(window.clearTimeout(Re),Re=null),Ve&&(window.clearInterval(Ve),Ve=null)}let Se=null;function ye(){Se&&(window.clearTimeout(Se),Se=null),Me&&(window.clearInterval(Me),Me=null)}function Fe(){$e(),Re=window.setTimeout(()=>{Ve=window.setInterval(()=>{d()},bn)},fn),at("mouseup",document,$e,{once:!0})}function Je(){ye(),Se=window.setTimeout(()=>{Me=window.setInterval(()=>{t()},bn)},fn),at("mouseup",document,ye,{once:!0})}const Oe=()=>{Me||t()},Xe=()=>{Ve||d()};function Ge(g){if(g.key==="Enter"){if(g.target===M.value?.wrapperElRef)return;Q({offset:0,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0})!==!1&&M.value?.deactivate()}else if(g.key==="ArrowUp"){if(!Z.value||e.keyboard.ArrowUp===!1)return;g.preventDefault(),Q({offset:0,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0})!==!1&&t()}else if(g.key==="ArrowDown"){if(!V.value||e.keyboard.ArrowDown===!1)return;g.preventDefault(),Q({offset:0,doUpdateIfValid:!0,isInputing:!1,fixPrecision:!0})!==!1&&d()}}function tt(g){E.value=g,e.updateValueOnInput&&!e.format&&!e.parse&&e.precision===void 0&&Q({offset:0,doUpdateIfValid:!0,isInputing:!0,fixPrecision:!1})}Qe(j,()=>{O()});const De={focus:()=>M.value?.focus(),blur:()=>M.value?.blur(),select:()=>M.value?.select()},rt=Xt("InputNumber",b,u);return{...De,rtlEnabled:rt,inputInstRef:M,minusButtonInstRef:I,addButtonInstRef:L,mergedClsPrefix:u,mergedBordered:r,uncontrolledValue:_,mergedValue:j,mergedPlaceholder:ue,displayedValueInvalid:ie,mergedSize:S,mergedDisabled:p,displayedValue:E,addable:Z,minusable:V,mergedStatus:x,handleFocus:ae,handleBlur:Ee,handleClear:xe,handleMouseDown:Ce,handleAddClick:Oe,handleMinusClick:Xe,handleAddMousedown:Je,handleMinusMousedown:Fe,handleKeyDown:Ge,handleUpdateDisplayedValue:tt,mergedTheme:A,inputThemeOverrides:{paddingSmall:"0 8px 0 10px",paddingMedium:"0 8px 0 12px",paddingLarge:"0 8px 0 14px"},buttonThemeOverrides:ne(()=>{const{self:{iconColorDisabled:g}}=A.value,[N,Y,be,he]=Yn(g);return{textColorTextDisabled:`rgb(${N}, ${Y}, ${be})`,opacityDisabled:`${he}`}})}},render(){const{mergedClsPrefix:e,$slots:r}=this,u=()=>(i(),K(Yt,{text:!0,disabled:!this.minusable||this.mergedDisabled||this.readonly,focusable:!1,theme:this.mergedTheme.peers.Button,themeOverrides:this.mergedTheme.peerOverrides.Button,builtinThemeOverrides:this.buttonThemeOverrides,onClick:this.handleMinusClick,onMousedown:this.handleMinusMousedown,ref:"minusButtonInstRef"},{icon:()=>yt(r["minus-icon"],()=>[(i(),K(ut,{clsPrefix:e},{default:()=>(i(),K(fa))},1032,["clsPrefix"]))])},1032,["disabled","theme","themeOverrides","builtinThemeOverrides","onClick","onMousedown"])),b=()=>(i(),K(Yt,{text:!0,disabled:!this.addable||this.mergedDisabled||this.readonly,focusable:!1,theme:this.mergedTheme.peers.Button,themeOverrides:this.mergedTheme.peerOverrides.Button,builtinThemeOverrides:this.buttonThemeOverrides,onClick:this.handleAddClick,onMousedown:this.handleAddMousedown,ref:"addButtonInstRef"},{icon:()=>yt(r["add-icon"],()=>[(i(),K(ut,{clsPrefix:e},{default:()=>(i(),K(Rn))},1032,["clsPrefix"]))])},1032,["disabled","theme","themeOverrides","builtinThemeOverrides","onClick","onMousedown"]));return i(),w("div",{class:P([`${e}-input-number`,this.rtlEnabled&&`${e}-input-number--rtl`])},[(i(),K(Mo,{ref:"inputInstRef",autofocus:this.autofocus,status:this.mergedStatus,bordered:this.mergedBordered,loading:this.loading,value:this.displayedValue,onUpdateValue:this.handleUpdateDisplayedValue,theme:this.mergedTheme.peers.Input,themeOverrides:this.mergedTheme.peerOverrides.Input,builtinThemeOverrides:this.inputThemeOverrides,size:this.mergedSize,placeholder:this.mergedPlaceholder,disabled:this.mergedDisabled,readonly:this.readonly,round:this.round,textDecoration:this.displayedValueInvalid?"line-through":void 0,onFocus:this.handleFocus,onBlur:this.handleBlur,onKeydown:this.handleKeyDown,onMousedown:this.handleMouseDown,onClear:this.handleClear,clearable:this.clearable,inputProps:this.inputProps,internalLoadingBeforeSuffix:!0},{prefix:()=>this.showButton&&this.buttonPlacement==="both"?[u(),_e(r.prefix,f=>f?(i(),w("span",{key:1,class:P(`${e}-input-number-prefix`)},[T(()=>f)],2)):null)]:r.prefix?.(),suffix:()=>this.showButton?[_e(r.suffix,f=>f?(i(),w("span",{key:2,class:P(`${e}-input-number-suffix`)},[T(()=>f)],2)):null),this.buttonPlacement==="right"?u():null,b()]:r.suffix?.()},1032,["autofocus","status","bordered","loading","value","onUpdateValue","theme","themeOverrides","builtinThemeOverrides","size","placeholder","disabled","readonly","round","textDecoration","onFocus","onBlur","onKeydown","onMousedown","onClear","clearable","inputProps"]))],2)}});function xa(e){const r="rgba(0, 0, 0, .85)",u="0 2px 8px 0 rgba(0, 0, 0, 0.12)",{railColor:b,primaryColor:f,baseColor:A,cardColor:F,modalColor:C,popoverColor:S,borderRadius:p,fontSize:x,opacityDisabled:M}=e;return{...Qn,fontSize:x,markFontSize:x,railColor:b,railColorHover:b,fillColor:f,fillColorHover:f,opacityDisabled:M,handleColor:"#FFF",dotColor:F,dotColorModal:C,dotColorPopover:S,handleBoxShadow:"0 1px 4px 0 rgba(0, 0, 0, 0.3), inset 0 0 1px 0 rgba(0, 0, 0, 0.05)",handleBoxShadowHover:"0 1px 4px 0 rgba(0, 0, 0, 0.3), inset 0 0 1px 0 rgba(0, 0, 0, 0.05)",handleBoxShadowActive:"0 1px 4px 0 rgba(0, 0, 0, 0.3), inset 0 0 1px 0 rgba(0, 0, 0, 0.05)",handleBoxShadowFocus:"0 1px 4px 0 rgba(0, 0, 0, 0.3), inset 0 0 1px 0 rgba(0, 0, 0, 0.05)",indicatorColor:r,indicatorBoxShadow:u,indicatorTextColor:A,indicatorBorderRadius:p,dotBorder:`2px solid ${b}`,dotBorderActive:`2px solid ${f}`,dotBoxShadow:""}}const ya={common:wt,self:xa};var wa=X([a("slider",`
 display: block;
 padding: calc((var(--n-handle-size) - var(--n-rail-height)) / 2) 0;
 position: relative;
 z-index: 0;
 width: 100%;
 cursor: pointer;
 user-select: none;
 -webkit-user-select: none;
 `,[m("reverse",[a("slider-handles",[a("slider-handle-wrapper",`
 transform: translate(50%, -50%);
 `)]),a("slider-dots",[a("slider-dot",`
 transform: translateX(50%, -50%);
 `)]),m("vertical",[a("slider-handles",[a("slider-handle-wrapper",`
 transform: translate(-50%, -50%);
 `)]),a("slider-marks",[a("slider-mark",`
 transform: translateY(calc(-50% + var(--n-dot-height) / 2));
 `)]),a("slider-dots",[a("slider-dot",`
 transform: translateX(-50%) translateY(0);
 `)])])]),m("vertical",`
 box-sizing: content-box;
 padding: 0 calc((var(--n-handle-size) - var(--n-rail-height)) / 2);
 width: var(--n-rail-width-vertical);
 height: 100%;
 `,[a("slider-handles",`
 top: calc(var(--n-handle-size) / 2);
 right: 0;
 bottom: calc(var(--n-handle-size) / 2);
 left: 0;
 `,[a("slider-handle-wrapper",`
 top: unset;
 left: 50%;
 transform: translate(-50%, 50%);
 `)]),a("slider-rail",`
 height: 100%;
 `,[z("fill",`
 top: unset;
 right: 0;
 bottom: unset;
 left: 0;
 `)]),m("with-mark",`
 width: var(--n-rail-width-vertical);
 margin: 0 32px 0 8px;
 `),a("slider-marks",`
 top: calc(var(--n-handle-size) / 2);
 right: unset;
 bottom: calc(var(--n-handle-size) / 2);
 left: 22px;
 font-size: var(--n-mark-font-size);
 `,[a("slider-mark",`
 transform: translateY(50%);
 white-space: nowrap;
 `)]),a("slider-dots",`
 top: calc(var(--n-handle-size) / 2);
 right: unset;
 bottom: calc(var(--n-handle-size) / 2);
 left: 50%;
 `,[a("slider-dot",`
 transform: translateX(-50%) translateY(50%);
 `)])]),m("disabled",`
 cursor: not-allowed;
 opacity: var(--n-opacity-disabled);
 `,[a("slider-handle",`
 cursor: not-allowed;
 `)]),m("with-mark",`
 width: 100%;
 margin: 8px 0 32px 0;
 `),X("&:hover",[a("slider-rail",{backgroundColor:"var(--n-rail-color-hover)"},[z("fill",{backgroundColor:"var(--n-fill-color-hover)"})]),a("slider-handle",{boxShadow:"var(--n-handle-box-shadow-hover)"})]),m("active",[a("slider-rail",{backgroundColor:"var(--n-rail-color-hover)"},[z("fill",{backgroundColor:"var(--n-fill-color-hover)"})]),a("slider-handle",{boxShadow:"var(--n-handle-box-shadow-hover)"})]),a("slider-marks",`
 position: absolute;
 top: 18px;
 left: calc(var(--n-handle-size) / 2);
 right: calc(var(--n-handle-size) / 2);
 `,[a("slider-mark",`
 position: absolute;
 transform: translateX(-50%);
 white-space: nowrap;
 `)]),a("slider-rail",`
 width: 100%;
 position: relative;
 height: var(--n-rail-height);
 background-color: var(--n-rail-color);
 transition: background-color .3s var(--n-bezier);
 border-radius: calc(var(--n-rail-height) / 2);
 `,[z("fill",`
 position: absolute;
 top: 0;
 bottom: 0;
 border-radius: calc(var(--n-rail-height) / 2);
 transition: background-color .3s var(--n-bezier);
 background-color: var(--n-fill-color);
 `)]),a("slider-handles",`
 position: absolute;
 top: 0;
 right: calc(var(--n-handle-size) / 2);
 bottom: 0;
 left: calc(var(--n-handle-size) / 2);
 `,[a("slider-handle-wrapper",`
 outline: none;
 position: absolute;
 top: 50%;
 transform: translate(-50%, -50%);
 cursor: pointer;
 display: flex;
 `,[a("slider-handle",`
 height: var(--n-handle-size);
 width: var(--n-handle-size);
 border-radius: 50%;
 overflow: hidden;
 transition: box-shadow .2s var(--n-bezier), background-color .3s var(--n-bezier);
 background-color: var(--n-handle-color);
 box-shadow: var(--n-handle-box-shadow);
 `,[X("&:hover",`
 box-shadow: var(--n-handle-box-shadow-hover);
 `)]),X("&:focus",[a("slider-handle",`
 box-shadow: var(--n-handle-box-shadow-focus);
 `,[X("&:hover",`
 box-shadow: var(--n-handle-box-shadow-active);
 `)])])])]),a("slider-dots",`
 position: absolute;
 top: 50%;
 left: calc(var(--n-handle-size) / 2);
 right: calc(var(--n-handle-size) / 2);
 `,[m("transition-disabled",[a("slider-dot","transition: none;")]),a("slider-dot",`
 transition:
 border-color .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 position: absolute;
 transform: translate(-50%, -50%);
 height: var(--n-dot-height);
 width: var(--n-dot-width);
 border-radius: var(--n-dot-border-radius);
 overflow: hidden;
 box-sizing: border-box;
 border: var(--n-dot-border);
 background-color: var(--n-dot-color);
 `,[m("active","border: var(--n-dot-border-active);")])])]),a("slider-handle-indicator",`
 font-size: var(--n-font-size);
 padding: 6px 10px;
 border-radius: var(--n-indicator-border-radius);
 color: var(--n-indicator-text-color);
 background-color: var(--n-indicator-color);
 box-shadow: var(--n-indicator-box-shadow);
 `,[Qt()]),a("slider-handle-indicator",`
 font-size: var(--n-font-size);
 padding: 6px 10px;
 border-radius: var(--n-indicator-border-radius);
 color: var(--n-indicator-text-color);
 background-color: var(--n-indicator-color);
 box-shadow: var(--n-indicator-box-shadow);
 `,[m("top",`
 margin-bottom: 12px;
 `),m("right",`
 margin-left: 12px;
 `),m("bottom",`
 margin-top: 12px;
 `),m("left",`
 margin-right: 12px;
 `),Qt()]),Zn(a("slider",[a("slider-dot","background-color: var(--n-dot-color-modal);")])),eo(a("slider",[a("slider-dot","background-color: var(--n-dot-color-popover);")]))]);function vn(e){return window.TouchEvent&&e instanceof window.TouchEvent}function hn(){const e=new Map,r=u=>b=>{e.set(u,b)};return to(()=>{e.clear()}),[e,r]}const Ca=["tabindex","aria-valuenow","aria-valuemin","aria-valuemax","aria-orientation","aria-disabled","onFocus","onBlur","onMouseenter","onMouseleave"],Sa=["onKeydown","onMousedown","onTouchstart"],ka=0,Ra={...Le.props,to:Kt.propTo,defaultValue:{type:[Number,Array],default:0},marks:Object,disabled:{type:Boolean,default:void 0},formatTooltip:Function,keyboard:{type:Boolean,default:!0},min:{type:Number,default:0},max:{type:Number,default:100},step:{type:[Number,String],default:1},range:Boolean,value:[Number,Array],placement:String,showTooltip:{type:Boolean,default:void 0},tooltip:{type:Boolean,default:!0},vertical:Boolean,reverse:Boolean,"onUpdate:value":[Function,Array],onUpdateValue:[Function,Array],onDragstart:[Function],onDragend:[Function]};var ot=ke({name:"Slider",props:Ra,slots:Object,setup(e){const{mergedClsPrefixRef:r,namespaceRef:u,inlineThemeDisabled:b}=ct(e),f=Le("Slider","-slider",wa,ya,e,r),A=W(null),[F,C]=hn(),[S,p]=hn(),x=W(new Set),M=Gt(e),{mergedDisabledRef:I}=M,L=ne(()=>{const{step:l}=e;if(Number(l)<=0||l==="mark")return 0;const v=l.toString();let y=0;return v.includes(".")&&(y=v.length-v.indexOf(".")-1),y}),_=W(e.defaultValue),U=ze(e,"value"),j=St(U,_),E=ne(()=>{const{value:l}=j;return(e.range?l:[l]).map(xe)}),re=ne(()=>E.value.length>2),ge=ne(()=>e.placement===void 0?e.vertical?"right":"top":e.placement),ue=ne(()=>{const{marks:l}=e;return l?Object.keys(l).map(Number.parseFloat):null}),G=W(-1),H=W(-1),J=W(-1),O=W(!1),R=W(!1),Q=ne(()=>{const{vertical:l,reverse:v}=e;return l?v?"top":"bottom":v?"right":"left"}),ie=ne(()=>{if(re.value)return;const l=E.value,v=Ce(e.range?Math.min(...l):e.min),y=Ce(e.range?Math.max(...l):l[0]),{value:D}=Q;return e.vertical?{[D]:`${v}%`,height:`${y-v}%`}:{[D]:`${v}%`,width:`${y-v}%`}}),V=ne(()=>{const l=[],{marks:v}=e;if(v){const y=E.value.slice();y.sort((h,$)=>h-$);const{value:D}=Q,{value:ee}=re,{range:o}=e,s=ee?()=>!1:h=>o?h>=y[0]&&h<=y[y.length-1]:h<=y[0];for(const h of Object.keys(v)){const $=Number(h);l.push({active:s($),key:$,label:v[h],style:{[D]:`${Ce($)}%`}})}}return l});function Z(l,v){const y=Ce(l),{value:D}=Q;return{[D]:`${y}%`,zIndex:v===G.value?1:0}}function ce(l){return e.showTooltip||J.value===l||G.value===l&&O.value}function Te(l){return O.value?!(G.value===l&&H.value===l):!0}function B(l){~l&&(G.value=l,F.get(l)?.focus())}function t(){S.forEach((l,v)=>{ce(v)&&l.syncPosition()})}function d(l){const{"onUpdate:value":v,onUpdateValue:y}=e,{nTriggerFormInput:D,nTriggerFormChange:ee}=M;y&&me(y,l),v&&me(v,l),_.value=l,D(),ee()}function ae(l){const{range:v}=e;if(v){if(Array.isArray(l)){const{value:y}=E;l.join()!==y.join()&&d(l)}}else Array.isArray(l)||E.value[0]!==l&&d(l)}function Ee(l,v){if(e.range){const y=E.value.slice();y.splice(v,1,l),ae(y)}else ae(l)}function Ae(l,v,y){const D=y!==void 0;y||(y=l-v>0?1:-1);const ee=ue.value||[],{step:o}=e;if(o==="mark"){const $=Re(l,ee.concat(v),D?y:void 0);return $?$.value:v}if(o<=0)return v;const{value:s}=L;let h;if(D){const $=Number((v/o).toFixed(s)),q=Math.floor($),le=$>q?q:q-1,te=$<q?q:q+1;h=Re(v,[Number((le*o).toFixed(s)),Number((te*o).toFixed(s)),...ee],y)}else{const $=Me(l);h=Re(l,[...ee,$])}return h?xe(h.value):v}function xe(l){return Math.min(e.max,Math.max(e.min,l))}function Ce(l){const{max:v,min:y}=e;return(l-y)/(v-y)*100}function Ve(l){const{max:v,min:y}=e;return y+(v-y)*l}function Me(l){const{step:v,min:y}=e;if(Number(v)<=0||v==="mark")return l;const D=Math.round((l-y)/v)*v+y;return Number(D.toFixed(L.value))}function Re(l,v=ue.value,y){if(!v?.length)return null;let D=null,ee=-1;for(;++ee<v.length;){const o=v[ee]-l,s=Math.abs(o);(y===void 0||o*y>0)&&(D===null||s<D.distance)&&(D={index:ee,distance:s,value:v[ee]})}return D}function $e(l){const v=A.value;if(!v)return;const y=vn(l)?l.touches[0]:l,D=v.getBoundingClientRect();let ee;return e.vertical?ee=(D.bottom-y.clientY)/D.height:ee=(y.clientX-D.left)/D.width,e.reverse&&(ee=1-ee),Ve(ee)}function Se(l){if(I.value||!e.keyboard)return;const{vertical:v,reverse:y}=e;switch(l.key){case"ArrowUp":l.preventDefault(),ye(v&&y?-1:1);break;case"ArrowRight":l.preventDefault(),ye(!v&&y?-1:1);break;case"ArrowDown":l.preventDefault(),ye(v&&y?1:-1);break;case"ArrowLeft":l.preventDefault(),ye(!v&&y?1:-1)}}function ye(l){const v=G.value;if(v===-1)return;const{step:y}=e,D=E.value[v];Ee(Ae(Number(y)<=0||y==="mark"?D:D+y*l,D,l>0?1:-1),v)}function Fe(l){if(I.value||!vn(l)&&l.button!==ka)return;const v=$e(l);if(v===void 0)return;const y=E.value.slice(),D=e.range?Re(v,y)?.index??-1:0;D!==-1&&(l.preventDefault(),B(D),Je(),Ee(Ae(v,E.value[D]),D))}function Je(){O.value||(O.value=!0,e.onDragstart&&me(e.onDragstart),at("touchend",document,Ge),at("mouseup",document,Ge),at("touchmove",document,Xe),at("mousemove",document,Xe))}function Oe(){O.value&&(O.value=!1,e.onDragend&&me(e.onDragend),vt("touchend",document,Ge),vt("mouseup",document,Ge),vt("touchmove",document,Xe),vt("mousemove",document,Xe))}function Xe(l){const{value:v}=G;if(!O.value||v===-1){Oe();return}const y=$e(l);y!==void 0&&Ee(Ae(y,E.value[v]),v)}function Ge(){Oe()}function tt(l){G.value=l,I.value||(J.value=l)}function De(l){G.value===l&&(G.value=-1,Oe()),J.value===l&&(J.value=-1)}function rt(l){J.value=l}function g(l){J.value===l&&(J.value=-1)}Qe(G,(l,v)=>void Ke(()=>H.value=v)),Qe(j,()=>{if(e.marks){if(R.value)return;R.value=!0,Ke(()=>{R.value=!1})}Ke(t)}),Cn(()=>{Oe()});const N=ne(()=>{const{self:{markFontSize:l,railColor:v,railColorHover:y,fillColor:D,fillColorHover:ee,handleColor:o,opacityDisabled:s,dotColor:h,dotColorModal:$,handleBoxShadow:q,handleBoxShadowHover:le,handleBoxShadowActive:te,handleBoxShadowFocus:fe,dotBorder:Pe,dotBoxShadow:kt,railHeight:Rt,railWidthVertical:zt,handleSize:Tt,dotHeight:$t,dotWidth:Pt,dotBorderRadius:Bt,fontSize:It,dotBorderActive:_t,dotColorPopover:Vt},common:{cubicBezierEaseInOut:Mt}}=f.value;return{"--n-bezier":Mt,"--n-dot-border":Pe,"--n-dot-border-active":_t,"--n-dot-border-radius":Bt,"--n-dot-box-shadow":kt,"--n-dot-color":h,"--n-dot-color-modal":$,"--n-dot-color-popover":Vt,"--n-dot-height":$t,"--n-dot-width":Pt,"--n-fill-color":D,"--n-fill-color-hover":ee,"--n-font-size":It,"--n-handle-box-shadow":q,"--n-handle-box-shadow-active":te,"--n-handle-box-shadow-focus":fe,"--n-handle-box-shadow-hover":le,"--n-handle-color":o,"--n-handle-size":Tt,"--n-opacity-disabled":s,"--n-rail-color":v,"--n-rail-color-hover":y,"--n-rail-height":Rt,"--n-rail-width-vertical":zt,"--n-mark-font-size":l}}),Y=b?dt("slider",void 0,N,e):void 0,be=ne(()=>{const{self:{fontSize:l,indicatorColor:v,indicatorBoxShadow:y,indicatorTextColor:D,indicatorBorderRadius:ee}}=f.value;return{"--n-font-size":l,"--n-indicator-border-radius":ee,"--n-indicator-box-shadow":y,"--n-indicator-color":v,"--n-indicator-text-color":D}}),he=b?dt("slider-indicator",void 0,be,e):void 0;return{mergedClsPrefix:r,namespace:u,uncontrolledValue:_,mergedValue:j,mergedDisabled:I,mergedPlacement:ge,isMounted:no(),adjustedTo:Kt(e),dotTransitionDisabled:R,markInfos:V,isShowTooltip:ce,shouldKeepTooltipTransition:Te,handleRailRef:A,setHandleRefs:C,setFollowerRefs:p,fillStyle:ie,getHandleStyle:Z,activeIndex:G,arrifiedValues:E,followerEnabledIndexSet:x,handleRailMouseDown:Fe,handleHandleFocus:tt,handleHandleBlur:De,handleHandleMouseEnter:rt,handleHandleMouseLeave:g,handleRailKeyDown:Se,indicatorCssVars:b?void 0:be,indicatorThemeClass:he?.themeClass,indicatorOnRender:he?.onRender,cssVars:b?void 0:N,themeClass:Y?.themeClass,onRender:Y?.onRender}},render(){const{mergedClsPrefix:e,themeClass:r,formatTooltip:u}=this;return this.onRender?.(),i(),w("div",{class:P([`${e}-slider`,r,{[`${e}-slider--disabled`]:this.mergedDisabled,[`${e}-slider--active`]:this.activeIndex!==-1,[`${e}-slider--with-mark`]:this.marks,[`${e}-slider--vertical`]:this.vertical,[`${e}-slider--reverse`]:this.reverse}]),style:we(this.cssVars),onKeydown:this.handleRailKeyDown,onMousedown:this.handleRailMouseDown,onTouchstart:this.handleRailMouseDown},[n("div",{class:P(`${e}-slider-rail`)},[n("div",{class:P(`${e}-slider-rail__fill`),style:we(this.fillStyle)},null,6),this.marks?(i(),w("div",{key:0,class:P([`${e}-slider-dots`,this.dotTransitionDisabled&&`${e}-slider-dots--transition-disabled`])},[T(()=>this.markInfos.map(b=>(i(),w("div",{key:b.key,class:P([`${e}-slider-dot`,{[`${e}-slider-dot--active`]:b.active}]),style:we(b.style)},null,6))))],2)):T(()=>null),n("div",{ref:"handleRailRef",class:P(`${e}-slider-handles`)},[T(()=>this.arrifiedValues.map((b,f)=>{const A=this.isShowTooltip(f);return i(),K(Io,null,{default:()=>[(i(),K(Po,null,{default:()=>(i(),w("div",{ref:this.setHandleRefs(f),class:P(`${e}-slider-handle-wrapper`),tabindex:this.mergedDisabled?-1:0,role:"slider","aria-valuenow":b,"aria-valuemin":this.min,"aria-valuemax":this.max,"aria-orientation":this.vertical?"vertical":"horizontal","aria-disabled":this.disabled,style:we(this.getHandleStyle(b,f)),onFocus:()=>{this.handleHandleFocus(f)},onBlur:()=>{this.handleHandleBlur(f)},onMouseenter:()=>{this.handleHandleMouseEnter(f)},onMouseleave:()=>{this.handleHandleMouseLeave(f)}},[T(()=>yt(this.$slots.thumb,()=>[(i(),w("div",{class:P(`${e}-slider-handle`)},null,2))]))],46,Ca))},1024)),this.tooltip&&(i(),K(Bo,{ref:this.setFollowerRefs(f),show:A,to:this.adjustedTo,enabled:this.showTooltip&&!this.range||this.followerEnabledIndexSet.has(f),teleportDisabled:this.adjustedTo===Kt.tdkey,placement:this.mergedPlacement,containerClass:this.namespace},{default:()=>(i(),K(oo,{name:"fade-in-scale-up-transition",appear:this.isMounted,css:this.shouldKeepTooltipTransition(f),onEnter:()=>{this.followerEnabledIndexSet.add(f)},onAfterLeave:()=>{this.followerEnabledIndexSet.delete(f)}},{default:()=>A?(this.indicatorOnRender?.(),i(),w("div",{key:1,class:P([`${e}-slider-handle-indicator`,this.indicatorThemeClass,`${e}-slider-handle-indicator--${this.mergedPlacement}`]),style:we(this.indicatorCssVars)},[typeof u=="function"?(i(),w(ve,{key:0},[T(()=>u(b))],64)):(i(),w(ve,{key:1},[T(()=>b)],64))],6)):null},1032,["appear","css","onEnter","onAfterLeave"]))},1032,["show","to","enabled","teleportDisabled","placement","containerClass"]))]},1024)}))],2),this.marks?(i(),w("div",{key:2,class:P(`${e}-slider-marks`)},[T(()=>this.markInfos.map(b=>(i(),w("div",{key:b.key,class:P(`${e}-slider-mark`),style:we(b.style)},[typeof b.label=="function"?(i(),w(ve,{key:0},[T(()=>b.label())],64)):(i(),w(ve,{key:1},[T(()=>b.label)],64))],6))))],2)):T(()=>null)],2)],46,Sa)}});function za(e){const{primaryColor:r,opacityDisabled:u,borderRadius:b,textColor3:f}=e;return{...ao,iconColor:f,textColor:"white",loadingColor:r,opacityDisabled:u,railColor:"rgba(0, 0, 0, .14)",railColorActive:r,buttonBoxShadow:"0 1px 4px 0 rgba(0, 0, 0, 0.3), inset 0 0 1px 0 rgba(0, 0, 0, 0.05)",buttonColor:"#FFF",railBorderRadiusSmall:b,railBorderRadiusMedium:b,railBorderRadiusLarge:b,buttonBorderRadiusSmall:b,buttonBorderRadiusMedium:b,buttonBorderRadiusLarge:b,boxShadowFocus:`0 0 0 2px ${je(r,{alpha:.2})}`}}const Ta={common:wt,self:za};var $a=a("switch",`
 height: var(--n-height);
 min-width: var(--n-width);
 vertical-align: middle;
 user-select: none;
 -webkit-user-select: none;
 display: inline-flex;
 outline: none;
 justify-content: center;
 align-items: center;
`,[z("children-placeholder",`
 height: var(--n-rail-height);
 display: flex;
 flex-direction: column;
 overflow: hidden;
 pointer-events: none;
 visibility: hidden;
 `),z("rail-placeholder",`
 display: flex;
 flex-wrap: none;
 `),z("button-placeholder",`
 width: calc(1.75 * var(--n-rail-height));
 height: var(--n-rail-height);
 `),a("base-loading",`
 position: absolute;
 top: 50%;
 left: 50%;
 transform: translateX(-50%) translateY(-50%);
 font-size: calc(var(--n-button-width) - 4px);
 color: var(--n-loading-color);
 transition: color .3s var(--n-bezier);
 `,[Zt({left:"50%",top:"50%",originalTransform:"translateX(-50%) translateY(-50%)"})]),z("checked, unchecked",`
 transition: color .3s var(--n-bezier);
 color: var(--n-text-color);
 box-sizing: border-box;
 position: absolute;
 white-space: nowrap;
 top: 0;
 bottom: 0;
 display: flex;
 align-items: center;
 line-height: 1;
 `),z("checked",`
 right: 0;
 padding-right: calc(1.25 * var(--n-rail-height) - var(--n-offset));
 `),z("unchecked",`
 left: 0;
 justify-content: flex-end;
 padding-left: calc(1.25 * var(--n-rail-height) - var(--n-offset));
 `),X("&:focus",[z("rail",`
 box-shadow: var(--n-box-shadow-focus);
 `)]),m("round",[z("rail","border-radius: calc(var(--n-rail-height) / 2);",[z("button","border-radius: calc(var(--n-button-height) / 2);")])]),jt("disabled",[jt("icon",[m("rubber-band",[m("pressed",[z("rail",[z("button","max-width: var(--n-button-width-pressed);")])]),z("rail",[X("&:active",[z("button","max-width: var(--n-button-width-pressed);")])]),m("active",[m("pressed",[z("rail",[z("button","left: calc(100% - var(--n-offset) - var(--n-button-width-pressed));")])]),z("rail",[X("&:active",[z("button","left: calc(100% - var(--n-offset) - var(--n-button-width-pressed));")])])])])])]),m("active",[z("rail",[z("button","left: calc(100% - var(--n-button-width) - var(--n-offset))")])]),z("rail",`
 overflow: hidden;
 height: var(--n-rail-height);
 min-width: var(--n-rail-width);
 border-radius: var(--n-rail-border-radius);
 cursor: pointer;
 position: relative;
 transition:
 opacity .3s var(--n-bezier),
 background .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier);
 background-color: var(--n-rail-color);
 `,[z("button-icon",`
 color: var(--n-icon-color);
 transition: color .3s var(--n-bezier);
 font-size: calc(var(--n-button-height) - 4px);
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 display: flex;
 justify-content: center;
 align-items: center;
 line-height: 1;
 `,[Zt()]),z("button",`
 align-items: center; 
 top: var(--n-offset);
 left: var(--n-offset);
 height: var(--n-button-height);
 width: var(--n-button-width-pressed);
 max-width: var(--n-button-width);
 border-radius: var(--n-button-border-radius);
 background-color: var(--n-button-color);
 box-shadow: var(--n-button-box-shadow);
 box-sizing: border-box;
 cursor: inherit;
 content: "";
 position: absolute;
 transition:
 background-color .3s var(--n-bezier),
 left .3s var(--n-bezier),
 opacity .3s var(--n-bezier),
 max-width .3s var(--n-bezier),
 box-shadow .3s var(--n-bezier);
 `)]),m("active",[z("rail","background-color: var(--n-rail-color-active);")]),m("loading",[z("rail",`
 cursor: wait;
 `)]),m("disabled",[z("rail",`
 cursor: not-allowed;
 opacity: .5;
 `)])]);const Pa=["aria-checked","tabindex","onClick","onFocus","onBlur","onKeyup","onKeydown"],Ba={...Le.props,size:String,value:{type:[String,Number,Boolean],default:void 0},loading:Boolean,defaultValue:{type:[String,Number,Boolean],default:!1},disabled:{type:Boolean,default:void 0},round:{type:Boolean,default:!0},"onUpdate:value":[Function,Array],onUpdateValue:[Function,Array],checkedValue:{type:[String,Number,Boolean],default:!0},uncheckedValue:{type:[String,Number,Boolean],default:!1},railStyle:Function,rubberBand:{type:Boolean,default:!0},spinProps:Object,onChange:[Function,Array]};let it;var Ue=ke({name:"Switch",props:Ba,slots:Object,setup(e){it===void 0&&(typeof CSS<"u"?typeof CSS.supports<"u"?it=CSS.supports("width","max(1px)"):it=!1:it=!0);const{mergedClsPrefixRef:r,inlineThemeDisabled:u,mergedComponentPropsRef:b}=ct(e),f=Le("Switch","-switch",$a,Ta,e,r),A=Gt(e,{mergedSize(R){if(e.size!==void 0)return e.size;if(R)return R.mergedSize.value;const Q=b?.value?.Switch?.size;return Q||"medium"}}),{mergedSizeRef:F,mergedDisabledRef:C}=A,S=W(e.defaultValue),p=ze(e,"value"),x=St(p,S),M=ne(()=>x.value===e.checkedValue),I=W(!1),L=W(!1),_=ne(()=>{const{railStyle:R}=e;if(R)return R({focused:L.value,checked:M.value})});function U(R){const{"onUpdate:value":Q,onChange:ie,onUpdateValue:V}=e,{nTriggerFormInput:Z,nTriggerFormChange:ce}=A;Q&&me(Q,R),V&&me(V,R),ie&&me(ie,R),S.value=R,Z(),ce()}function j(){const{nTriggerFormFocus:R}=A;R()}function E(){const{nTriggerFormBlur:R}=A;R()}function re(){e.loading||C.value||(x.value!==e.checkedValue?U(e.checkedValue):U(e.uncheckedValue))}function ge(){L.value=!0,j()}function ue(){L.value=!1,E(),I.value=!1}function G(R){e.loading||C.value||R.key===" "&&(x.value!==e.checkedValue?U(e.checkedValue):U(e.uncheckedValue),I.value=!1)}function H(R){e.loading||C.value||R.key===" "&&(R.preventDefault(),I.value=!0)}const J=ne(()=>{const{value:R}=F,{self:{opacityDisabled:Q,railColor:ie,railColorActive:V,buttonBoxShadow:Z,buttonColor:ce,boxShadowFocus:Te,loadingColor:B,textColor:t,iconColor:d,[oe("buttonHeight",R)]:ae,[oe("buttonWidth",R)]:Ee,[oe("buttonWidthPressed",R)]:Ae,[oe("railHeight",R)]:xe,[oe("railWidth",R)]:Ce,[oe("railBorderRadius",R)]:Ve,[oe("buttonBorderRadius",R)]:Me},common:{cubicBezierEaseInOut:Re}}=f.value;let $e,Se,ye;return it?($e=`calc((${xe} - ${ae}) / 2)`,Se=`max(${xe}, ${ae})`,ye=`max(${Ce}, calc(${Ce} + ${ae} - ${xe}))`):($e=Ft((Ne(xe)-Ne(ae))/2),Se=Ft(Math.max(Ne(xe),Ne(ae))),ye=Ne(xe)>Ne(ae)?Ce:Ft(Ne(Ce)+Ne(ae)-Ne(xe))),{"--n-bezier":Re,"--n-button-border-radius":Me,"--n-button-box-shadow":Z,"--n-button-color":ce,"--n-button-width":Ee,"--n-button-width-pressed":Ae,"--n-button-height":ae,"--n-height":Se,"--n-offset":$e,"--n-opacity-disabled":Q,"--n-rail-border-radius":Ve,"--n-rail-color":ie,"--n-rail-color-active":V,"--n-rail-height":xe,"--n-rail-width":Ce,"--n-width":ye,"--n-box-shadow-focus":Te,"--n-loading-color":B,"--n-text-color":t,"--n-icon-color":d}}),O=u?dt("switch",ne(()=>F.value[0]),J,e):void 0;return{handleClick:re,handleBlur:ue,handleFocus:ge,handleKeyup:G,handleKeydown:H,mergedRailStyle:_,pressed:I,mergedClsPrefix:r,mergedValue:x,checked:M,mergedDisabled:C,cssVars:u?void 0:J,themeClass:O?.themeClass,onRender:O?.onRender}},render(){const{mergedClsPrefix:e,mergedDisabled:r,checked:u,mergedRailStyle:b,onRender:f,$slots:A}=this;f?.();const{checked:F,unchecked:C,icon:S,"checked-icon":p,"unchecked-icon":x}=A,M=!(At(S)&&At(p)&&At(x));return i(),w("div",{role:"switch","aria-checked":u,class:P([`${e}-switch`,this.themeClass,M&&`${e}-switch--icon`,u&&`${e}-switch--active`,r&&`${e}-switch--disabled`,this.round&&`${e}-switch--round`,this.loading&&`${e}-switch--loading`,this.pressed&&`${e}-switch--pressed`,this.rubberBand&&`${e}-switch--rubber-band`]),tabindex:this.mergedDisabled?void 0:0,style:we(this.cssVars),onClick:this.handleClick,onFocus:this.handleFocus,onBlur:this.handleBlur,onKeyup:this.handleKeyup,onKeydown:this.handleKeydown},[n("div",{class:P(`${e}-switch__rail`),"aria-hidden":"true",style:we(b)},[T(()=>_e(F,I=>_e(C,L=>I||L?(i(),w("div",{key:4,"aria-hidden":!0,class:P(`${e}-switch__children-placeholder`)},[n("div",{class:P(`${e}-switch__rail-placeholder`)},[n("div",{class:P(`${e}-switch__button-placeholder`)},null,2),T(()=>I)],2),n("div",{class:P(`${e}-switch__rail-placeholder`)},[n("div",{class:P(`${e}-switch__button-placeholder`)},null,2),T(()=>L)],2)],2)):null))),n("div",{class:P(`${e}-switch__button`)},[T(()=>_e(S,I=>_e(p,L=>_e(x,_=>(i(),K(lo,null,{default:()=>this.loading?(i(),K(ro,et({key:"loading",clsPrefix:e,strokeWidth:20},this.spinProps),null,16,["clsPrefix"])):this.checked&&(L||I)?(i(),w("div",{class:P(`${e}-switch__button-icon`),key:L?"checked-icon":"icon"},[T(()=>L||I)],2)):!this.checked&&(_||I)?(i(),w("div",{class:P(`${e}-switch__button-icon`),key:_?"unchecked-icon":"icon"},[T(()=>_||I)],2)):null},1024)))))),T(()=>_e(F,I=>I&&(i(),w("div",{key:"checked",class:P(`${e}-switch__checked`)},[T(()=>I)],2)))),T(()=>_e(C,I=>I&&(i(),w("div",{key:"unchecked",class:P(`${e}-switch__unchecked`)},[T(()=>I)],2))))],2)],6)],46,Pa)}});const qt=io("n-tabs"),zn={tab:[String,Number,Object,Function],name:{type:[String,Number],required:!0},disabled:Boolean,displayDirective:{type:String,default:"if"},closable:{type:Boolean,default:void 0},tabProps:Object,label:[String,Number,Object,Function]};var mt=ke({__TAB_PANE__:!0,name:"TabPane",alias:["TabPanel"],props:zn,slots:Object,setup(e){const r=Sn(qt,null);return r||so("tab-pane","`n-tab-pane` must be placed inside `n-tabs`."),{style:r.paneStyleRef,class:r.paneClassRef,mergedClsPrefix:r.mergedClsPrefixRef}},render(){return i(),w("div",{class:P([`${this.mergedClsPrefix}-tab-pane`,this.class]),style:we(this.style)},[T(()=>this.$slots.default?.())],6)}});const Ia=["data-name","data-disabled"],_a={internalLeftPadded:Boolean,internalAddable:Boolean,internalCreatedByPane:Boolean,...co(zn,["displayDirective"])};var Jt=ke({__TAB__:!0,inheritAttrs:!1,name:"Tab",props:_a,setup(e){const{mergedClsPrefixRef:r,valueRef:u,typeRef:b,closableRef:f,tabStyleRef:A,addTabStyleRef:F,tabClassRef:C,addTabClassRef:S,tabChangeIdRef:p,onBeforeLeaveRef:x,triggerRef:M,handleAdd:I,activateTab:L,handleClose:_}=Sn(qt);return{trigger:M,mergedClosable:ne(()=>{if(e.internalAddable)return!1;const{closable:U}=e;return U===void 0?f.value:U}),style:A,addStyle:F,tabClass:C,addTabClass:S,clsPrefix:r,value:u,type:b,handleClose(U){U.stopPropagation(),!e.disabled&&_(e.name)},activateTab(){if(e.disabled)return;if(e.internalAddable){I();return}const{name:U}=e,j=++p.id;if(U!==u.value){const{value:E}=x;E?Promise.resolve(E(e.name,u.value)).then(re=>{re&&p.id===j&&L(U)}):L(U)}}}},render(){const{internalAddable:e,clsPrefix:r,name:u,disabled:b,label:f,tab:A,value:F,mergedClosable:C,trigger:S,$slots:{default:p}}=this,x=f??A;return i(),w("div",{class:P(`${r}-tabs-tab-wrapper`)},[this.internalLeftPadded?(i(),w("div",{key:0,class:P(`${r}-tabs-tab-pad`)},null,2)):T(()=>null),(i(),w("div",et({key:u,"data-name":u,"data-disabled":b?!0:void 0},et({class:[`${r}-tabs-tab`,F===u&&`${r}-tabs-tab--active`,b&&`${r}-tabs-tab--disabled`,C&&`${r}-tabs-tab--closable`,e&&`${r}-tabs-tab--addable`,e?this.addTabClass:this.tabClass],onClick:S==="click"?this.activateTab:void 0,onMouseenter:S==="hover"?this.activateTab:void 0,style:e?this.addStyle:this.style},this.internalCreatedByPane?this.tabProps||{}:this.$attrs)),[n("span",{class:P(`${r}-tabs-tab__label`)},[e?(i(),w(ve,{key:0},[n("div",{class:P(`${r}-tabs-tab__height-placeholder`)}," ",2),(i(),K(ut,{clsPrefix:r},{default:()=>(i(),K(Rn))},1032,["clsPrefix"]))],64)):(i(),w(ve,{key:1},[p?(i(),w(ve,{key:0},[T(()=>p())],64)):(i(),w(ve,{key:1},[typeof x=="object"?(i(),w(ve,{key:0},[T(()=>x)],64)):(i(),w(ve,{key:1},[T(()=>uo(x??u))],64))],64))],64))],2),C&&this.type==="card"?(i(),K(wn,{key:0,clsPrefix:r,class:P(`${r}-tabs-tab__close`),onClick:this.handleClose,disabled:b},null,8,["clsPrefix","class","onClick","disabled"])):T(()=>null)],16,Ia))],2)}}),Va=a("tabs",`
 box-sizing: border-box;
 width: 100%;
 display: flex;
 flex-direction: column;
 transition:
 background-color .3s var(--n-bezier),
 border-color .3s var(--n-bezier);
`,[X("&.transition-disabled",[a("tabs-tab",`
 transition: none !important;
 `),a("tabs-nav-scroll-content",`
 transition: none !important;
 `),a("tabs-tab-pad",`
 transition: none !important;
 `)]),m("segment-type",[a("tabs-rail",[X("&.transition-disabled",[a("tabs-capsule",`
 transition: none;
 `)])])]),m("top",[a("tab-pane",`
 padding: var(--n-pane-padding-top) var(--n-pane-padding-right) var(--n-pane-padding-bottom) var(--n-pane-padding-left);
 `)]),m("left",[a("tab-pane",`
 padding: var(--n-pane-padding-right) var(--n-pane-padding-bottom) var(--n-pane-padding-left) var(--n-pane-padding-top);
 `)]),m("left, right",`
 flex-direction: row;
 `,[a("tabs-bar",`
 width: 2px;
 right: 0;
 transition:
 top .2s var(--n-bezier),
 max-height .2s var(--n-bezier),
 background-color .3s var(--n-bezier);
 `),a("tabs-tab",`
 padding: var(--n-tab-padding-vertical); 
 `)]),m("right",`
 flex-direction: row-reverse;
 `,[a("tab-pane",`
 padding: var(--n-pane-padding-left) var(--n-pane-padding-top) var(--n-pane-padding-right) var(--n-pane-padding-bottom);
 `),a("tabs-bar",`
 left: 0;
 `)]),m("bottom",`
 flex-direction: column-reverse;
 justify-content: flex-end;
 `,[a("tab-pane",`
 padding: var(--n-pane-padding-bottom) var(--n-pane-padding-right) var(--n-pane-padding-top) var(--n-pane-padding-left);
 `),a("tabs-bar",`
 top: 0;
 `)]),a("tabs-rail",`
 position: relative;
 padding: 3px;
 border-radius: var(--n-tab-border-radius);
 width: 100%;
 background-color: var(--n-color-segment);
 transition: background-color .3s var(--n-bezier);
 display: flex;
 align-items: center;
 `,[a("tabs-capsule",`
 border-radius: var(--n-tab-border-radius);
 position: absolute;
 left: 0;
 top: 0;
 pointer-events: none;
 background-color: var(--n-tab-color-segment);
 box-shadow: 0 1px 3px 0 rgba(0, 0, 0, .08);
 transition: transform 0.3s var(--n-bezier);
 `),a("tabs-tab-wrapper",`
 flex-basis: 0;
 flex-grow: 1;
 display: flex;
 align-items: center;
 justify-content: center;
 `,[a("tabs-tab",`
 overflow: hidden;
 border-radius: var(--n-tab-border-radius);
 width: 100%;
 display: flex;
 align-items: center;
 justify-content: center;
 `,[m("active",`
 font-weight: var(--n-font-weight-strong);
 color: var(--n-tab-text-color-active);
 `),X("&:hover",`
 color: var(--n-tab-text-color-hover);
 `)])])]),m("flex",[a("tabs-nav",`
 width: 100%;
 position: relative;
 `,[a("tabs-wrapper",`
 width: 100%;
 `,[a("tabs-tab",`
 margin-right: 0;
 `)])])]),a("tabs-nav",`
 box-sizing: border-box;
 line-height: 1.5;
 display: flex;
 transition: border-color .3s var(--n-bezier);
 `,[z("prefix, suffix",`
 display: flex;
 align-items: center;
 `),z("prefix","padding-right: 16px;"),z("suffix","padding-left: 16px;")]),m("top, bottom",[X(">",[a("tabs-nav",[a("tabs-nav-scroll-wrapper",[X("&::before",`
 top: 0;
 bottom: 0;
 left: 0;
 width: 20px;
 `),X("&::after",`
 top: 0;
 bottom: 0;
 right: 0;
 width: 20px;
 `),m("shadow-start",[X("&::before",`
 box-shadow: inset 10px 0 8px -8px rgba(0, 0, 0, .12);
 `)]),m("shadow-end",[X("&::after",`
 box-shadow: inset -10px 0 8px -8px rgba(0, 0, 0, .12);
 `)])])])])]),m("left, right",[a("tabs-nav-scroll-content",`
 flex-direction: column;
 `),X(">",[a("tabs-nav",[a("tabs-nav-scroll-wrapper",[X("&::before",`
 top: 0;
 left: 0;
 right: 0;
 height: 20px;
 `),X("&::after",`
 bottom: 0;
 left: 0;
 right: 0;
 height: 20px;
 `),m("shadow-start",[X("&::before",`
 box-shadow: inset 0 10px 8px -8px rgba(0, 0, 0, .12);
 `)]),m("shadow-end",[X("&::after",`
 box-shadow: inset 0 -10px 8px -8px rgba(0, 0, 0, .12);
 `)])])])])]),a("tabs-nav-scroll-wrapper",`
 flex: 1;
 position: relative;
 overflow: hidden;
 `,[a("tabs-nav-y-scroll",`
 height: 100%;
 width: 100%;
 overflow-y: auto; 
 scrollbar-width: none;
 `,[X("&::-webkit-scrollbar, &::-webkit-scrollbar-track-piece, &::-webkit-scrollbar-thumb",`
 width: 0;
 height: 0;
 display: none;
 `)]),X("&::before, &::after",`
 transition: box-shadow .3s var(--n-bezier);
 pointer-events: none;
 content: "";
 position: absolute;
 z-index: 1;
 `),X("&.transition-disabled",[X("&::before, &::after",`
 transition: none;
 `)])]),a("tabs-nav-scroll-content",`
 display: flex;
 position: relative;
 min-width: 100%;
 min-height: 100%;
 width: fit-content;
 box-sizing: border-box;
 `),a("tabs-wrapper",`
 display: inline-flex;
 flex-wrap: nowrap;
 position: relative;
 `),a("tabs-tab-wrapper",`
 display: flex;
 flex-wrap: nowrap;
 flex-shrink: 0;
 flex-grow: 0;
 `),a("tabs-tab",`
 cursor: pointer;
 white-space: nowrap;
 flex-wrap: nowrap;
 display: inline-flex;
 align-items: center;
 color: var(--n-tab-text-color);
 font-size: var(--n-tab-font-size);
 background-clip: padding-box;
 padding: var(--n-tab-padding);
 transition:
 box-shadow .3s var(--n-bezier),
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier),
 border-color .3s var(--n-bezier);
 `,[m("disabled",{cursor:"not-allowed"}),z("close",`
 margin-inline-start: 6px;
 transition:
 background-color .3s var(--n-bezier),
 color .3s var(--n-bezier);
 `),z("label",`
 display: flex;
 align-items: center;
 z-index: 1;
 `)]),a("tabs-bar",`
 position: absolute;
 bottom: 0;
 height: 2px;
 border-radius: 1px;
 background-color: var(--n-bar-color);
 transition:
 left .2s var(--n-bezier),
 max-width .2s var(--n-bezier),
 opacity .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 `,[X("&.transition-disabled",`
 transition: none;
 `),m("disabled",`
 background-color: var(--n-tab-text-color-disabled)
 `)]),a("tabs-pane-wrapper",`
 position: relative;
 overflow: hidden;
 transition: max-height .2s var(--n-bezier);
 `),a("tab-pane",`
 color: var(--n-pane-text-color);
 width: 100%;
 transition:
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier),
 opacity .2s var(--n-bezier);
 left: 0;
 right: 0;
 top: 0;
 `,[X("&.next-transition-leave-active, &.prev-transition-leave-active, &.next-transition-enter-active, &.prev-transition-enter-active",`
 transition:
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier),
 transform .2s var(--n-bezier),
 opacity .2s var(--n-bezier);
 `),X("&.next-transition-leave-active, &.prev-transition-leave-active",`
 position: absolute;
 `),X("&.next-transition-enter-from, &.prev-transition-leave-to",`
 transform: translateX(32px);
 opacity: 0;
 `),X("&.next-transition-leave-to, &.prev-transition-enter-from",`
 transform: translateX(-32px);
 opacity: 0;
 `),X("&.next-transition-leave-from, &.next-transition-enter-to, &.prev-transition-leave-from, &.prev-transition-enter-to",`
 transform: translateX(0);
 opacity: 1;
 `)]),a("tabs-tab-pad",`
 box-sizing: border-box;
 width: var(--n-tab-gap);
 flex-grow: 0;
 flex-shrink: 0;
 `),m("line-type, bar-type",[a("tabs-tab",`
 font-weight: var(--n-tab-font-weight);
 box-sizing: border-box;
 vertical-align: bottom;
 `,[X("&:hover",{color:"var(--n-tab-text-color-hover)"}),m("active",`
 color: var(--n-tab-text-color-active);
 font-weight: var(--n-tab-font-weight-active);
 `),m("disabled",{color:"var(--n-tab-text-color-disabled)"})])]),a("tabs-nav",[z("prefix, suffix",`
 border-color: var(--n-tab-border-color);
 `),a("tabs-nav-scroll-content",`
 border-color: var(--n-tab-border-color);
 `),m("line-type",[m("top",[z("prefix, suffix",`
 border-bottom: 1px solid var(--n-tab-border-color);
 `),a("tabs-nav-scroll-content",`
 border-bottom: 1px solid var(--n-tab-border-color);
 `),a("tabs-bar",`
 bottom: -1px;
 `)]),m("left",[z("prefix, suffix",`
 border-right: 1px solid var(--n-tab-border-color);
 `),a("tabs-nav-scroll-content",`
 border-right: 1px solid var(--n-tab-border-color);
 `),a("tabs-bar",`
 right: -1px;
 `)]),m("right",[z("prefix, suffix",`
 border-left: 1px solid var(--n-tab-border-color);
 `),a("tabs-nav-scroll-content",`
 border-left: 1px solid var(--n-tab-border-color);
 `),a("tabs-bar",`
 left: -1px;
 `)]),m("bottom",[z("prefix, suffix",`
 border-top: 1px solid var(--n-tab-border-color);
 `),a("tabs-nav-scroll-content",`
 border-top: 1px solid var(--n-tab-border-color);
 `),a("tabs-bar",`
 top: -1px;
 `)]),z("prefix, suffix",`
 transition: border-color .3s var(--n-bezier);
 `),a("tabs-nav-scroll-content",`
 transition: border-color .3s var(--n-bezier);
 `),a("tabs-bar",`
 border-radius: 0;
 `)]),m("card-type",[z("prefix, suffix",`
 transition: border-color .3s var(--n-bezier);
 `),a("tabs-pad",`
 flex-grow: 1;
 transition: border-color .3s var(--n-bezier);
 `),a("tabs-tab-pad",`
 transition: border-color .3s var(--n-bezier);
 `),a("tabs-tab",`
 font-weight: var(--n-tab-font-weight);
 border: 1px solid var(--n-tab-border-color);
 background-color: var(--n-tab-color);
 box-sizing: border-box;
 position: relative;
 vertical-align: bottom;
 display: flex;
 justify-content: space-between;
 font-size: var(--n-tab-font-size);
 color: var(--n-tab-text-color);
 `,[m("addable",`
 padding-left: 8px;
 padding-right: 8px;
 font-size: 16px;
 justify-content: center;
 `,[z("height-placeholder",`
 width: 0;
 font-size: var(--n-tab-font-size);
 `),jt("disabled",[X("&:hover",`
 color: var(--n-tab-text-color-hover);
 `)])]),m("closable","padding-inline-end: 8px;"),m("active",`
 background-color: #0000;
 font-weight: var(--n-tab-font-weight-active);
 color: var(--n-tab-text-color-active);
 `),m("disabled","color: var(--n-tab-text-color-disabled);")])]),m("left, right",`
 flex-direction: column; 
 `,[z("prefix, suffix",`
 padding: var(--n-tab-padding-vertical);
 `),a("tabs-wrapper",`
 flex-direction: column;
 `),a("tabs-tab-wrapper",`
 flex-direction: column;
 `,[a("tabs-tab-pad",`
 height: var(--n-tab-gap-vertical);
 width: 100%;
 `)])]),m("top",[m("card-type",[a("tabs-scroll-padding","border-bottom: 1px solid var(--n-tab-border-color);"),z("prefix, suffix",`
 border-bottom: 1px solid var(--n-tab-border-color);
 `),a("tabs-tab",`
 border-top-left-radius: var(--n-tab-border-radius);
 border-top-right-radius: var(--n-tab-border-radius);
 `,[m("active",`
 border-bottom: 1px solid #0000;
 `)]),a("tabs-tab-pad",`
 border-bottom: 1px solid var(--n-tab-border-color);
 `),a("tabs-pad",`
 border-bottom: 1px solid var(--n-tab-border-color);
 `)])]),m("left",[m("card-type",[a("tabs-scroll-padding","border-right: 1px solid var(--n-tab-border-color);"),z("prefix, suffix",`
 border-right: 1px solid var(--n-tab-border-color);
 `),a("tabs-tab",`
 border-top-left-radius: var(--n-tab-border-radius);
 border-bottom-left-radius: var(--n-tab-border-radius);
 `,[m("active",`
 border-right: 1px solid #0000;
 `)]),a("tabs-tab-pad",`
 border-right: 1px solid var(--n-tab-border-color);
 `),a("tabs-pad",`
 border-right: 1px solid var(--n-tab-border-color);
 `)])]),m("right",[m("card-type",[a("tabs-scroll-padding","border-left: 1px solid var(--n-tab-border-color);"),z("prefix, suffix",`
 border-left: 1px solid var(--n-tab-border-color);
 `),a("tabs-tab",`
 border-top-right-radius: var(--n-tab-border-radius);
 border-bottom-right-radius: var(--n-tab-border-radius);
 `,[m("active",`
 border-left: 1px solid #0000;
 `)]),a("tabs-tab-pad",`
 border-left: 1px solid var(--n-tab-border-color);
 `),a("tabs-pad",`
 border-left: 1px solid var(--n-tab-border-color);
 `)])]),m("bottom",[m("card-type",[a("tabs-scroll-padding","border-top: 1px solid var(--n-tab-border-color);"),z("prefix, suffix",`
 border-top: 1px solid var(--n-tab-border-color);
 `),a("tabs-tab",`
 border-bottom-left-radius: var(--n-tab-border-radius);
 border-bottom-right-radius: var(--n-tab-border-radius);
 `,[m("active",`
 border-top: 1px solid #0000;
 `)]),a("tabs-tab-pad",`
 border-top: 1px solid var(--n-tab-border-color);
 `),a("tabs-pad",`
 border-top: 1px solid var(--n-tab-border-color);
 `)])])]),a("tabs-scroll-button",[m("start",`
 padding-left: 10px;
 padding-right: 6px;
 `),m("end",`
 padding-right: 10px;
 padding-left: 6px;
 `),m("up",`
 padding-bottom: 10px;
 `),m("down",`
 padding-top: 10px;
 `)])]),pn=ke({name:"TabsButton",props:{type:{type:String,default:"next"},mergedClsPrefix:{type:String,required:!0},vertical:Boolean,disabled:Boolean,rtl:Boolean,theme:Object,themeOverrides:Object,onClick:Function},setup(e){return{handleClick:()=>{e.disabled||e.onClick?.(e.type)}}},render(){const{mergedClsPrefix:e,disabled:r,type:u,vertical:b,rtl:f,theme:A,themeOverrides:F,handleClick:C}=this,S=u==="next",p=b?S:f?!S:S;return i(),K(Ie,{text:!0,disabled:r,size:"small",theme:A,themeOverrides:F,onClick:C,class:P([`${e}-tabs-scroll-button`,!b&&u==="prev"&&`${e}-tabs-scroll-button--start`,!b&&u==="next"&&`${e}-tabs-scroll-button--end`,b&&u==="prev"&&`${e}-tabs-scroll-button--up`,b&&u==="next"&&`${e}-tabs-scroll-button--down`])},{icon:()=>(i(),K(ut,{clsPrefix:e,style:we(b?{transform:"rotate(90deg)"}:void 0)},{default:()=>p?(i(),K(ca,{key:1})):(i(),K(ua,{key:2}))},1032,["clsPrefix","style"]))},1032,["disabled","theme","themeOverrides","onClick","class"])}});const Wt=na,Ma={...Le.props,value:[String,Number],defaultValue:[String,Number],trigger:{type:String,default:"click"},type:{type:String,default:"bar"},closable:Boolean,justifyContent:String,size:String,placement:{type:String,default:"top"},tabStyle:[String,Object],tabClass:String,addTabStyle:[String,Object],addTabClass:String,barWidth:Number,paneClass:String,paneStyle:[String,Object],paneWrapperClass:String,paneWrapperStyle:[String,Object],addable:[Boolean,Object],tabsPadding:{type:Number,default:0},animated:Boolean,onBeforeLeave:Function,onAdd:Function,"onUpdate:value":[Function,Array],onUpdateValue:[Function,Array],onClose:[Function,Array],labelSize:String,activeName:[String,Number],onActiveNameChange:[Function,Array],showScrollButton:Boolean,centerActiveTab:Boolean};var Aa=ke({name:"Tabs",props:Ma,slots:Object,setup(e,{slots:r}){const{mergedClsPrefixRef:u,inlineThemeDisabled:b,mergedComponentPropsRef:f,mergedRtlRef:A}=ct(e),F=Xt("Tabs",A,u),C=ne(()=>{const{placement:o}=e;return o==="start"?F?.value?"right":"left":o==="end"?F?.value?"left":"right":o}),S=Le("Tabs","-tabs",Va,bo,e,u),p=W(null),x=W(null),M=W(null),I=W(null),L=W(null),_=W(null),U=W(null),j=W(!0),E=W(!0),re=rn(e,["labelSize","size"]),ge=ne(()=>{if(re.value)return re.value;const o=f?.value?.Tabs?.size;return o||"medium"}),ue=rn(e,["activeName","value"]),G=W(ue.value??e.defaultValue??(r.default?Dt(r.default())[0]?.props?.name:null)),H=St(ue,G),J={id:0},O=ne(()=>{if(!(!e.justifyContent||e.type==="card"))return{display:"flex",justifyContent:e.justifyContent}});Qe(H,()=>{J.id=0,Z(),Ke(()=>{Te()})});function R(){const{value:o}=H;return o===null?null:p.value?.querySelector(`[data-name="${o}"]`)}function Q(o){if(e.type==="card")return;const{value:s}=M;if(!s)return;const h=s.style.opacity==="0";if(o){const $=`${u.value}-tabs-bar--disabled`,{barWidth:q}=e,le=C.value;if(o.dataset.disabled==="true"?s.classList.add($):s.classList.remove($),["top","bottom"].includes(le)){if(V(["top","maxHeight","height"]),typeof q=="number"&&o.offsetWidth>=q){const te=Math.floor((o.offsetWidth-q)/2)+o.offsetLeft;s.style.left=`${te}px`,s.style.maxWidth=`${q}px`}else s.style.left=`${o.offsetLeft}px`,s.style.maxWidth=`${o.offsetWidth}px`;s.style.width="8192px",h&&(s.style.transition="none"),s.offsetWidth,h&&(s.style.transition="",s.style.opacity="1")}else{if(V(["left","maxWidth","width"]),typeof q=="number"&&o.offsetHeight>=q){const te=Math.floor((o.offsetHeight-q)/2)+o.offsetTop;s.style.top=`${te}px`,s.style.maxHeight=`${q}px`}else s.style.top=`${o.offsetTop}px`,s.style.maxHeight=`${o.offsetHeight}px`;s.style.height="8192px",h&&(s.style.transition="none"),s.offsetHeight,h&&(s.style.transition="",s.style.opacity="1")}}}function ie(){if(e.type==="card")return;const{value:o}=M;o&&(o.style.opacity="0")}function V(o){const{value:s}=M;if(s)for(const h of o)s.style[h]=""}function Z(){if(e.type==="card")return;const o=R();o?Q(o):ie()}function ce(o,s,h,$){const q=o.getBoundingClientRect(),le=s.getBoundingClientRect(),te=h?"left":"top",fe=h?"right":"bottom";let Pe=0;$?Pe=(le[te]+le[fe])/2-(q[te]+q[fe])/2:le[te]<q[te]?Pe=le[te]-q[te]:le[fe]>q[fe]&&(Pe=le[fe]-q[fe]),Pe!==0&&o.scrollBy({[te]:Pe,behavior:"smooth"})}function Te(){const o=["top","bottom"].includes(C.value),s=R();if(s)if(o){const h=_.value?.$el;if(!h)return;ce(h,s,o,e.centerActiveTab)}else{const{value:h}=U;if(!h)return;ce(h,s,o,e.centerActiveTab)}}const B=W(null);let t=0,d=null;function ae(o){const s=B.value;if(s){t=o.getBoundingClientRect().height;const h=`${t}px`,$=()=>{s.style.height=h,s.style.maxHeight=h};d?($(),d(),d=null):d=$}}function Ee(o){const s=B.value;if(s){const h=o.getBoundingClientRect().height,$=()=>{document.body.offsetHeight,s.style.maxHeight=`${h}px`,s.style.height=`${Math.max(t,h)}px`};d?(d(),d=null,$()):d=$}}function Ae(){const o=B.value;if(o){o.style.maxHeight="",o.style.height="";const{paneWrapperStyle:s}=e;if(typeof s=="string")o.style.cssText=s;else if(s){const{maxHeight:h,height:$}=s;h!==void 0&&(o.style.maxHeight=h),$!==void 0&&(o.style.height=$)}}}const xe={value:[]},Ce=W("next");function Ve(o){const s=H.value;let h="next";for(const $ of xe.value){if($===s)break;if($===o){h="prev";break}}Ce.value=h,Me(o)}function Me(o){const{onActiveNameChange:s,onUpdateValue:h,"onUpdate:value":$}=e;s&&me(s,o),h&&me(h,o),$&&me($,o),G.value=o}function Re(o){const{onClose:s}=e;s&&me(s,o)}function $e(o){if(["top","bottom"].includes(C.value)){const{value:s}=_;if(!s)return;const h=s.$el;if(!h)return;const $=h.offsetWidth,q=!!F?.value,le=o==="next"?$:-$;h.scrollBy({left:q?-le:le,behavior:"smooth"})}else{const{value:s}=U;if(!s)return;const h=s.offsetHeight,$=o==="next"?s.scrollTop+h:s.scrollTop-h;s.scrollTo({top:$,left:0,behavior:"smooth"})}}let Se=!0;function ye(){const{value:o}=M;if(!o)return;Se&&(Se=!1);const s="transition-disabled";o.classList.add(s),Z(),o.classList.remove(s)}const Fe=W(null);function Je({transitionDisabled:o}){const s=p.value;if(!s)return;o&&s.classList.add("transition-disabled");const h=R();h&&Fe.value&&(Fe.value.style.width=`${h.offsetWidth}px`,Fe.value.style.height=`${h.offsetHeight}px`,Fe.value.style.transform=`translate(${h.offsetLeft}px, ${h.offsetTop}px)`,o&&Fe.value.offsetWidth),o&&s.classList.remove("transition-disabled")}Qe([H],()=>{e.type==="segment"&&Ke(()=>{Je({transitionDisabled:!1})})}),kn(()=>{e.type==="segment"&&Je({transitionDisabled:!0})});let Oe=0;function Xe(o){if(o.contentRect.width===0&&o.contentRect.height===0||Oe===o.contentRect.width)return;Oe=o.contentRect.width;const{type:s}=e;(s==="line"||s==="bar")&&(Se||e.justifyContent?.startsWith("space"))&&ye(),s!=="segment"&&he(be())}const Ge=Wt(Xe,64);function tt(){const{type:o}=e;o==="line"||o==="bar"?ye():o==="segment"&&Je({transitionDisabled:!0})}Qe([()=>e.justifyContent,()=>e.size],()=>{Ke(()=>{(e.type==="line"||e.type==="bar")&&ye()})}),Qe([C,()=>F?.value],()=>{Ke(()=>{tt(),he(be(),{instantly:!0})})}),Qe(()=>e.type,()=>{Ke(()=>{const o=x.value;o&&(o.classList.add("transition-disabled"),tt(),o.offsetWidth,o.classList.remove("transition-disabled"))})});const De=W(!1);function rt(o){const{target:s,contentRect:{width:h,height:$}}=o,q=s.parentElement.parentElement.offsetWidth,le=s.parentElement.parentElement.offsetHeight,te=C.value;if(!De.value)te==="top"||te==="bottom"?q<h&&(De.value=!0):le<$&&(De.value=!0);else{const{value:fe}=L;if(!fe)return;te==="top"||te==="bottom"?q-h>fe.$el.offsetWidth&&(De.value=!1):le-$>fe.$el.offsetHeight&&(De.value=!1)}he(_.value?.$el||null)}const g=Wt(rt,64);function N(){const{onAdd:o}=e;o&&o()}const Y=W(!1);function be(){const o=C.value;return(o==="top"||o==="bottom"?_.value?.$el:U.value)||null}function he(o,s={instantly:!1}){if(!o)return;const h=s.instantly?I.value:null;h&&h.classList.add("transition-disabled");const $=1,q=C.value;if(q==="top"||q==="bottom"){const{scrollLeft:le,scrollWidth:te,offsetWidth:fe}=o,Pe=Math.abs(le);j.value=Pe<=$,E.value=Pe+fe>=te-$,Y.value=fe<te-$}else{const{scrollTop:le,scrollHeight:te,offsetHeight:fe}=o;j.value=le<=$,E.value=le+fe>=te-$,Y.value=fe<te-$}h&&(h.offsetWidth,h.classList.remove("transition-disabled"))}const l=Wt(o=>{he(o.target)},64);mo(qt,{triggerRef:ze(e,"trigger"),tabStyleRef:ze(e,"tabStyle"),tabClassRef:ze(e,"tabClass"),addTabStyleRef:ze(e,"addTabStyle"),addTabClassRef:ze(e,"addTabClass"),paneClassRef:ze(e,"paneClass"),paneStyleRef:ze(e,"paneStyle"),mergedClsPrefixRef:u,typeRef:ze(e,"type"),closableRef:ze(e,"closable"),valueRef:H,tabChangeIdRef:J,onBeforeLeaveRef:ze(e,"onBeforeLeave"),activateTab:Ve,handleClose:Re,handleAdd:N}),_o(()=>{Z(),Te()}),fo(()=>{const{value:o}=I;if(!o)return;const{value:s}=u,h=`${s}-tabs-nav-scroll-wrapper--shadow-start`,$=`${s}-tabs-nav-scroll-wrapper--shadow-end`;j.value?o.classList.remove(h):o.classList.add(h),E.value?o.classList.remove($):o.classList.add($)});const v={syncBarPosition:()=>{Z()},scrollToCurrentTab:()=>{Te()}},y=()=>{Je({transitionDisabled:!0})},D=ne(()=>{const{value:o}=ge,{type:s}=e,h=`${o}${{card:"Card",bar:"Bar",line:"Line",segment:"Segment"}[s]}`,{self:{barColor:$,closeIconColor:q,closeIconColorHover:le,closeIconColorPressed:te,tabColor:fe,tabBorderColor:Pe,paneTextColor:kt,tabFontWeight:Rt,tabBorderRadius:zt,tabFontWeightActive:Tt,colorSegment:$t,fontWeightStrong:Pt,tabColorSegment:Bt,closeSize:It,closeIconSize:_t,closeColorHover:Vt,closeColorPressed:Mt,closeBorderRadius:Tn,[oe("panePadding",o)]:bt,[oe("tabPadding",h)]:$n,[oe("tabPaddingVertical",h)]:Pn,[oe("tabGap",h)]:Bn,[oe("tabGap",`${h}Vertical`)]:In,[oe("tabTextColor",s)]:_n,[oe("tabTextColorActive",s)]:Vn,[oe("tabTextColorHover",s)]:Mn,[oe("tabTextColorDisabled",s)]:An,[oe("tabFontSize",o)]:Fn},common:{cubicBezierEaseInOut:Dn}}=S.value;return{"--n-bezier":Dn,"--n-color-segment":$t,"--n-bar-color":$,"--n-tab-font-size":Fn,"--n-tab-text-color":_n,"--n-tab-text-color-active":Vn,"--n-tab-text-color-disabled":An,"--n-tab-text-color-hover":Mn,"--n-pane-text-color":kt,"--n-tab-border-color":Pe,"--n-tab-border-radius":zt,"--n-close-size":It,"--n-close-icon-size":_t,"--n-close-color-hover":Vt,"--n-close-color-pressed":Mt,"--n-close-border-radius":Tn,"--n-close-icon-color":q,"--n-close-icon-color-hover":le,"--n-close-icon-color-pressed":te,"--n-tab-color":fe,"--n-tab-font-weight":Rt,"--n-tab-font-weight-active":Tt,"--n-tab-padding":$n,"--n-tab-padding-vertical":Pn,"--n-tab-gap":Bn,"--n-tab-gap-vertical":In,"--n-pane-padding-left":st(bt,"left"),"--n-pane-padding-right":st(bt,"right"),"--n-pane-padding-top":st(bt,"top"),"--n-pane-padding-bottom":st(bt,"bottom"),"--n-font-weight-strong":Pt,"--n-tab-color-segment":Bt}}),ee=b?dt("tabs",ne(()=>`${ge.value[0]}${e.type[0]}`),D,e):void 0;return{mergedClsPrefix:u,mergedValue:H,renderedNames:new Set,segmentCapsuleElRef:Fe,tabsPaneWrapperRef:B,tabsElRef:p,selfElRef:x,barElRef:M,addTabInstRef:L,xScrollInstRef:_,scrollWrapperElRef:I,addTabFixed:De,tabWrapperStyle:O,handleNavResize:Ge,mergedSize:ge,handleScroll:l,handleTabsResize:g,cssVars:b?void 0:D,themeClass:ee?.themeClass,animationDirection:Ce,renderNameListRef:xe,yScrollElRef:U,handleSegmentResize:y,onAnimationBeforeLeave:ae,onAnimationEnter:Ee,onAnimationAfterEnter:Ae,onRender:ee?.onRender,startReachedRef:j,endReachedRef:E,isOverflow:Y,handleButtonClick:$e,mergedTheme:S,rtlEnabled:F,mergedPlacement:C,...v}},render(){const{mergedClsPrefix:e,type:r,mergedPlacement:u,addTabFixed:b,addable:f,mergedSize:A,renderNameListRef:F,onRender:C,paneWrapperClass:S,paneWrapperStyle:p,startReachedRef:x,endReachedRef:M,isOverflow:I,showScrollButton:L,handleButtonClick:_,mergedTheme:U,rtlEnabled:j,$slots:{default:E,prefix:re,suffix:ge}}=this;C?.();const ue=E?Dt(E()).filter(V=>V.type.__TAB_PANE__===!0):[],G=E?Dt(E()).filter(V=>V.type.__TAB__===!0):[],H=!G.length,J=r==="card",O=r==="segment",R=!J&&!O&&this.justifyContent;F.value=[];const Q=()=>{const V=(i(),w("div",{style:we(this.tabWrapperStyle),class:P(`${e}-tabs-wrapper`)},[R?T(()=>null):(i(),w("div",{key:1,class:P(`${e}-tabs-scroll-padding`),style:we(u==="top"||u==="bottom"?{width:`${this.tabsPadding}px`}:{height:`${this.tabsPadding}px`})},null,6)),H?(i(),w(ve,{key:2},[T(()=>ue.map((Z,ce)=>(F.value.push(Z.props.name),Ut((i(),K(Jt,et(Z.props,{internalCreatedByPane:!0,internalLeftPadded:ce!==0&&(!R||R==="center"||R==="start"||R==="end")}),en(Z.children?{default:Z.children.tab}:void 0),1040,["internalLeftPadded"]))))))],64)):(i(),w(ve,{key:3},[T(()=>G.map((Z,ce)=>(F.value.push(Z.props.name),Ut(ce!==0&&!R?xn(Z):Z))))],64)),!b&&f&&J?(i(),w(ve,{key:4},[T(()=>mn(f,(H?ue.length:G.length)!==0))],64)):T(()=>null),R?T(()=>null):(i(),w("div",{key:7,class:P(`${e}-tabs-scroll-padding`),style:we({width:`${this.tabsPadding}px`})},null,6)),J?T(()=>null):(i(),w("div",{key:9,ref:"barElRef",class:P(`${e}-tabs-bar`)},null,2))],6));return i(),w("div",{ref:"tabsElRef",class:P(`${e}-tabs-nav-scroll-content`)},[J&&f?(i(),K(Lt,{key:0,onResize:this.handleTabsResize},{default:()=>V},1032,["onResize"])):(i(),w(ve,{key:1},[T(()=>V)],64)),J?(i(),w("div",{key:2,class:P(`${e}-tabs-pad`)},null,2)):T(()=>null)],2)},ie=O?"top":u;return i(),w("div",{ref:"selfElRef",class:P([`${e}-tabs`,this.themeClass,`${e}-tabs--${r}-type`,`${e}-tabs--${A}-size`,R&&`${e}-tabs--flex`,`${e}-tabs--${ie}`,j&&`${e}-tabs--rtl`]),style:we(this.cssVars)},[n("div",{class:P([`${e}-tabs-nav--${r}-type`,`${e}-tabs-nav--${ie}`,`${e}-tabs-nav`])},[T(()=>_e(re,V=>V&&(i(),w("div",{class:P(`${e}-tabs-nav__prefix`)},[T(()=>V)],2)))),O?(i(),K(Lt,{key:0,onResize:this.handleSegmentResize},{default:()=>(i(),w("div",{class:P(`${e}-tabs-rail`),ref:"tabsElRef"},[n("div",{class:P(`${e}-tabs-capsule`),ref:"segmentCapsuleElRef"},[n("div",{class:P(`${e}-tabs-wrapper`)},[n("div",{class:P(`${e}-tabs-tab`)},null,2)],2)],2),H?(i(),w(ve,{key:0},[T(()=>ue.map((V,Z)=>(F.value.push(V.props.name),i(),K(Jt,et(V.props,{internalCreatedByPane:!0,internalLeftPadded:Z!==0}),en(V.children?{default:V.children.tab}:void 0),1040,["internalLeftPadded"]))))],64)):(i(),w(ve,{key:1},[T(()=>G.map((V,Z)=>(F.value.push(V.props.name),Z===0?V:xn(V))))],64))],2))},1032,["onResize"])):(i(),w(ve,{key:1},[T(()=>L&&I&&(i(),K(pn,{mergedClsPrefix:e,type:"prev",vertical:ie==="left"||ie==="right",disabled:x,rtl:!!j,theme:U.peers.Button,themeOverrides:U.peerOverrides.Button,onClick:_},null,8,["mergedClsPrefix","vertical","disabled","rtl","theme","themeOverrides","onClick"]))),(i(),K(Lt,{onResize:this.handleNavResize},{default:()=>(i(),w("div",{class:P(`${e}-tabs-nav-scroll-wrapper`),ref:"scrollWrapperElRef"},[["top","bottom"].includes(ie)?(i(),K(aa,{key:0,ref:"xScrollInstRef",onScroll:this.handleScroll},{default:Q},1032,["onScroll"])):(i(),w("div",{key:1,class:P(`${e}-tabs-nav-y-scroll`),onScroll:this.handleScroll,ref:"yScrollElRef"},[T(()=>Q())],42,["onScroll"]))],2))},1032,["onResize"])),T(()=>L&&I&&(i(),K(pn,{mergedClsPrefix:e,type:"next",vertical:ie==="left"||ie==="right",disabled:M,rtl:!!j,theme:U.peers.Button,themeOverrides:U.peerOverrides.Button,onClick:_},null,8,["mergedClsPrefix","vertical","disabled","rtl","theme","themeOverrides","onClick"])))],64)),b&&f&&J?(i(),w(ve,{key:2},[T(()=>mn(f,!0))],64)):T(()=>null),T(()=>_e(ge,V=>V&&(i(),w("div",{class:P(`${e}-tabs-nav__suffix`)},[T(()=>V)],2))))],2),T(()=>H&&(this.animated&&(ie==="top"||ie==="bottom")?(i(),w("div",{key:1,ref:"tabsPaneWrapperRef",style:we(p),class:P([`${e}-tabs-pane-wrapper`,S])},[T(()=>gn(ue,this.mergedValue,this.renderedNames,this.onAnimationBeforeLeave,this.onAnimationEnter,this.onAnimationAfterEnter,this.animationDirection))],6)):gn(ue,this.mergedValue,this.renderedNames)))],6)}});function gn(e,r,u,b,f,A,F){const C=[];return e.forEach(S=>{const{name:p,displayDirective:x,"display-directive":M}=S.props,I=_=>x===_||M===_,L=r===p;if(S.key!==void 0&&(S.key=p),L||I("show")||I("show:lazy")&&u.has(p)){u.has(p)||u.add(p);const _=!I("if");C.push(_?vo(S,[[ho,L]]):S)}}),F?(i(),K(po,{name:`${F}-transition`,onBeforeLeave:b,onEnter:f,onAfterEnter:A},{default:()=>C},1032,["name","onBeforeLeave","onEnter","onAfterEnter"])):C}function mn(e,r){return i(),K(Jt,{ref:"addTabInstRef",key:"__addable",name:"__addable",internalCreatedByPane:!0,internalAddable:!0,internalLeftPadded:r,disabled:typeof e=="object"&&e.disabled},null,8,["internalLeftPadded","disabled"])}function xn(e){const r=go(e);return r.props?r.props.internalLeftPadded=!0:r.props={internalLeftPadded:!0},r}function Ut(e){return Array.isArray(e.dynamicProps)?e.dynamicProps.includes("internalLeftPadded")||e.dynamicProps.push("internalLeftPadded"):e.dynamicProps=["internalLeftPadded"],e}/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yn=ft("BracesIcon",[["path",{d:"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1",key:"ezmyqa"}],["path",{d:"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1",key:"e1hn23"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fa=ft("MonitorCogIcon",[["path",{d:"M12 17v4",key:"1riwvh"}],["path",{d:"m15.2 4.9-.9-.4",key:"12wd2u"}],["path",{d:"m15.2 7.1-.9.4",key:"1r2vl7"}],["path",{d:"m16.9 3.2-.4-.9",key:"3zbo91"}],["path",{d:"m16.9 8.8-.4.9",key:"1qr2dn"}],["path",{d:"m19.5 2.3-.4.9",key:"1rjrkq"}],["path",{d:"m19.5 9.7-.4-.9",key:"heryx5"}],["path",{d:"m21.7 4.5-.9.4",key:"17fqt1"}],["path",{d:"m21.7 7.5-.9-.4",key:"14zyni"}],["path",{d:"M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7",key:"1tnzv8"}],["path",{d:"M8 21h8",key:"1ev6f3"}],["circle",{cx:"18",cy:"6",r:"3",key:"1h7g24"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Da=ft("PaletteIcon",[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor",key:"1okk4w"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor",key:"f64h9f"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor",key:"fotxhn"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor",key:"qy21gx"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",key:"12rzf8"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const La=ft("RotateCcwIcon",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ea=ft("TypeIcon",[["polyline",{points:"4 7 4 4 20 4 20 7",key:"1nosan"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20",key:"swin9y"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20",key:"1tx1rr"}]]),Oa={class:"page settings-page"},Na={class:"page-scroll settings-scroll"},Ha={class:"panel settings-panel"},Wa={class:"panel-head"},Ua={class:"theme-cards"},ja=["onClick"],Ka={class:"theme-name"},Ja={key:0,class:"theme-check"},Xa={class:"panel settings-panel"},Ga={class:"panel-head"},qa={class:"setting-row"},Ya={class:"setting-row"},Qa={class:"setting-row"},Za={class:"slider-inline"},er={class:"setting-row"},tr={class:"panel settings-panel"},nr={class:"panel-head"},or={key:0},ar={class:"cover-setting"},rr=["src"],lr={key:1},ir={class:"cover-actions"},sr={class:"page-scroll settings-scroll"},dr={class:"panel settings-panel"},ur={class:"panel-head"},cr={class:"setting-grid"},fr={class:"setting-field"},br={class:"setting-field"},vr={class:"setting-field"},hr={class:"setting-field"},pr={class:"setting-field"},gr={class:"setting-field"},mr={class:"slider-inline"},xr={class:"setting-field"},yr={class:"setting-field"},wr={class:"slider-inline"},Cr={class:"panel settings-panel"},Sr={class:"panel-head"},kr={class:"setting-grid"},Rr={class:"setting-field"},zr={class:"setting-field"},Tr={class:"setting-field"},$r={class:"setting-field"},Pr={class:"setting-field"},Br={class:"slider-inline"},Ir={class:"setting-field"},_r={class:"slider-inline"},Vr={class:"setting-grid margins"},Mr={class:"setting-field"},Ar={class:"setting-field"},Fr={class:"setting-field"},Dr={class:"setting-field"},Lr={class:"setting-grid"},Er={class:"setting-field"},Or={class:"setting-field"},Nr={class:"setting-field"},Hr={class:"setting-field"},Wr={class:"slider-inline"},Ur={class:"settings-save-row"},jr={class:"page-scroll settings-scroll"},Kr={class:"panel settings-panel"},Jr={class:"panel-head"},Xr={class:"setting-row"},Gr={class:"setting-label"},qr={class:"mono"},Yr={class:"row-actions"},Qr={class:"setting-row"},Zr={class:"panel settings-panel"},el={class:"panel-head"},tl={class:"maintain-row"},nl={class:"maintain-row"},ol={class:"maintain-row"},al={key:0,class:"job-box"},rl={class:"job-head"},ll={key:0},il={class:"panel settings-panel"},sl={class:"panel-head"},dl={class:"setting-row"},ul={class:"setting-row"},cl={class:"page-scroll settings-scroll"},fl={class:"panel about-panel"},bl={class:"about-grid"},vl={class:"mono"},hl={class:"about-actions"},pl={class:"about-note"},Rl=ke({name:"SettingsView",__name:"SettingsView",setup(e){const r=W("appearance"),u=W({}),b=W(!0),f=W(!1),A=W(Date.now()),F=W(null),C={},S=ne(()=>Be.settings),p=B=>u.value?.globalViewSettings?.[B]??nn[B];function x(B,t){u.value.globalViewSettings||(u.value.globalViewSettings={}),u.value.globalViewSettings[B]=t}const M=ne(()=>{const B=Be.fonts.embedded||[],t=Be.fonts.fonts||[];return[...B.map(ae=>({label:`${ae}（内置）`,value:ae})),...t.map(ae=>({label:ae,value:ae}))]}),I=[{label:"无衬线（Sans-Serif Font）",value:"Sans-Serif Font"},{label:"衬线（Serif Font）",value:"Serif Font"},{label:"等宽（Monospace Font）",value:"Monospace Font"}],L=[{label:"浅色纸张",value:"light"},{label:"深色夜间",value:"dark"}],_=ne(()=>p("scrolled")?"scroll":Number(p("maxColumnCount"))>=2?"double":"single");function U(B){B==="scroll"?(x("scrolled",!0),x("continuousScroll",!0),x("maxColumnCount",1)):B==="double"?(x("scrolled",!1),x("continuousScroll",!1),x("maxColumnCount",2)):(x("scrolled",!1),x("continuousScroll",!1),x("maxColumnCount",1))}const j=[{label:"单页翻页",value:"single"},{label:"双页翻页",value:"double"},{label:"连续滚动",value:"scroll"}];async function E(){try{const B=await He.readerSettings(),t=JSON.parse(B.json||"{}");t.globalViewSettings||(t.globalViewSettings={}),u.value=t}catch(B){lt(B)}}async function re(){f.value=!0;try{const B=u.value.globalViewSettings||{};u.value.themeMode=B.theme==="dark"?"dark":"light",u.value.language||(u.value.language="zh-CN");const t=JSON.stringify(u.value);await He.saveReaderSettings(t),await Ye({readerSettingsJson:t}),nt("排版设置已保存，新打开的阅读器会立即使用")}catch(B){lt(B)}finally{f.value=!1}}async function ge(){await Et({title:"恢复默认排版",content:"将字号、行距、页边距、字体等恢复为默认值。",positiveText:"恢复"})&&(u.value={version:1,language:"zh-CN",themeMode:"light",globalViewSettings:{...nn}},await re())}function ue(B,t){C[B]&&clearTimeout(C[B]),C[B]=setTimeout(()=>{Ye(t)},260)}function G(B){Ye({appTheme:B}),nt(`已切换主题：${ht[B]?.label??B}`)}async function H(B){const t=F.value?.files?.[0];if(F.value.value="",!!t)try{const d=await So(t),ae=await He.setDefaultCover(d);if(!ae.ok)throw new Error(ae.error||"设置失败");nt(`缺省封面已保存，将用于 ${ae.applied} 本无封面书籍`),await on(!0),A.value=Date.now()}catch(d){lt(d)}}const J=ne(()=>S.value.defaultCoverPath?`/api/defaultcover?t=${A.value}`:""),{job:O,jobPct:R,startJob:Q,clearJob:ie}=Fo(()=>{nt(O.value?.message||"任务完成"),Ro(100)});async function V(B){if(!O.value?.running&&!(B==="purge"&&!await Et({title:"清理失效记录",content:"只移除文件已不存在的书架记录，不删除任何文件。确定继续吗？",positiveText:"开始清理"})))try{O.value=B==="covers"?await He.rebuildCovers():B==="purge"?await He.purgeMissing():await He.repairMetadata(),nt(B==="covers"?"已开始重建封面":B==="purge"?"已开始清理失效记录":"已开始补齐元数据"),Q(O.value)}catch(t){lt(t)}}async function Z(){if(await Et({title:"清理旧版 JSON 备份",content:"旧版 books/configs/appsettings JSON 已全部迁移到 SQLite。删除后不可恢复；不会删除原书文件、封面或当前数据库。确定删除吗？",positiveText:"删除备份"}))try{const t=await He.cleanupLegacy();if(!t.ok)throw new Error(t.error||"清理失败");nt(`已删除 ${t.count} 个旧版文件（${ko(Number(t.message||0))}）`)}catch(t){lt(t)}}function ce(){const B=Be.appInfo?.dataDir;B&&He.fsOpen(B+"\\logs")}function Te(){const B=Be.appInfo?.dataDir;B&&He.fsOpen(B)}return kn(async()=>{b.value=!0,await Promise.all([on(),zo(),To(),E()]),b.value=!1}),Cn(()=>{ie();for(const B of Object.values(C))clearTimeout(B)}),(B,t)=>(i(),w("div",Oa,[k(No,{title:"设置",subtitle:"外观、阅读排版、书库与媒体偏好"}),k(c(Aa),{value:r.value,"onUpdate:value":t[31]||(t[31]=d=>r.value=d),type:"line",animated:"",class:"settings-tabs"},{default:se(()=>[k(c(mt),{name:"appearance",tab:"外观"},{default:se(()=>[n("div",Na,[n("section",Ha,[n("div",Wa,[n("h2",null,[k(c(Da),{size:15}),t[32]||(t[32]=de("界面主题",-1))]),t[33]||(t[33]=n("span",null,"5 套主题，立即生效",-1))]),n("div",Ua,[(i(!0),w(ve,null,xo(c(yo),d=>(i(),w("button",{key:d,class:tn(["theme-card",{active:S.value.appTheme===d}]),onClick:ae=>G(d)},[n("span",{class:"theme-swatch",style:we({background:`linear-gradient(135deg, ${c(ht)[d].panel}, ${c(ht)[d].accent})`})},null,4),n("span",Ka,pe(c(ht)[d].label),1),S.value.appTheme===d?(i(),w("span",Ja,"●")):pt("",!0)],10,ja))),128))])]),n("section",Xa,[n("div",Ga,[n("h2",null,[k(c(Fa),{size:15}),t[34]||(t[34]=de("书架显示",-1))])]),n("div",qa,[t[35]||(t[35]=n("div",{class:"setting-label"},[n("strong",null,"显示封面"),n("span",null,"关闭后书架使用渐变书脊占位")],-1)),k(c(Ue),{value:S.value.showCovers,"onUpdate:value":t[0]||(t[0]=d=>c(Ye)({showCovers:d}))},null,8,["value"])]),n("div",Ya,[t[36]||(t[36]=n("div",{class:"setting-label"},[n("strong",null,"默认排序"),n("span",null,"书架打开时使用的排序方式")],-1)),k(c(We),{value:S.value.sortMode,style:{width:"170px"},options:[{label:"最近阅读",value:"recent"},{label:"导入时间",value:"added"},{label:"书名",value:"title"},{label:"作者",value:"author"},{label:"文件大小",value:"size"},{label:"格式",value:"format"}],"onUpdate:value":t[1]||(t[1]=d=>c(Ye)({sortMode:d}))},null,8,["value"])]),n("div",Qa,[t[37]||(t[37]=n("div",{class:"setting-label"},[n("strong",null,"封面宽度"),n("span",null,"控制书架每列的书封大小")],-1)),n("div",Za,[k(c(ot),{value:S.value.gridSize,min:110,max:260,step:4,style:{width:"200px"},"onUpdate:value":t[2]||(t[2]=d=>{S.value.gridSize=d,ue("grid",{gridSize:d})})},null,8,["value"]),n("b",null,pe(S.value.gridSize)+"px",1)])]),n("div",er,[t[38]||(t[38]=n("div",{class:"setting-label"},[n("strong",null,"无封面时显示缺省封面"),n("span",null,"EPUB / PDF / MOBI / AZW3 没有提取到封面时使用")],-1)),k(c(Ue),{value:S.value.useDefaultCover,"onUpdate:value":t[3]||(t[3]=d=>c(Ye)({useDefaultCover:d}))},null,8,["value"])])]),n("section",tr,[n("div",nr,[n("h2",null,[k(c(ln),{size:15}),t[39]||(t[39]=de("缺省封面",-1))]),S.value.defaultCoverPath?(i(),w("span",or,"已设置")):pt("",!0)]),n("div",ar,[n("div",{class:tn(["cover-preview",{empty:!S.value.defaultCoverPath}])},[S.value.defaultCoverPath?(i(),w("img",{key:0,src:J.value,alt:""},null,8,rr)):(i(),w("span",lr,"未设置"))],2),n("div",ir,[k(c(Ie),{onClick:t[4]||(t[4]=d=>F.value?.click())},{icon:se(()=>[k(c(ln),{size:15})]),default:se(()=>[t[40]||(t[40]=de("选择图片…",-1))]),_:1}),t[41]||(t[41]=n("p",null,"用于无提取封面的书；TXT / Markdown 永远使用渐变占位。",-1)),n("input",{ref_key:"coverInput",ref:F,type:"file",accept:"image/png,image/jpeg,image/webp",hidden:"",onChange:H},null,544)])])])])]),_:1}),k(c(mt),{name:"reading",tab:"阅读排版"},{default:se(()=>[n("div",sr,[k(c(da),{type:"info",bordered:!1,class:"settings-alert"},{default:se(()=>[...t[42]||(t[42]=[de(" 以下设置写入 readest 的 ",-1),n("code",null,"globalViewSettings",-1),de("，新打开的阅读器会立即应用；已打开的阅读器可在其侧栏中单独调整。 ",-1)])]),_:1}),n("section",dr,[n("div",ur,[n("h2",null,[k(c(Ea),{size:15}),t[43]||(t[43]=de("字体",-1))])]),n("div",cr,[n("label",fr,[t[44]||(t[44]=n("span",null,"中文字体",-1)),k(c(We),{value:p("defaultCJKFont"),options:M.value,filterable:"","onUpdate:value":t[5]||(t[5]=d=>x("defaultCJKFont",d))},null,8,["value","options"])]),n("label",br,[t[45]||(t[45]=n("span",null,"西文字体",-1)),k(c(We),{value:p("defaultFont"),options:I,"onUpdate:value":t[6]||(t[6]=d=>x("defaultFont",d))},null,8,["value"])]),n("label",vr,[t[46]||(t[46]=n("span",null,"衬线字体名",-1)),k(c(We),{value:p("serifFont"),options:M.value,filterable:"","onUpdate:value":t[7]||(t[7]=d=>x("serifFont",d))},null,8,["value","options"])]),n("label",hr,[t[47]||(t[47]=n("span",null,"无衬线字体名",-1)),k(c(We),{value:p("sansSerifFont"),options:M.value,filterable:"","onUpdate:value":t[8]||(t[8]=d=>x("sansSerifFont",d))},null,8,["value","options"])]),n("label",pr,[t[48]||(t[48]=n("span",null,"等宽字体名",-1)),k(c(We),{value:p("monospaceFont"),options:M.value,filterable:"","onUpdate:value":t[9]||(t[9]=d=>x("monospaceFont",d))},null,8,["value","options"])]),n("label",gr,[t[49]||(t[49]=n("span",null,"字号",-1)),n("div",mr,[k(c(ot),{value:Number(p("defaultFontSize")),min:12,max:40,step:1,style:{width:"150px"},"onUpdate:value":t[10]||(t[10]=d=>x("defaultFontSize",d))},null,8,["value"]),n("b",null,pe(p("defaultFontSize"))+"px",1)])]),n("label",xr,[t[50]||(t[50]=n("span",null,"字重",-1)),k(c(We),{value:Number(p("fontWeight")),options:[{label:"300 细",value:300},{label:"400 常规",value:400},{label:"500 中等",value:500},{label:"600 半粗",value:600},{label:"700 粗体",value:700}],"onUpdate:value":t[11]||(t[11]=d=>x("fontWeight",d))},null,8,["value"])]),n("label",yr,[t[51]||(t[51]=n("span",null,"行距",-1)),n("div",wr,[k(c(ot),{value:Number(p("lineHeight")),min:1,max:3,step:.05,style:{width:"150px"},"onUpdate:value":t[12]||(t[12]=d=>x("lineHeight",String(d)))},null,8,["value"]),n("b",null,pe(p("lineHeight")),1)])])])]),n("section",Cr,[n("div",Sr,[n("h2",null,[k(c(wo),{size:15}),t[52]||(t[52]=de("版式与主题",-1))])]),n("div",kr,[n("label",Rr,[t[53]||(t[53]=n("span",null,"阅读主题",-1)),k(c(We),{value:p("theme"),options:L,"onUpdate:value":t[13]||(t[13]=d=>x("theme",d))},null,8,["value"])]),n("label",zr,[t[54]||(t[54]=n("span",null,"翻页方式",-1)),k(c(We),{value:_.value,options:j,"onUpdate:value":U},null,8,["value"])]),n("label",Tr,[t[55]||(t[55]=n("span",null,"两端对齐",-1)),k(c(Ue),{value:!!p("fullJustification"),"onUpdate:value":t[14]||(t[14]=d=>x("fullJustification",d))},null,8,["value"])]),n("label",$r,[t[56]||(t[56]=n("span",null,"自动断字",-1)),k(c(Ue),{value:!!p("hyphenation"),"onUpdate:value":t[15]||(t[15]=d=>x("hyphenation",d))},null,8,["value"])]),n("label",Pr,[t[57]||(t[57]=n("span",null,"段间距",-1)),n("div",Br,[k(c(ot),{value:Number(p("paragraphMargin")),min:0,max:3,step:.1,style:{width:"150px"},"onUpdate:value":t[16]||(t[16]=d=>x("paragraphMargin",d))},null,8,["value"]),n("b",null,pe(p("paragraphMargin")),1)])]),n("label",Ir,[t[58]||(t[58]=n("span",null,"首行缩进",-1)),n("div",_r,[k(c(ot),{value:Number(p("textIndent")),min:0,max:4,step:.5,style:{width:"150px"},"onUpdate:value":t[17]||(t[17]=d=>x("textIndent",d))},null,8,["value"]),n("b",null,pe(p("textIndent"))+"em",1)])])]),n("div",Vr,[n("label",Mr,[t[59]||(t[59]=n("span",null,"上边距",-1)),k(c(gt),{value:Number(p("marginTopPx")),min:0,max:200,"onUpdate:value":t[18]||(t[18]=d=>x("marginTopPx",d??0))},null,8,["value"])]),n("label",Ar,[t[60]||(t[60]=n("span",null,"下边距",-1)),k(c(gt),{value:Number(p("marginBottomPx")),min:0,max:200,"onUpdate:value":t[19]||(t[19]=d=>x("marginBottomPx",d??0))},null,8,["value"])]),n("label",Fr,[t[61]||(t[61]=n("span",null,"左边距",-1)),k(c(gt),{value:Number(p("marginLeftPx")),min:0,max:200,"onUpdate:value":t[20]||(t[20]=d=>x("marginLeftPx",d??0))},null,8,["value"])]),n("label",Dr,[t[62]||(t[62]=n("span",null,"右边距",-1)),k(c(gt),{value:Number(p("marginRightPx")),min:0,max:200,"onUpdate:value":t[21]||(t[21]=d=>x("marginRightPx",d??0))},null,8,["value"])])]),n("div",Lr,[n("label",Er,[t[63]||(t[63]=n("span",null,"显示页眉",-1)),k(c(Ue),{value:!!p("showHeader"),"onUpdate:value":t[22]||(t[22]=d=>x("showHeader",d))},null,8,["value"])]),n("label",Or,[t[64]||(t[64]=n("span",null,"显示页脚 / 页码",-1)),k(c(Ue),{value:!!p("showPageNumber"),"onUpdate:value":t[23]||(t[23]=d=>x("showPageNumber",d))},null,8,["value"])]),n("label",Nr,[t[65]||(t[65]=n("span",null,"翻页动画",-1)),k(c(Ue),{value:!!p("animated"),"onUpdate:value":t[24]||(t[24]=d=>x("animated",d))},null,8,["value"])]),n("label",Hr,[t[66]||(t[66]=n("span",null,"朗读语速",-1)),n("div",Wr,[k(c(ot),{value:Number(p("ttsRate")??1.3),min:.5,max:2.5,step:.1,style:{width:"150px"},"onUpdate:value":t[25]||(t[25]=d=>x("ttsRate",d))},null,8,["value"]),n("b",null,pe(Number(p("ttsRate")??1.3).toFixed(1))+"×",1)])])]),n("div",Ur,[k(c(Ie),{onClick:ge},{icon:se(()=>[k(c(La),{size:15})]),default:se(()=>[t[67]||(t[67]=de("恢复默认",-1))]),_:1}),k(c(Ie),{type:"primary",loading:f.value,onClick:re},{icon:se(()=>[k(c(Eo),{size:15})]),default:se(()=>[t[68]||(t[68]=de("保存排版设置",-1))]),_:1},8,["loading"])])])])]),_:1}),k(c(mt),{name:"library",tab:"书库与数据"},{default:se(()=>[n("div",jr,[n("section",Kr,[n("div",Jr,[n("h2",null,[k(c(Do),{size:15}),t[69]||(t[69]=de("SQLite 数据",-1))]),t[70]||(t[70]=n("span",null,"原生 AOT 实测可用",-1))]),n("div",Xr,[n("div",Gr,[t[71]||(t[71]=n("strong",null,"数据目录",-1)),n("span",qr,pe(c(Be).appInfo?.dataDir),1)]),n("div",Yr,[k(c(Ie),{size:"small",onClick:Te},{icon:se(()=>[k(c(sn),{size:14})]),default:se(()=>[t[72]||(t[72]=de("打开",-1))]),_:1}),k(c(Ie),{size:"small",onClick:ce},{icon:se(()=>[k(c(yn),{size:14})]),default:se(()=>[t[73]||(t[73]=de("日志",-1))]),_:1})])]),t[76]||(t[76]=n("p",{class:"setting-note"},[de("书库、进度、笔记、设置、播放列表保存在 "),n("code",null,"moonaot.db"),de("；封面/缩略图/导入副本位于同目录。旧的 "),n("code",null,"%LOCALAPPDATA%\\MoonAot"),de(" JSON 已迁移并保留作为备份，可在确认无误后删除。")],-1)),n("div",Qr,[t[75]||(t[75]=n("div",{class:"setting-label"},[n("strong",null,"清理旧版 JSON 备份"),n("span",null,"删除 %LOCALAPPDATA%\\MoonAot\\data 下已迁移的 JSON（原书/封面不受影响）")],-1)),k(c(Ie),{size:"small",type:"error",ghost:"",onClick:Z},{default:se(()=>[...t[74]||(t[74]=[de("清理备份",-1)])]),_:1})])]),n("section",Zr,[n("div",el,[n("h2",null,[k(c(Ho),{size:15}),t[77]||(t[77]=de("缓存维护",-1))])]),n("div",tl,[t[79]||(t[79]=n("div",{class:"maintain-info"},[n("strong",null,"重建封面"),n("p",null,"重新提取 EPUB / MOBI 封面；PDF 用 PDFium 渲染第一页作为封面（与 calibre / Kavita 一致），替换旧的占位图。")],-1)),k(c(Ie),{disabled:!!c(O)?.running,onClick:t[26]||(t[26]=d=>V("covers"))},{default:se(()=>[...t[78]||(t[78]=[de("重建封面",-1)])]),_:1},8,["disabled"])]),n("div",nl,[t[81]||(t[81]=n("div",{class:"maintain-info"},[n("strong",null,"补齐书籍元数据"),n("p",null,"从 EPUB / MOBI / PDF 重新读取作者、出版社、简介，只填空字段。")],-1)),k(c(Ie),{disabled:!!c(O)?.running,onClick:t[27]||(t[27]=d=>V("metadata"))},{default:se(()=>[...t[80]||(t[80]=[de("补齐元数据",-1)])]),_:1},8,["disabled"])]),n("div",ol,[t[83]||(t[83]=n("div",{class:"maintain-info"},[n("strong",null,"清理失效记录"),n("p",null,"仅移除文件已不存在的记录，不删除原文件。")],-1)),k(c(Ie),{disabled:!!c(O)?.running,type:"error",ghost:"",onClick:t[28]||(t[28]=d=>V("purge"))},{default:se(()=>[...t[82]||(t[82]=[de("清理失效",-1)])]),_:1},8,["disabled"])]),c(O)?(i(),w("div",al,[n("div",rl,[n("span",null,pe(c(O).running?"任务进行中…":"任务完成"),1),n("span",null,pe(c(O).done)+" / "+pe(c(O).total),1)]),k(c(Lo),{type:"line",percentage:c(R),"show-indicator":!1,height:6},null,8,["percentage"]),c(O).message?(i(),w("p",ll,pe(c(O).message),1)):pt("",!0)])):pt("",!0)]),n("section",il,[n("div",sl,[n("h2",null,[k(c(Co),{size:15}),t[84]||(t[84]=de("导入与刷新",-1))])]),n("div",dl,[t[85]||(t[85]=n("div",{class:"setting-label"},[n("strong",null,"阅读器进度自动刷新书架"),n("span",null,"阅读时书架上的进度与最近阅读会同步更新")],-1)),k(c(Ue),{value:S.value.autoRefreshLibrary,"onUpdate:value":t[29]||(t[29]=d=>c(Ye)({autoRefreshLibrary:d}))},null,8,["value"])]),n("div",ul,[t[86]||(t[86]=n("div",{class:"setting-label"},[n("strong",null,"导入时提取封面"),n("span",null,"单本导入时立即生成封面缩略图；批量导入按需生成")],-1)),k(c(Ue),{value:S.value.importCovers,"onUpdate:value":t[30]||(t[30]=d=>c(Ye)({importCovers:d}))},null,8,["value"])])])])]),_:1}),k(c(mt),{name:"about",tab:"关于"},{default:se(()=>[n("div",cl,[n("section",fl,[t[96]||(t[96]=n("div",{class:"about-brand"},[n("div",{class:"brand-mark big"},"☾"),n("div",null,[n("h2",null,"静读天下 · MoonAot"),n("p",null,"WebView2 + NativeAOT 本地阅读器 · SQLite 持久化")])],-1)),n("div",bl,[n("div",null,[t[87]||(t[87]=n("span",null,"程序版本",-1)),n("b",null,pe(c(Be).appInfo?.version||"-"),1)]),n("div",null,[t[88]||(t[88]=n("span",null,"WebView2",-1)),n("b",null,pe(c(Be).appInfo?.webViewVersion||"未检测到"),1)]),n("div",null,[t[89]||(t[89]=n("span",null,"运行时",-1)),n("b",null,pe(c(Be).appInfo?.isAot?"NativeAOT":"JIT / 开发模式"),1)]),n("div",null,[t[90]||(t[90]=n("span",null,"操作系统",-1)),n("b",null,pe(c(Be).appInfo?.os||"-"),1)]),n("div",null,[t[91]||(t[91]=n("span",null,"藏书数量",-1)),n("b",null,pe((c(Be).appInfo?.bookCount??0).toLocaleString())+" 本",1)]),n("div",null,[t[92]||(t[92]=n("span",null,"数据目录",-1)),n("b",vl,pe(c(Be).appInfo?.dataDir||"-"),1)])]),n("div",hl,[k(c(Ie),{onClick:Te},{icon:se(()=>[k(c(sn),{size:15})]),default:se(()=>[t[93]||(t[93]=de("打开数据目录",-1))]),_:1}),k(c(Ie),{onClick:ce},{icon:se(()=>[k(c(yn),{size:15})]),default:se(()=>[t[94]||(t[94]=de("打开日志",-1))]),_:1})]),n("div",pl,[k(c(Oo),{size:15}),t[95]||(t[95]=n("p",null,"本程序完全离线运行。阅读器由 readest/foliate-js 驱动，书库、笔记、设置与播放列表使用本地 SQLite 单文件数据库，便于 NativeAOT 单文件发布。",-1))])])])]),_:1})]),_:1},8,["value"])]))}});export{Rl as default};
