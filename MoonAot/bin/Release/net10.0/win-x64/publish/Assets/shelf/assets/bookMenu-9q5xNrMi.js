import{b as ee,I as fe,aa as $e,l as s,j as i,q as A,S as ce,h as ot,ab as T,n as x,ac as H,ad as Be,ae as le,af as pe,ag as at,r as F,ah as Ee,ai as ye,e as we,aj as rt,ak as Te,w as ke,i as Me,al as nt,f,am as st,an as ie,ao as it,ap as lt,aq as dt,ar as g,as as ue,at as E,au as L,av as G,aw as Re,u as he,ax as ct,ay as ut,az as ht,aA as De,aB as vt,aC as Q,aD as ft,aE as mt,aF as ze,m as n,F as Z,aG as gt,aH as bt,aI as pt,aJ as yt,x as $,aK as wt,aL as kt,aM as Ct,g as Ce,t as ne,z as re,y as h,B as O,k as me,M as oe,G as se,v as S,H as ae,A as K,C as N,E as te,aN as ge,aO as Fe,aP as Pe,O as D,Q as J,aQ as $t,aR as zt,aS as St,aT as Ie,D as V,a2 as xt,Z as Oe,a1 as be,T as Bt,aU as Et}from"./index-XnYm16LD.js";import{C as Tt}from"./check-ByWvUp_7.js";import{H as de}from"./heart-DUXQ8X_W.js";import{u as Se,I as Mt}from"./Input-BGWWdYeq.js";import{f as xe,I as Rt,F as He}from"./image-plus-BD9M5qum.js";import{u as Dt,S as Ft,I as Pt}from"./save-DGdl-tZE.js";import{T as Ae}from"./trash-2-B2w4EWRM.js";const It=["onMouseenter","onMouseleave","onMousedown"],Ot={key:1,role:"none"};var Ht=ee({name:"NDrawerContent",inheritAttrs:!1,props:{blockScroll:Boolean,show:{type:Boolean,default:void 0},displayDirective:{type:String,required:!0},placement:{type:String,required:!0},contentClass:String,contentStyle:[Object,String],nativeScrollbar:{type:Boolean,required:!0},scrollbarProps:Object,trapFocus:{type:Boolean,default:!0},autoFocus:{type:Boolean,default:!0},showMask:{type:[Boolean,String],required:!0},maxWidth:Number,maxHeight:Number,minWidth:Number,minHeight:Number,resizable:Boolean,onClickoutside:Function,onAfterLeave:Function,onAfterEnter:Function,onEsc:Function},setup(e){const a=F(!!e.show),t=F(null),l=Ee(ye);let o=0,w="",p=null;const k=F(!1),c=F(!1),m=f(()=>e.placement==="top"||e.placement==="bottom"),{mergedClsPrefixRef:b,mergedRtlRef:y}=we(e),M=rt("Drawer",y,b),I=v,P=u=>{c.value=!0,o=m.value?u.clientY:u.clientX,w=document.body.style.cursor,document.body.style.cursor=m.value?"ns-resize":"ew-resize",document.body.addEventListener("mousemove",_),document.body.addEventListener("mouseleave",I),document.body.addEventListener("mouseup",v)},W=()=>{p!==null&&(window.clearTimeout(p),p=null),c.value?k.value=!0:p=window.setTimeout(()=>{k.value=!0},300)},j=()=>{p!==null&&(window.clearTimeout(p),p=null),k.value=!1},{doUpdateHeight:X,doUpdateWidth:q}=l,U=u=>{const{maxWidth:r}=e;if(r&&u>r)return r;const{minWidth:d}=e;return d&&u<d?d:u},Y=u=>{const{maxHeight:r}=e;if(r&&u>r)return r;const{minHeight:d}=e;return d&&u<d?d:u};function _(u){if(c.value)if(m.value){let r=t.value?.offsetHeight||0;const d=o-u.clientY;r+=e.placement==="bottom"?d:-d,r=Y(r),X(r),o=u.clientY}else{let r=t.value?.offsetWidth||0;const d=o-u.clientX;r+=e.placement==="right"?d:-d,r=U(r),q(r),o=u.clientX}}function v(){c.value&&(o=0,c.value=!1,document.body.style.cursor=w,document.body.removeEventListener("mousemove",_),document.body.removeEventListener("mouseup",v),document.body.removeEventListener("mouseleave",I))}Te(()=>{e.show&&(a.value=!0)}),ke(()=>e.show,u=>{u||v()}),Me(()=>{v()});const z=f(()=>{const{show:u}=e,r=[[$e,u]];return e.showMask||r.push([st,e.onClickoutside,void 0,{capture:!0}]),r});function B(){a.value=!1,e.onAfterLeave?.()}return nt(f(()=>e.blockScroll&&a.value)),ie(it,t),ie(lt,null),ie(dt,null),{bodyRef:t,rtlEnabled:M,mergedClsPrefix:l.mergedClsPrefixRef,isMounted:l.isMountedRef,mergedTheme:l.mergedThemeRef,displayed:a,transitionName:f(()=>({right:"slide-in-from-right-transition",left:"slide-in-from-left-transition",top:"slide-in-from-top-transition",bottom:"slide-in-from-bottom-transition"})[e.placement]),handleAfterLeave:B,bodyDirectives:z,handleMousedownResizeTrigger:P,handleMouseenterResizeTrigger:W,handleMouseleaveResizeTrigger:j,isDragging:c,isHoverOnResizeTrigger:k}},render(){const{$slots:e,mergedClsPrefix:a}=this;return this.displayDirective==="show"||this.displayed||this.show?fe((s(),i("div",Ot,[(s(),A(at,{disabled:!this.showMask||!this.trapFocus,active:this.show,autoFocus:this.autoFocus,onEsc:this.onEsc},{default:()=>(s(),A(ce,{name:this.transitionName,appear:this.isMounted,onAfterEnter:this.onAfterEnter,onAfterLeave:this.handleAfterLeave},{default:()=>fe(ot("div",le(this.$attrs,{role:"dialog",ref:"bodyRef","aria-modal":"true",class:[`${a}-drawer`,this.rtlEnabled&&`${a}-drawer--rtl`,`${a}-drawer--${this.placement}-placement`,this.isDragging&&`${a}-drawer--unselectable`,this.nativeScrollbar&&`${a}-drawer--native-scrollbar`]}),[this.resizable?(s(),i("div",{key:2,class:T([`${a}-drawer__resize-trigger`,(this.isDragging||this.isHoverOnResizeTrigger)&&`${a}-drawer__resize-trigger--hover`]),onMouseenter:this.handleMouseenterResizeTrigger,onMouseleave:this.handleMouseleaveResizeTrigger,onMousedown:this.handleMousedownResizeTrigger},null,42,It)):null,this.nativeScrollbar?(s(),i("div",{key:3,class:T([`${a}-drawer-content-wrapper`,this.contentClass]),style:x(this.contentStyle),role:"none"},[H(()=>e.default?.())],6)):(s(),A(Be,le({key:4},this.scrollbarProps,{contentStyle:this.contentStyle,contentClass:[`${a}-drawer-content-wrapper`,this.contentClass],theme:this.mergedTheme.peers.Scrollbar,themeOverrides:this.mergedTheme.peerOverrides.Scrollbar}),pe(e),1040,["contentStyle","contentClass","theme","themeOverrides"]))]),this.bodyDirectives)},1032,["name","appear","onAfterEnter","onAfterLeave"]))},1032,["disabled","active","autoFocus","onEsc"]))])),[[$e,this.displayDirective==="if"||this.displayed||this.show]]):null}});const{cubicBezierEaseIn:At,cubicBezierEaseOut:Lt}=ue;function Wt({duration:e="0.3s",leaveDuration:a="0.2s",name:t="slide-in-from-bottom"}={}){return[g(`&.${t}-transition-leave-active`,{transition:`transform ${a} ${At}`}),g(`&.${t}-transition-enter-active`,{transition:`transform ${e} ${Lt}`}),g(`&.${t}-transition-enter-to`,{transform:"translateY(0)"}),g(`&.${t}-transition-enter-from`,{transform:"translateY(100%)"}),g(`&.${t}-transition-leave-from`,{transform:"translateY(0)"}),g(`&.${t}-transition-leave-to`,{transform:"translateY(100%)"})]}const{cubicBezierEaseIn:Nt,cubicBezierEaseOut:jt}=ue;function Ut({duration:e="0.3s",leaveDuration:a="0.2s",name:t="slide-in-from-left"}={}){return[g(`&.${t}-transition-leave-active`,{transition:`transform ${a} ${Nt}`}),g(`&.${t}-transition-enter-active`,{transition:`transform ${e} ${jt}`}),g(`&.${t}-transition-enter-to`,{transform:"translateX(0)"}),g(`&.${t}-transition-enter-from`,{transform:"translateX(-100%)"}),g(`&.${t}-transition-leave-from`,{transform:"translateX(0)"}),g(`&.${t}-transition-leave-to`,{transform:"translateX(-100%)"})]}const{cubicBezierEaseIn:_t,cubicBezierEaseOut:Vt}=ue;function Xt({duration:e="0.3s",leaveDuration:a="0.2s",name:t="slide-in-from-right"}={}){return[g(`&.${t}-transition-leave-active`,{transition:`transform ${a} ${_t}`}),g(`&.${t}-transition-enter-active`,{transition:`transform ${e} ${Vt}`}),g(`&.${t}-transition-enter-to`,{transform:"translateX(0)"}),g(`&.${t}-transition-enter-from`,{transform:"translateX(100%)"}),g(`&.${t}-transition-leave-from`,{transform:"translateX(0)"}),g(`&.${t}-transition-leave-to`,{transform:"translateX(100%)"})]}const{cubicBezierEaseIn:Yt,cubicBezierEaseOut:Kt}=ue;function qt({duration:e="0.3s",leaveDuration:a="0.2s",name:t="slide-in-from-top"}={}){return[g(`&.${t}-transition-leave-active`,{transition:`transform ${a} ${Yt}`}),g(`&.${t}-transition-enter-active`,{transition:`transform ${e} ${Kt}`}),g(`&.${t}-transition-enter-to`,{transform:"translateY(0)"}),g(`&.${t}-transition-enter-from`,{transform:"translateY(-100%)"}),g(`&.${t}-transition-leave-from`,{transform:"translateY(0)"}),g(`&.${t}-transition-leave-to`,{transform:"translateY(-100%)"})]}var Gt=g([E("drawer",`
 word-break: break-word;
 line-height: var(--n-line-height);
 position: absolute;
 pointer-events: all;
 box-shadow: var(--n-box-shadow);
 transition:
 background-color .3s var(--n-bezier),
 color .3s var(--n-bezier);
 background-color: var(--n-color);
 color: var(--n-text-color);
 box-sizing: border-box;
 `,[Xt(),Ut(),qt(),Wt(),L("unselectable",`
 user-select: none; 
 -webkit-user-select: none;
 `),L("native-scrollbar",[E("drawer-content-wrapper",`
 overflow: auto;
 height: 100%;
 `)]),G("resize-trigger",`
 position: absolute;
 background-color: #0000;
 transition: background-color .3s var(--n-bezier);
 `,[L("hover",`
 background-color: var(--n-resize-trigger-color-hover);
 `)]),E("drawer-content-wrapper",`
 box-sizing: border-box;
 `),E("drawer-content",`
 height: 100%;
 display: flex;
 flex-direction: column;
 `,[L("native-scrollbar",[E("drawer-body-content-wrapper",`
 height: 100%;
 overflow: auto;
 `)]),E("drawer-body",`
 flex: 1 0 0;
 overflow: hidden;
 `),E("drawer-body-content-wrapper",`
 box-sizing: border-box;
 padding: var(--n-body-padding);
 `),E("drawer-header",`
 font-weight: var(--n-title-font-weight);
 line-height: 1;
 font-size: var(--n-title-font-size);
 color: var(--n-title-text-color);
 padding: var(--n-header-padding);
 transition: border .3s var(--n-bezier);
 border-bottom: 1px solid var(--n-divider-color);
 border-bottom: var(--n-header-border-bottom);
 display: flex;
 justify-content: space-between;
 align-items: center;
 `,[G("main",`
 flex: 1;
 `),G("close",`
 margin-left: 6px;
 transition:
 background-color .3s var(--n-bezier),
 color .3s var(--n-bezier);
 `)]),E("drawer-footer",`
 display: flex;
 justify-content: flex-end;
 border-top: var(--n-footer-border-top);
 transition: border .3s var(--n-bezier);
 padding: var(--n-footer-padding);
 `)]),L("right-placement",`
 top: 0;
 bottom: 0;
 right: 0;
 border-top-left-radius: var(--n-border-radius);
 border-bottom-left-radius: var(--n-border-radius);
 `,[G("resize-trigger",`
 width: 3px;
 height: 100%;
 top: 0;
 left: 0;
 transform: translateX(-1.5px);
 cursor: ew-resize;
 `)]),L("left-placement",`
 top: 0;
 bottom: 0;
 left: 0;
 border-top-right-radius: var(--n-border-radius);
 border-bottom-right-radius: var(--n-border-radius);
 `,[G("resize-trigger",`
 width: 3px;
 height: 100%;
 top: 0;
 right: 0;
 transform: translateX(1.5px);
 cursor: ew-resize;
 `)]),L("top-placement",`
 top: 0;
 left: 0;
 right: 0;
 border-bottom-left-radius: var(--n-border-radius);
 border-bottom-right-radius: var(--n-border-radius);
 `,[G("resize-trigger",`
 width: 100%;
 height: 3px;
 bottom: 0;
 left: 0;
 transform: translateY(1.5px);
 cursor: ns-resize;
 `)]),L("bottom-placement",`
 left: 0;
 bottom: 0;
 right: 0;
 border-top-left-radius: var(--n-border-radius);
 border-top-right-radius: var(--n-border-radius);
 `,[G("resize-trigger",`
 width: 100%;
 height: 3px;
 top: 0;
 left: 0;
 transform: translateY(-1.5px);
 cursor: ns-resize;
 `)])]),g("body",[g(">",[E("drawer-container",`
 position: fixed;
 `)])]),E("drawer-container",`
 position: relative;
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 pointer-events: none;
 `,[g("> *",`
 pointer-events: all;
 `)]),E("drawer-mask",`
 background-color: rgba(0, 0, 0, .3);
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 `,[L("invisible",`
 background-color: rgba(0, 0, 0, 0)
 `),Re({enterDuration:"0.2s",leaveDuration:"0.2s",enterCubicBezier:"var(--n-bezier-in)",leaveCubicBezier:"var(--n-bezier-out)"})])]);const Qt=["onClick"],Jt={...he.props,show:Boolean,width:[Number,String],height:[Number,String],placement:{type:String,default:"right"},maskClosable:{type:Boolean,default:!0},showMask:{type:[Boolean,String],default:!0},to:[String,Object],displayDirective:{type:String,default:"if"},nativeScrollbar:{type:Boolean,default:!0},zIndex:Number,onMaskClick:Function,scrollbarProps:Object,contentClass:String,contentStyle:[Object,String],trapFocus:{type:Boolean,default:!0},onEsc:Function,autoFocus:{type:Boolean,default:!0},closeOnEsc:{type:Boolean,default:!0},blockScroll:{type:Boolean,default:!0},maxWidth:Number,maxHeight:Number,minWidth:Number,minHeight:Number,resizable:Boolean,defaultWidth:{type:[Number,String],default:251},defaultHeight:{type:[Number,String],default:251},onUpdateWidth:[Function,Array],onUpdateHeight:[Function,Array],"onUpdate:width":[Function,Array],"onUpdate:height":[Function,Array],"onUpdate:show":[Function,Array],onUpdateShow:[Function,Array],onAfterEnter:Function,onAfterLeave:Function,drawerStyle:[String,Object],drawerClass:String,target:null,onShow:Function,onHide:Function};var Zt=ee({name:"Drawer",inheritAttrs:!1,props:Jt,setup(e){const{mergedClsPrefixRef:a,namespaceRef:t,inlineThemeDisabled:l}=we(e),o=ut(),w=he("Drawer","-drawer",Gt,mt,e,a),p=F(e.defaultWidth),k=F(e.defaultHeight),c=Se(ze(e,"width"),p),m=Se(ze(e,"height"),k),b=f(()=>{const{placement:v}=e;return v==="top"||v==="bottom"?"":xe(c.value)}),y=f(()=>{const{placement:v}=e;return v==="left"||v==="right"?"":xe(m.value)}),M=v=>{const{onUpdateWidth:z,"onUpdate:width":B}=e;z&&Q(z,v),B&&Q(B,v),p.value=v},I=v=>{const{onUpdateHeight:z,"onUpdate:width":B}=e;z&&Q(z,v),B&&Q(B,v),k.value=v},P=f(()=>[{width:b.value,height:y.value},e.drawerStyle||""]);function W(v){const{onMaskClick:z,maskClosable:B}=e;B&&U(!1),z&&z(v)}function j(v){W(v)}const X=ht();function q(v){e.onEsc?.(),e.show&&e.closeOnEsc&&vt(v)&&(X.value||U(!1))}function U(v){const{onHide:z,onUpdateShow:B,"onUpdate:show":u}=e;B&&Q(B,v),u&&Q(u,v),z&&!v&&Q(z,v)}ie(ye,{isMountedRef:o,mergedThemeRef:w,mergedClsPrefixRef:a,doUpdateShow:U,doUpdateHeight:I,doUpdateWidth:M});const Y=f(()=>{const{common:{cubicBezierEaseInOut:v,cubicBezierEaseIn:z,cubicBezierEaseOut:B},self:{color:u,textColor:r,boxShadow:d,lineHeight:C,headerPadding:R,footerPadding:ve,borderRadius:We,bodyPadding:Ne,titleFontSize:je,titleTextColor:Ue,titleFontWeight:_e,headerBorderBottom:Ve,footerBorderTop:Xe,closeIconColor:Ye,closeIconColorHover:Ke,closeIconColorPressed:qe,closeColorHover:Ge,closeColorPressed:Qe,closeIconSize:Je,closeSize:Ze,closeBorderRadius:et,resizableTriggerColorHover:tt}}=w.value;return{"--n-line-height":C,"--n-color":u,"--n-border-radius":We,"--n-text-color":r,"--n-box-shadow":d,"--n-bezier":v,"--n-bezier-out":B,"--n-bezier-in":z,"--n-header-padding":R,"--n-body-padding":Ne,"--n-footer-padding":ve,"--n-title-text-color":Ue,"--n-title-font-size":je,"--n-title-font-weight":_e,"--n-header-border-bottom":Ve,"--n-footer-border-top":Xe,"--n-close-icon-color":Ye,"--n-close-icon-color-hover":Ke,"--n-close-icon-color-pressed":qe,"--n-close-size":Ze,"--n-close-color-hover":Ge,"--n-close-color-pressed":Qe,"--n-close-icon-size":Je,"--n-close-border-radius":et,"--n-resize-trigger-color-hover":tt}}),_=l?De("drawer",void 0,Y,e):void 0;return{mergedClsPrefix:a,namespace:t,mergedBodyStyle:P,handleOutsideClick:j,handleMaskClick:W,handleEsc:q,mergedTheme:w,cssVars:l?void 0:Y,themeClass:_?.themeClass,onRender:_?.onRender,isMounted:o}},render(){const{mergedClsPrefix:e}=this;return s(),A(ct,{to:this.to,show:this.show},{default:()=>(this.onRender?.(),fe((s(),i("div",{class:T([`${e}-drawer-container`,this.namespace,this.themeClass]),style:x(this.cssVars),role:"none"},[this.showMask?(s(),A(ce,{key:0,name:"fade-in-transition",appear:this.isMounted},{default:()=>this.show?(s(),i("div",{key:1,"aria-hidden":!0,class:T([`${e}-drawer-mask`,this.showMask==="transparent"&&`${e}-drawer-mask--invisible`]),onClick:this.handleMaskClick},null,10,Qt)):null},1032,["appear"])):H(()=>null),(s(),A(Ht,le(this.$attrs,{class:[this.drawerClass,this.$attrs.class],style:[this.mergedBodyStyle,this.$attrs.style],blockScroll:this.blockScroll,contentStyle:this.contentStyle,contentClass:this.contentClass,placement:this.placement,scrollbarProps:this.scrollbarProps,show:this.show,displayDirective:this.displayDirective,nativeScrollbar:this.nativeScrollbar,onAfterEnter:this.onAfterEnter,onAfterLeave:this.onAfterLeave,trapFocus:this.trapFocus,autoFocus:this.autoFocus,resizable:this.resizable,maxHeight:this.maxHeight,minHeight:this.minHeight,maxWidth:this.maxWidth,minWidth:this.minWidth,showMask:this.showMask,onEsc:this.handleEsc,onClickoutside:this.handleOutsideClick}),pe(this.$slots),1040,["class","style","blockScroll","contentStyle","contentClass","placement","scrollbarProps","show","displayDirective","nativeScrollbar","onAfterEnter","onAfterLeave","trapFocus","autoFocus","resizable","maxHeight","minHeight","maxWidth","minWidth","showMask","onEsc","onClickoutside"]))],6)),[[ft,{zIndex:this.zIndex,enabled:this.show}]]))},1032,["to","show"])}});const eo={title:String,headerClass:String,headerStyle:[Object,String],footerClass:String,footerStyle:[Object,String],bodyClass:String,bodyStyle:[Object,String],bodyContentClass:String,bodyContentStyle:[Object,String],nativeScrollbar:{type:Boolean,default:!0},scrollbarProps:Object,closable:Boolean};var to=ee({name:"DrawerContent",props:eo,slots:Object,setup(){const e=Ee(ye,null);e||bt("drawer-content","`n-drawer-content` must be placed inside `n-drawer`.");const{doUpdateShow:a}=e;function t(){a(!1)}return{handleCloseClick:t,mergedTheme:e.mergedThemeRef,mergedClsPrefix:e.mergedClsPrefixRef}},render(){const{title:e,mergedClsPrefix:a,nativeScrollbar:t,mergedTheme:l,bodyClass:o,bodyStyle:w,bodyContentClass:p,bodyContentStyle:k,headerClass:c,headerStyle:m,footerClass:b,footerStyle:y,scrollbarProps:M,closable:I,$slots:P}=this;return s(),i("div",{role:"none",class:T([`${a}-drawer-content`,t&&`${a}-drawer-content--native-scrollbar`])},[P.header||e||I?(s(),i("div",{key:0,class:T([`${a}-drawer-header`,c]),style:x(m),role:"none"},[n("div",{class:T(`${a}-drawer-header__main`),role:"heading","aria-level":"1"},[P.header!==void 0?(s(),i(Z,{key:0},[H(()=>P.header())],64)):(s(),i(Z,{key:1},[H(()=>e)],64))],2),H(()=>I&&(s(),A(gt,{onClick:this.handleCloseClick,clsPrefix:a,class:T(`${a}-drawer-header__close`),absolute:!0},null,8,["onClick","clsPrefix","class"])))],6)):H(()=>null),t?(s(),i("div",{key:2,class:T([`${a}-drawer-body`,o]),style:x(w),role:"none"},[n("div",{class:T([`${a}-drawer-body-content-wrapper`,p]),style:x(k),role:"none"},[H(()=>P.default?.())],6)],6)):(s(),A(Be,le({key:3,themeOverrides:l.peerOverrides.Scrollbar,theme:l.peers.Scrollbar},M,{class:`${a}-drawer-body`,contentClass:[`${a}-drawer-body-content-wrapper`,p],contentStyle:k}),pe(P),1040,["themeOverrides","theme","class","contentClass","contentStyle"])),P.footer?(s(),i("div",{key:4,class:T([`${a}-drawer-footer`,b]),style:x(y),role:"none"},[H(()=>P.footer())],6)):H(()=>null)],2)}}),oo=g([g("@keyframes spin-rotate",`
 from {
 transform: rotate(0);
 }
 to {
 transform: rotate(360deg);
 }
 `),E("spin-container",`
 position: relative;
 `,[E("spin-body",`
 position: absolute;
 top: 50%;
 left: 50%;
 transform: translateX(-50%) translateY(-50%);
 `,[Re()])]),E("spin-body",`
 display: inline-flex;
 align-items: center;
 justify-content: center;
 flex-direction: column;
 `),E("spin",`
 display: inline-flex;
 height: var(--n-size);
 width: var(--n-size);
 font-size: var(--n-size);
 color: var(--n-color);
 `,[L("rotate",`
 animation: spin-rotate 2s linear infinite;
 `)]),E("spin-description",`
 display: inline-block;
 font-size: var(--n-font-size);
 color: var(--n-text-color);
 transition: color .3s var(--n-bezier);
 margin-top: 8px;
 `),E("spin-content",`
 opacity: 1;
 transition: opacity .3s var(--n-bezier);
 pointer-events: all;
 `,[L("spinning",`
 user-select: none;
 -webkit-user-select: none;
 pointer-events: none;
 opacity: var(--n-opacity-spinning);
 `)])]);const ao={small:20,medium:18,large:16},ro={...he.props,contentClass:String,contentStyle:[Object,String],description:String,size:{type:[String,Number],default:"medium"},show:{type:Boolean,default:!0},rotate:{type:Boolean,default:!0},spinning:{type:Boolean,validator:()=>!0,default:void 0},delay:Number,...pt,strokeWidth:Number};var no=ee({name:"Spin",props:ro,slots:Object,setup(e){const{mergedClsPrefixRef:a,inlineThemeDisabled:t}=we(e),l=he("Spin","-spin",oo,wt,e,a),o=f(()=>{const{size:c}=e,{common:{cubicBezierEaseInOut:m},self:b}=l.value,{opacitySpinning:y,color:M,textColor:I}=b;return{"--n-bezier":m,"--n-opacity-spinning":y,"--n-size":typeof c=="number"?kt(c):b[Ct("size",c)],"--n-color":M,"--n-text-color":I}}),w=t?De("spin",f(()=>{const{size:c}=e;return typeof c=="number"?String(c):c[0]}),o,e):void 0,p=Dt(e,["spinning","show"]),k=F(!1);return Te(c=>{let m;if(p.value){const{delay:b}=e;if(b){m=window.setTimeout(()=>{k.value=!0},b),c(()=>{clearTimeout(m)});return}}k.value=p.value}),{mergedClsPrefix:a,active:k,mergedStrokeWidth:f(()=>{const{strokeWidth:c}=e;if(c!==void 0)return c;const{size:m}=e;return ao[typeof m=="number"?"medium":m]}),cssVars:t?void 0:o,themeClass:w?.themeClass,onRender:w?.onRender}},render(){const{$slots:e,mergedClsPrefix:a,description:t}=this,l=e.icon&&this.rotate,o=(t||e.description)&&(s(),i("div",{class:T(`${a}-spin-description`)},[H(()=>t||e.description?.())],2)),w=e.icon?(s(),i("div",{key:1,class:T([`${a}-spin-body`,this.themeClass])},[n("div",{class:T([`${a}-spin`,l&&`${a}-spin--rotate`]),style:x(e.default?"":this.cssVars)},[H(()=>e.icon())],6),H(()=>o)],2)):(s(),i("div",{key:2,class:T([`${a}-spin-body`,this.themeClass])},[(s(),A(yt,{clsPrefix:a,style:x(e.default?"":this.cssVars),stroke:this.stroke,"stroke-width":this.mergedStrokeWidth,radius:this.radius,scale:this.scale,class:T(`${a}-spin`)},null,8,["clsPrefix","style","stroke","stroke-width","radius","scale","class"])),H(()=>o)],2));return this.onRender?.(),e.default?(s(),i("div",{key:3,class:T([`${a}-spin-container`,this.themeClass]),style:x(this.cssVars)},[n("div",{class:T([`${a}-spin-content`,this.active&&`${a}-spin-content--spinning`,this.contentClass]),style:x(this.contentStyle)},[H(()=>e.default?.())],6),$(ce,{name:"fade-in-transition"},{default:()=>this.active?w:null},1024)],6)):w}});/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Le=Ce("CopyIcon",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const so=Ce("EllipsisIcon",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"19",cy:"12",r:"1",key:"1wjl8i"}],["circle",{cx:"5",cy:"12",r:"1",key:"1pcz8c"}]]);/**
 * @license lucide-vue-next v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const io=Ce("TriangleAlertIcon",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]),lo=["draggable"],co=["src"],uo={key:1,class:"group-tile-ph"},ho={key:0,class:"group-tile group-tile-more"},vo=["src"],fo=["src"],mo={class:"ph-format"},go={class:"ph-title"},bo={key:2,class:"fav-mark",title:"已收藏"},po={key:3,class:"miss-mark",title:"文件缺失"},yo={key:4,class:"cover-actions"},wo={key:5,class:"cover-progress"},ko={key:6,class:"pct-badge"},Co={class:"book-meta"},$o=["title"],zo={class:"book-row"},So={key:0,class:"group-hint"},xo={class:"fmt-chip"},Bo={class:"book-bar"},aa=ee({__name:"BookCard",props:{item:{},width:{},selectable:{type:Boolean},selected:{type:Boolean},reorderable:{type:Boolean},dragging:{type:Boolean},dropBefore:{type:Boolean}},emits:["open","menu","favorite","toggleSelect","dragStart","dragEnd","dropOn"],setup(e,{emit:a}){const t=e,l=a;function o(d){if(!t.reorderable||t.selectable){d.preventDefault();return}try{d.dataTransfer?.setData("text/plain",t.item.hash),d.dataTransfer&&(d.dataTransfer.effectAllowed="move")}catch{}l("dragStart",t.item)}function w(d){!t.reorderable||t.selectable||(d.preventDefault(),d.dataTransfer&&(d.dataTransfer.dropEffect="move"))}function p(d){!t.reorderable||t.selectable||(d.preventDefault(),d.stopPropagation(),l("dropOn",t.item))}const k=F(!1),c=F(!1),m=F(!1),b=f(()=>Pe(t.item.format)),y=f(()=>!!t.item.isGroup),M=f(()=>t.item.groupCount??t.item.groupItems?.length??0),I=f(()=>t.item.groupItems??[]),P=f(()=>I.value.slice(0,9)),W=f(()=>Math.max(0,M.value-9)),j=f(()=>{const d=Math.min(M.value,9);return d<=1?1:d<=4?2:3}),X=f(()=>Math.ceil(Math.min(M.value,9)/j.value)),q=f(()=>({gridTemplateColumns:`repeat(${j.value}, 1fr)`,gridTemplateRows:`repeat(${X.value}, 1fr)`})),U=f(()=>Math.max(0,j.value*X.value-P.value.length-(W.value>0?1:0))),Y=f(()=>oe.settings.showCovers&&t.item.hasCover),_=f(()=>b.value&&!t.item.hasCover&&oe.settings.useDefaultCover&&!!oe.settings.defaultCoverPath),v=f(()=>se.thumb(t.item)),z=f(()=>ge(t.item.progress)),B=f(()=>Fe(t.item.hash||t.item.title));function u(){k.value=!0,m.value=!0}async function r(d){d.stopPropagation();try{t.item.favorite=await N.flipFavorite(t.item.hash,t.item.favorite),l("favorite",t.item)}catch(C){te(C)}}return(d,C)=>(s(),i("article",{class:re(["book-card",{"select-mode":e.selectable,"is-selected":e.selectable&&e.selected,"is-dragging":e.dragging,"drop-before":e.dropBefore,reorderable:e.reorderable&&!e.selectable}]),style:x({width:e.width+"px"}),draggable:!!e.reorderable&&!e.selectable,onDragstart:o,onDragend:C[3]||(C[3]=R=>l("dragEnd")),onDragover:w,onDrop:p,onClick:C[4]||(C[4]=R=>e.selectable?l("toggleSelect",e.item):l("open",e.item)),onContextmenu:C[5]||(C[5]=ne(R=>l("menu",e.item,R),["prevent"]))},[e.selectable&&!y.value?(s(),i("div",{key:0,class:re(["sel-check",{on:e.selected}])},[$(h(Tt),{size:13,"stroke-width":3})],2)):O("",!0),n("div",{class:re(["cover",{"group-cover":y.value}]),style:x({height:Math.round(e.width*1.5)+"px"})},[y.value?(s(),i("div",{key:0,class:"group-tiles",style:x(q.value)},[(s(!0),i(Z,null,me(P.value,(R,ve)=>(s(),i("div",{key:R.hash+"-"+ve,class:"group-tile"},[R.hasCover&&h(oe).settings.showCovers?(s(),i("img",{key:0,src:h(se).thumb(R),loading:"lazy",decoding:"async",alt:""},null,8,co)):(s(),i("div",uo,[n("span",null,S(h(ae)(R.format)),1),n("small",null,S(R.title),1)]))]))),128)),(s(!0),i(Z,null,me(U.value,R=>(s(),i("div",{key:"e"+R,class:"group-tile group-tile-empty"}))),128)),W.value>0?(s(),i("div",ho,"+"+S(W.value),1)):O("",!0)],4)):(s(),i(Z,{key:1},[Y.value&&!k.value?(s(),i("img",{key:0,class:re(["cover-img",{loaded:m.value}]),src:v.value,loading:"lazy",decoding:"async",alt:"",onLoad:C[0]||(C[0]=R=>m.value=!0),onError:u},null,42,vo)):_.value&&!c.value?(s(),i("img",{key:1,class:"cover-img cover-default",src:h(se).defaultCover(),loading:"lazy",decoding:"async",alt:"",onError:C[1]||(C[1]=R=>c.value=!0)},null,40,fo)):(s(),i("div",{key:2,class:"cov-ph",style:x(B.value)},[n("span",mo,S(h(ae)(e.item.format)),1),n("strong",go,S(e.item.title||"未命名"),1),C[6]||(C[6]=n("i",{class:"ph-spine"},null,-1))],4))],64)),e.item.favorite&&!y.value&&!e.selectable?(s(),i("div",bo,[$(h(de),{size:13,fill:"currentColor"})])):O("",!0),e.item.missing&&!y.value&&!e.selectable?(s(),i("div",po,[$(h(io),{size:12}),C[7]||(C[7]=K(" 文件缺失",-1))])):O("",!0),e.selectable?O("",!0):(s(),i("div",yo,[y.value?O("",!0):(s(),i("button",{key:0,class:"cover-btn",title:"收藏",onClick:ne(r,["stop"])},[$(h(de),{size:14,fill:e.item.favorite?"currentColor":"none"},null,8,["fill"])])),n("button",{class:"cover-btn",title:"更多",onClick:C[2]||(C[2]=ne(R=>l("menu",e.item,R),["stop"]))},[$(h(so),{size:15})])])),z.value>0&&!y.value&&!e.selectable?(s(),i("div",wo,[n("i",{style:x({width:z.value+"%"})},null,4)])):O("",!0),z.value>0&&!y.value&&!e.selectable?(s(),i("div",ko,S(z.value)+"%",1)):O("",!0)],6),n("div",Co,[n("div",{class:"book-title",title:e.item.title},S(e.item.title||"未命名"),9,$o),n("div",zo,[y.value?(s(),i("span",So,S(M.value)+" 册 · 合集",1)):O("",!0),n("span",xo,S(y.value?"合集":h(ae)(e.item.format)),1)]),n("div",Bo,[n("i",{style:x({width:z.value+"%"})},null,4)])])],46,lo))}}),Eo={key:0,class:"detail-loading"},To={key:1,class:"detail"},Mo={class:"detail-cover-wrap"},Ro={class:"detail-cover"},Do=["src"],Fo={class:"ph-format"},Po={class:"ph-title"},Io={class:"detail-cover-side"},Oo={class:"detail-badges"},Ho={class:"fmt-chip"},Ao={key:0,class:"warn-chip"},Lo={key:1,class:"ok-chip"},Wo={class:"detail-progress-row"},No={class:"book-bar big"},jo={class:"field"},Uo={class:"detail-grid"},_o={class:"wide"},Vo=["title"],Xo={class:"detail-path-actions"},Yo={class:"detail-actions"},ra=ee({__name:"BookDetail",props:{show:{type:Boolean},item:{}},emits:["update:show","changed","deleted"],setup(e,{emit:a}){const t=e,l=a,o=F(null),w=F(!1),p=F(!1),k=F(""),c=F(null),m=F(0),b=f(()=>o.value?Pe(o.value.format):!1),y=F(!1),M=f(()=>!!o.value&&o.value.hasCover&&!y.value),I=f(()=>!!o.value&&!o.value.hasCover&&b.value&&oe.settings.useDefaultCover&&!!oe.settings.defaultCoverPath),P=f(()=>Fe(o.value?.hash||"")),W=f(()=>o.value?`${se.thumb(o.value)}&d=${m.value}`:"");async function j(){if(t.item){w.value=!0,o.value=null;try{o.value=await N.detail(t.item.hash),y.value=!1,k.value=o.value.title}catch(u){te(u),l("update:show",!1)}finally{w.value=!1}}}ke(()=>[t.show,t.item?.hash],()=>{t.show&&j()});async function X(){if(!o.value)return;const u=k.value.trim();if(!u){V("书名不能为空","warning");return}p.value=!0;try{await N.updateBook(o.value.hash,{title:u}),o.value.title=u,V("已保存"),l("changed")}catch(r){te(r)}finally{p.value=!1}}async function q(){if(o.value)try{o.value.favorite=await N.flipFavorite(o.value.hash,o.value.favorite),V(o.value.favorite?"已加入收藏":"已取消收藏"),l("changed")}catch(u){te(u)}}function U(){c.value?.click()}async function Y(u){const r=u.target,d=r.files?.[0];if(r.value="",!(!d||!o.value))try{const C=await xt(d);await N.updateBook(o.value.hash,{coverDataUrl:C}),o.value.hasCover=!0,y.value=!1,m.value++,V("封面已更换"),l("changed")}catch(C){te(C)}}async function _(){if(!(!o.value||!await Oe({title:"从书架移除",content:`确定移除《${o.value.title}》吗？${o.value.sourcePath?"原文件不会被删除。":"这本书是导入副本，将从程序数据目录删除。"}阅读进度与笔记也会一并移除。`,positiveText:"移除"})||!o.value))try{await N.deleteBook(o.value.hash),l("deleted",o.value.hash),l("update:show",!1),V("已从书架移除")}catch(r){te(r)}}function v(){o.value&&(l("update:show",!1),be.openBook(o.value.hash))}function z(){o.value&&be.reveal(o.value.filePath)}async function B(){if(o.value)try{await navigator.clipboard.writeText(o.value.filePath),V("路径已复制")}catch{V("复制失败","error")}}return(u,r)=>(s(),A(h(Zt),{show:e.show,width:440,placement:"right","onUpdate:show":r[2]||(r[2]=d=>l("update:show",d))},{default:D(()=>[$(h(to),{title:"书籍详情",closable:""},{default:D(()=>[w.value?(s(),i("div",Eo,[$(h(no),{size:"medium"})])):o.value?(s(),i("div",To,[n("div",Mo,[n("div",Ro,[M.value||I.value?(s(),i("img",{key:0,src:M.value?W.value:h(se).defaultCover(),alt:"",onError:r[0]||(r[0]=d=>y.value=!0)},null,40,Do)):(s(),i("div",{key:1,class:"cov-ph",style:x(P.value)},[n("span",Fo,S(h(ae)(o.value.format)),1),n("strong",Po,S(o.value.title),1),r[3]||(r[3]=n("i",{class:"ph-spine"},null,-1))],4))]),n("div",Io,[$(h(J),{size:"small",onClick:U},{icon:D(()=>[$(h(Rt))]),default:D(()=>[r[4]||(r[4]=K("更换封面",-1))]),_:1}),$(h(J),{size:"small",type:o.value.favorite?"primary":"default",onClick:q},{icon:D(()=>[$(h(de),{size:14})]),default:D(()=>[K(S(o.value.favorite?"已收藏":"收藏"),1)]),_:1},8,["type"]),n("input",{ref_key:"coverInput",ref:c,type:"file",accept:"image/png,image/jpeg,image/webp",hidden:"",onChange:Y},null,544),n("div",Oo,[n("span",Ho,S(h(ae)(o.value.format)),1),o.value.missing?(s(),i("span",Ao,"文件缺失")):O("",!0),o.value.finished?(s(),i("span",Lo,"已读")):O("",!0)])])]),n("div",Wo,[r[5]||(r[5]=n("span",null,"阅读进度",-1)),n("strong",null,S(h(ge)(o.value.progress))+"%",1)]),n("div",No,[n("i",{style:x({width:h(ge)(o.value.progress)+"%"})},null,4)]),n("div",jo,[r[6]||(r[6]=n("label",null,"书名",-1)),$(h(Mt),{value:k.value,"onUpdate:value":r[1]||(r[1]=d=>k.value=d),placeholder:"书名"},null,8,["value"])]),$(h(J),{block:"",loading:p.value,onClick:X},{icon:D(()=>[$(h(Ft),{size:15})]),default:D(()=>[r[7]||(r[7]=K("保存修改",-1))]),_:1},8,["loading"]),n("div",Uo,[n("div",null,[r[8]||(r[8]=n("span",null,"格式",-1)),n("b",null,S(h(ae)(o.value.format)),1)]),n("div",null,[r[9]||(r[9]=n("span",null,"大小",-1)),n("b",null,S(h($t)(o.value.fileSize)),1)]),n("div",null,[r[10]||(r[10]=n("span",null,"笔记",-1)),n("b",null,S(o.value.notes)+" 条",1)]),n("div",null,[r[11]||(r[11]=n("span",null,"阅读时长",-1)),n("b",null,S(Math.round(o.value.readingSeconds/60))+" 分钟",1)]),n("div",null,[r[12]||(r[12]=n("span",null,"导入时间",-1)),n("b",null,S(h(zt)(o.value.addedAt)),1)]),n("div",null,[r[13]||(r[13]=n("span",null,"最近阅读",-1)),n("b",null,S(h(St)(o.value.lastReadAt)),1)]),n("div",_o,[r[14]||(r[14]=n("span",null,"文件位置",-1)),n("b",{class:"path",title:o.value.filePath},S(o.value.filePath),9,Vo)])]),n("div",Xo,[$(h(J),{size:"small",onClick:z},{icon:D(()=>[$(h(He),{size:14})]),default:D(()=>[r[15]||(r[15]=K("在文件夹中显示",-1))]),_:1}),$(h(J),{size:"small",onClick:B},{icon:D(()=>[$(h(Le),{size:14})]),default:D(()=>[r[16]||(r[16]=K("复制路径",-1))]),_:1})]),n("div",Yo,[$(h(J),{type:"primary",size:"large",block:"",disabled:o.value.missing,onClick:v},{icon:D(()=>[$(h(Ie),{size:17})]),default:D(()=>[r[17]||(r[17]=K("开始阅读 ",-1))]),_:1},8,["disabled"]),$(h(J),{quaternary:"",type:"error",size:"small",onClick:_},{icon:D(()=>[$(h(Ae),{size:14})]),default:D(()=>[r[18]||(r[18]=K("从书架移除 ",-1))]),_:1})])])):O("",!0)]),_:1})]),_:1},8,["show"]))}}),Ko={key:0,class:"ctx-divider"},qo=["disabled","onClick"],na=ee({__name:"ContextMenu",props:{show:{type:Boolean},x:{},y:{},items:{}},emits:["select","close"],setup(e,{emit:a}){const t=e,l=a,o=f(()=>{const m=t.items.reduce((M,I)=>M+(I.divider?9:34),12),b=Math.min(Math.max(8,t.x),Math.max(8,window.innerWidth-216-10)),y=Math.min(Math.max(8,t.y),Math.max(8,window.innerHeight-m-10));return{left:b+"px",top:y+"px",width:"216px"}});function w(c){const m=c.target;m&&m.closest(".ctx-menu")||l("close")}function p(c){c.key==="Escape"&&l("close")}ke(()=>t.show,c=>{c?(setTimeout(()=>document.addEventListener("click",w,!0),0),document.addEventListener("keydown",p),window.addEventListener("blur",()=>l("close"),{once:!0})):(document.removeEventListener("click",w,!0),document.removeEventListener("keydown",p))}),Me(()=>{document.removeEventListener("click",w,!0),document.removeEventListener("keydown",p)});function k(c){c.disabled||(l("select",c.key),l("close"))}return(c,m)=>(s(),A(Bt,{to:"body"},[$(ce,{name:"ctx"},{default:D(()=>[e.show?(s(),i("div",{key:0,class:"ctx-menu",style:x(o.value),onContextmenu:m[0]||(m[0]=ne(()=>{},["prevent"]))},[(s(!0),i(Z,null,me(e.items,b=>(s(),i(Z,{key:b.key},[b.divider?(s(),i("div",Ko)):(s(),i("button",{key:1,class:re(["ctx-item",{danger:b.danger,disabled:b.disabled}]),disabled:b.disabled,onClick:ne(y=>k(b),["stop"])},[b.icon?(s(),A(Et(b.icon),{key:0,size:15})):O("",!0),n("span",null,S(b.label),1)],10,qo))],64))),128))],36)):O("",!0)]),_:1})]))}});function sa(e,a="d"){return[{key:"open",label:"打开阅读",icon:Ie,disabled:e.missing},{key:"detail",label:"书籍详情",icon:Pt},{key:"fav",label:e.favorite?"取消收藏":"加入收藏",icon:de},{key:"reveal",label:"在文件夹中显示",icon:He},{key:"copy",label:"复制文件路径",icon:Le},{key:a,label:"",divider:!0},{key:"delete",label:"从书架移除",icon:Ae,danger:!0}]}async function ia(e,a,t){switch(e){case"open":return t.open(a),!0;case"detail":return t.detail(a),!0;case"fav":return a.favorite=await N.flipFavorite(a.hash,a.favorite),t.favChanged(a),!0;case"reveal":{const l=await N.detail(a.hash);return be.reveal(l.filePath),!0}case"copy":{const l=await N.detail(a.hash);return await navigator.clipboard.writeText(l.filePath),V("路径已复制"),!0}case"delete":return await Oe({title:"从书架移除",content:t.deleteNote||`确定移除《${a.title}》吗？阅读进度与笔记会一并移除，原文件不会被删除。`,positiveText:"移除"})&&(await N.deleteBook(a.hash),V("已移除"),t.refresh()),!0;default:return!1}}export{aa as _,na as a,ra as b,sa as c,ia as h};
