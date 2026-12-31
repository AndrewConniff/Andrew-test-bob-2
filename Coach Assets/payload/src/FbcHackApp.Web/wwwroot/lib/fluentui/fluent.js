function N(t,e,r,o){var n=arguments.length,a=n<3?e:o===null?o=Object.getOwnPropertyDescriptor(e,r):o,i;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")a=Reflect.decorate(t,e,r,o);else for(var s=t.length-1;s>=0;s--)(i=t[s])&&(a=(n<3?i(a):n>3?i(e,r,a):i(e,r))||a);return n>3&&a&&Object.defineProperty(e,r,a),a}var re=class{constructor(e,r,o=!1){this.evaluate=e,this.policy=r,this.isVolatile=o}};var y;(function(t){t[t.needsArrayObservation=1101]="needsArrayObservation",t[t.onlySetDOMPolicyOnce=1201]="onlySetDOMPolicyOnce",t[t.bindingInnerHTMLRequiresTrustedTypes=1202]="bindingInnerHTMLRequiresTrustedTypes",t[t.twoWayBindingRequiresObservables=1203]="twoWayBindingRequiresObservables",t[t.hostBindingWithoutHost=1204]="hostBindingWithoutHost",t[t.unsupportedBindingBehavior=1205]="unsupportedBindingBehavior",t[t.directCallToHTMLTagNotAllowed=1206]="directCallToHTMLTagNotAllowed",t[t.onlySetTemplatePolicyOnce=1207]="onlySetTemplatePolicyOnce",t[t.cannotSetTemplatePolicyAfterCompilation=1208]="cannotSetTemplatePolicyAfterCompilation",t[t.blockedByDOMPolicy=1209]="blockedByDOMPolicy",t[t.invalidHydrationAttributeMarker=1210]="invalidHydrationAttributeMarker",t[t.duplicateRenderInstruction=1211]="duplicateRenderInstruction",t[t.missingElementDefinition=1401]="missingElementDefinition",t[t.noRegistrationForContext=1501]="noRegistrationForContext",t[t.noFactoryForResolver=1502]="noFactoryForResolver",t[t.invalidResolverStrategy=1503]="invalidResolverStrategy",t[t.cannotAutoregisterDependency=1504]="cannotAutoregisterDependency",t[t.cannotResolveKey=1505]="cannotResolveKey",t[t.cannotConstructNativeFunction=1506]="cannotConstructNativeFunction",t[t.cannotJITRegisterNonConstructor=1507]="cannotJITRegisterNonConstructor",t[t.cannotJITRegisterIntrinsic=1508]="cannotJITRegisterIntrinsic",t[t.cannotJITRegisterInterface=1509]="cannotJITRegisterInterface",t[t.invalidResolver=1510]="invalidResolver",t[t.invalidKey=1511]="invalidKey",t[t.noDefaultResolver=1512]="noDefaultResolver",t[t.cyclicDependency=1513]="cyclicDependency",t[t.connectUpdateRequiresController=1514]="connectUpdateRequiresController"})(y||(y={}));var G=t=>typeof t=="function",C=t=>typeof t=="string",Gr=()=>{};var Bl=Object.create(null),P={warn(t,e){},error(t,e){return new Error(`Error ${t}`)},addMessages(t){Object.assign(Bl,t)}};var Wr=Object.freeze([]);function be(){let t=new Map;return Object.freeze({register(e){return t.has(e.type)?!1:(t.set(e.type,e),!0)},getByType(e){return t.get(e)},getForInstance(e){if(e!=null)return t.get(e.constructor)}})}function dt(){let t=new WeakMap;return function(e){let r=t.get(e);if(r===void 0){let o=Reflect.getPrototypeOf(e);for(;r===void 0&&o!==null;)r=t.get(o),o=Reflect.getPrototypeOf(o);r=r===void 0?[]:r.slice(0),t.set(e,r)}return r}}function L(t){t.prototype.toJSON=Gr}var ut=class extends re{createObserver(){return this}bind(e){return this.evaluate(e.source,e.context)}};L(ut);function pt(t,e){return new ut(t,e)}var Be=class{constructor(e,r){this.sub1=void 0,this.sub2=void 0,this.spillover=void 0,this.subject=e,this.sub1=r}has(e){return this.spillover===void 0?this.sub1===e||this.sub2===e:this.spillover.indexOf(e)!==-1}subscribe(e){let r=this.spillover;if(r===void 0){if(this.has(e))return;if(this.sub1===void 0){this.sub1=e;return}if(this.sub2===void 0){this.sub2=e;return}this.spillover=[this.sub1,this.sub2,e],this.sub1=void 0,this.sub2=void 0}else r.indexOf(e)===-1&&r.push(e)}unsubscribe(e){let r=this.spillover;if(r===void 0)this.sub1===e?this.sub1=void 0:this.sub2===e&&(this.sub2=void 0);else{let o=r.indexOf(e);o!==-1&&r.splice(o,1)}}notify(e){let r=this.spillover,o=this.subject;if(r===void 0){let n=this.sub1,a=this.sub2;n!==void 0&&n.handleChange(o,e),a!==void 0&&a.handleChange(o,e)}else for(let n=0,a=r.length;n<a;++n)r[n].handleChange(o,e)}},Se=class{constructor(e){this.subscribers={},this.subjectSubscribers=null,this.subject=e}notify(e){var r,o;(r=this.subscribers[e])===null||r===void 0||r.notify(e),(o=this.subjectSubscribers)===null||o===void 0||o.notify(e)}subscribe(e,r){var o,n;let a;r?a=(o=this.subscribers[r])!==null&&o!==void 0?o:this.subscribers[r]=new Be(this.subject):a=(n=this.subjectSubscribers)!==null&&n!==void 0?n:this.subjectSubscribers=new Be(this.subject),a.subscribe(e)}unsubscribe(e,r){var o,n;r?(o=this.subscribers[r])===null||o===void 0||o.unsubscribe(e):(n=this.subjectSubscribers)===null||n===void 0||n.unsubscribe(e)}};var W=[],Jt=[],Sl=globalThis.requestAnimationFrame,Zt=!0;function kl(){if(Jt.length)throw Jt.shift()}function xl(t){try{t.call()}catch(e){if(Zt)Jt.push(e),setTimeout(kl,0);else throw W.length=0,e}}function Qt(){let e=0;for(;e<W.length;)if(xl(W[e]),e++,e>1024){for(let r=0,o=W.length-e;r<o;r++)W[r]=W[r+e];W.length-=e,e=0}W.length=0}function Vr(t){W.push(t),W.length<2&&(Zt?Sl(Qt):Qt())}var M=Object.freeze({enqueue:Vr,next:()=>new Promise(Vr),process:Qt,setMode:t=>Zt=t});var oe=Object.freeze({unknown:void 0,coupled:1}),S=(()=>{let t=M.enqueue,e=/(:|&&|\|\||if|\?\.)/,r=new WeakMap,o,n=u=>{throw P.error(y.needsArrayObservation)};function a(u){var c;let h=(c=u.$fastController)!==null&&c!==void 0?c:r.get(u);return h===void 0&&(Array.isArray(u)?h=n(u):r.set(u,h=new Se(u))),h}let i=dt();class s{constructor(c){this.name=c,this.field=`_${c}`,this.callback=`${c}Changed`}getValue(c){return o!==void 0&&o.watch(c,this.name),c[this.field]}setValue(c,h){let m=this.field,b=c[m];if(b!==h){c[m]=h;let k=c[this.callback];G(k)&&k.call(c,b,h),a(c).notify(this.name)}}}class d extends Be{constructor(c,h,m=!1){super(c,h),this.expression=c,this.isVolatileBinding=m,this.needsRefresh=!0,this.needsQueue=!0,this.isAsync=!0,this.first=this,this.last=null,this.propertySource=void 0,this.propertyName=void 0,this.notifier=void 0,this.next=void 0}setMode(c){this.isAsync=this.needsQueue=c}bind(c){let h=this.observe(c.source,c.context);return!c.isBound&&this.requiresUnbind(c)&&c.onUnbind(this),h}requiresUnbind(c){return c.sourceLifetime!==oe.coupled||this.first!==this.last||this.first.propertySource!==c.source}unbind(c){this.dispose()}observe(c,h){this.needsRefresh&&this.last!==null&&this.dispose();let m=o;o=this.needsRefresh?this:void 0,this.needsRefresh=this.isVolatileBinding;let b;try{b=this.expression(c,h)}finally{o=m}return b}disconnect(){this.dispose()}dispose(){if(this.last!==null){let c=this.first;for(;c!==void 0;)c.notifier.unsubscribe(this,c.propertyName),c=c.next;this.last=null,this.needsRefresh=this.needsQueue=this.isAsync}}watch(c,h){let m=this.last,b=a(c),k=m===null?this.first:{};if(k.propertySource=c,k.propertyName=h,k.notifier=b,b.subscribe(this,h),m!==null){if(!this.needsRefresh){let Y;o=void 0,Y=m.propertySource[m.propertyName],o=this,c===Y&&(this.needsRefresh=!0)}m.next=k}this.last=k}handleChange(){this.needsQueue?(this.needsQueue=!1,t(this)):this.isAsync||this.call()}call(){this.last!==null&&(this.needsQueue=this.isAsync,this.notify(this))}*records(){let c=this.first;for(;c!==void 0;)yield c,c=c.next}}return L(d),Object.freeze({setArrayObserverFactory(u){n=u},getNotifier:a,track(u,c){o&&o.watch(u,c)},trackVolatile(){o&&(o.needsRefresh=!0)},notify(u,c){a(u).notify(c)},defineProperty(u,c){C(c)&&(c=new s(c)),i(u).push(c),Reflect.defineProperty(u,c.name,{enumerable:!0,get(){return c.getValue(this)},set(h){c.setValue(this,h)}})},getAccessors:i,binding(u,c,h=this.isVolatileBinding(u)){return new d(u,c,h)},isVolatileBinding(u){return e.test(u.toString())}})})();function er(t,e){S.defineProperty(t,e)}var Xr=(()=>{let t=null;return{get(){return t},set(e){t=e}}})(),q=Object.freeze({default:{index:0,length:0,get event(){return q.getEvent()},eventDetail(){return this.event.detail},eventTarget(){return this.event.target}},getEvent(){return Xr.get()},setEvent(t){Xr.set(t)}});var tr=class extends re{createObserver(e){return S.binding(this.evaluate,e,this.isVolatile)}};function gt(t,e,r=S.isVolatileBinding(t)){return new tr(t,e,r)}var B=Object.freeze({none:0,attribute:1,booleanAttribute:2,property:3,content:4,tokenList:5,event:6});var yl=/^[\u0000-\u0020\u007F]+|[\u0000-\u0020\u007F]+$/g,Pl=/[\u0000-\u0020\u007F]+/g,Nl=/^(?:javascript|vbscript|data):/;function rr(t){return t.replace(yl,"")}function Fl(t){try{return decodeURIComponent(t)}catch{return t}}function wl(t){let e=rr(t);for(let r=0;r<3;++r){let o=Fl(e);if(o===e)break;e=rr(o)}return e=e.replace(Pl,"").toLowerCase(),Nl.test(e)}function Tl(t){let e=rr(t);return wl(e)?"":e}function J(t,e,r,o){return(n,a,i,...s)=>{i!=null&&(i=Tl(`${i}`)),o(n,a,i,...s)}}function p(t,e,r,o){throw P.error(y.blockedByDOMPolicy,{aspectName:r,tagName:t??"text"})}var Al={"a.href":J,"area.href":J,"embed.src":p,"form.action":J,"frame.src":J,"iframe.src":J,"iframe.srcdoc":p,"link.href":p,"object.data":p,"script.src":p,"script.text":p},Hl={"button.formaction":J,"input.formaction":J,"object.codebase":p},Cl={"button.formAction":J,"input.formAction":J,"object.codeBase":p,"script.innerText":p,"script.textContent":p,"style.innerText":p,"style.textContent":p};function Dl(t,e,r){var o;let n=e===B.attribute?Hl:e===B.property?Cl:void 0;if(n){let a=`${t}.${r}`;return(o=n[a])!==null&&o!==void 0?o:Al[a]}}var Ll={onabort:p,onauxclick:p,onbeforeinput:p,onbeforematch:p,onblur:p,oncancel:p,oncanplay:p,oncanplaythrough:p,onchange:p,onclick:p,onclose:p,oncontextlost:p,oncontextmenu:p,oncontextrestored:p,oncopy:p,oncuechange:p,oncut:p,ondblclick:p,ondrag:p,ondragend:p,ondragenter:p,ondragleave:p,ondragover:p,ondragstart:p,ondrop:p,ondurationchange:p,onemptied:p,onended:p,onerror:p,onfocus:p,onformdata:p,oninput:p,oninvalid:p,onkeydown:p,onkeypress:p,onkeyup:p,onload:p,onloadeddata:p,onloadedmetadata:p,onloadstart:p,onmousedown:p,onmouseenter:p,onmouseleave:p,onmousemove:p,onmouseout:p,onmouseover:p,onmouseup:p,onpaste:p,onpause:p,onplay:p,onplaying:p,onprogress:p,onratechange:p,onreset:p,onresize:p,onscroll:p,onsecuritypolicyviolation:p,onseeked:p,onseeking:p,onselect:p,onslotchange:p,onstalled:p,onsubmit:p,onsuspend:p,ontimeupdate:p,ontoggle:p,onvolumechange:p,onwaiting:p,onwebkitanimationend:p,onwebkitanimationiteration:p,onwebkitanimationstart:p,onwebkittransitionend:p,onwheel:p};function $l(t,e){if(t===B.property&&e==="innerHTML")return p;if(t===B.attribute||t===B.property||t===B.event)return Ll[e]}function Ur(t,e,r,o){var n;let a=(n=Dl((t??"").toLowerCase(),e,r))!==null&&n!==void 0?n:$l(e,r);return a?a(t,e,r,o):o}var Yr=t=>t,Ol=globalThis.trustedTypes?globalThis.trustedTypes.createPolicy("fast-html",{createHTML:Yr}):{createHTML:Yr},Kr=Object.freeze({createHTML(t){return Ol.createHTML(t)},protect:Ur}),or=Kr,Q=Object.freeze({get policy(){return or},setPolicy(t){if(or!==Kr)throw P.error(y.onlySetDOMPolicyOnce);or=t},setAttribute(t,e,r){r==null?t.removeAttribute(e):t.setAttribute(e,r)},setBooleanAttribute(t,e,r){r?t.setAttribute(e,""):t.removeAttribute(e)}});var nr="boolean",qr="reflect",ke=Object.freeze({locate:dt()}),Qr={toView(t){return t?"":null},fromView(t){return!!t}};function Jr(t){if(t==null)return null;let e=t*1;return isNaN(e)?null:e}var ar={toView(t){let e=Jr(t);return e&&e.toString()},fromView:Jr},Ie=class t{constructor(e,r,o=r.toLowerCase(),n=qr,a){this.guards=new Set,this.Owner=e,this.name=r,this.attribute=o,this.mode=n,this.converter=a,this.fieldName=`_${r}`,this.callbackName=`${r}Changed`,this.hasCallback=this.callbackName in e.prototype,n===nr&&a===void 0&&(this.converter=Qr)}setValue(e,r){let o=e[this.fieldName],n=this.converter;n!==void 0&&(r=n.fromView(r)),o!==r&&(e[this.fieldName]=r,this.tryReflectToAttribute(e),this.hasCallback&&e[this.callbackName](o,r),e.$fastController.notify(this.name))}getValue(e){return S.track(e,this.name),e[this.fieldName]}onAttributeChangedCallback(e,r){this.guards.has(e)||(this.guards.add(e),this.mode===nr?this.setValue(e,r!==null):this.setValue(e,r),this.guards.delete(e))}tryReflectToAttribute(e){let r=this.mode,o=this.guards;o.has(e)||r==="fromView"||M.enqueue(()=>{o.add(e);let n=e[this.fieldName];switch(r){case qr:{let a=this.converter;Q.setAttribute(e,this.attribute,a!==void 0?a.toView(n):n);break}case nr:Q.setBooleanAttribute(e,this.attribute,n);break}o.delete(e)})}static collect(e,...r){let o=[];r.push(ke.locate(e));for(let n=0,a=r.length;n<a;++n){let i=r[n];if(i!==void 0)for(let s=0,d=i.length;s<d;++s){let u=i[s];C(u)?o.push(new t(e,u)):o.push(new t(e,u.property,u.attribute,u.mode,u.converter))}}return o}};function F(t,e){let r;function o(n,a){arguments.length>1&&(r.property=a),ke.locate(n.constructor).push(r)}if(arguments.length>1){r={},o(t,e);return}return r=t===void 0?{}:t,o}var lr;function Zr(t){return t.reduce((e,r)=>(r instanceof $?e.push(...Zr(r.styles)):e.push(r),e),[])}var $=class t{get strategy(){return this._strategy===null&&(lr||t.setDefaultStrategy(t.supportsAdoptedStyleSheets?Il():Ml()),this.withStrategy(lr)),this._strategy}constructor(e){this.styles=e,this.targets=new WeakSet,this._strategy=null}addStylesTo(e){this.strategy.addStylesTo(e),this.targets.add(e)}removeStylesFrom(e){this.strategy.removeStylesFrom(e),this.targets.delete(e)}isAttachedTo(e){return this.targets.has(e)}withStrategy(e){return this._strategy=new e(Zr(this.styles)),this}static setDefaultStrategy(e){lr=e}static normalize(e){return e===void 0?void 0:Array.isArray(e)?new t(e):e instanceof t?e:new t([e])}};$.supportsAdoptedStyleSheets=Array.isArray(document.adoptedStyleSheets)&&"replace"in CSSStyleSheet.prototype;function Il(){let t=new Map;return class{constructor(r){this.sheets=r.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=t.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),t.set(o,n)),n})}addStylesTo(r){let o=r;o.adoptedStyleSheets=[...o.adoptedStyleSheets,...this.sheets]}removeStylesFrom(r){let o=r;o.adoptedStyleSheets=o.adoptedStyleSheets.filter(n=>this.sheets.indexOf(n)===-1)}}}var Rl=0;function Ml(){return class{constructor(e){this.styles=e,this.styleClass=`fast-${++Rl}`}addStylesTo(e){let r=e===document?document.body:e;for(let o=0;o<this.styles.length;o++){let n=document.createElement("style");n.innerHTML=this.styles[o],n.className=this.styleClass,r.append(n)}}removeStylesFrom(e){let r=e===document?document.body:e,o=r.querySelectorAll(`.${this.styleClass}`);for(let n=0,a=o.length;n<a;++n)r.removeChild(o[n])}}}var ir={define(t,e,r,o,n){o.define(t,e,r)}};var El={},eo=new WeakMap,cr=be(),ht=new WeakMap,to=new WeakMap,xe=Object.freeze({register(t){if(!cr.register(t))return!1;let e=oo(t.registry);return Object.prototype.hasOwnProperty.call(e,t.name)||S.defineProperty(e,t.name),e[t.name]=t.type,!0},getByType:cr.getByType,getForInstance:cr.getForInstance,whenRegistered:zl});function oo(t=customElements){if(t===customElements)return El;let e=eo.get(t);return e||(e={},eo.set(t,e)),e}function ro(t){return t===void 0?void 0:xe.getByType(t)}function zl(t,e=customElements){let r=oo(e);Object.prototype.hasOwnProperty.call(r,t)||S.defineProperty(r,t);let o=ro(r[t]);return o!==void 0?Promise.resolve(o):new Promise(n=>{let a=S.getNotifier(r),i={handleChange:()=>{let s=ro(r[t]);s!==void 0&&(a.unsubscribe(i,t),n(s))}};a.subscribe(i,t)})}function no(t,e){if(to.has(e))return!1;let r=ht.get(t),o=r===void 0;r===void 0&&(r=new Set,ht.set(t,r));let n=new WeakRef(e);return r.add(n),to.set(e,n),o}function ao(t,e){let r=ht.get(t);if(r!==void 0){ht.delete(t);for(let o of r){let n=o.deref();n!==void 0&&e(n)}}}var lo={mode:"open"},io={},co=new Set,mt=new WeakMap,ft=new WeakMap,ue=new WeakMap,so=new WeakMap,_l=new WeakMap;function jl(t){return G(t)}function Gl(t){return typeof t?.then=="function"}function uo(t,e){if(ft.delete(t),t.template===void 0&&e!==void 0&&(t.template=e),t.template!==void 0)return ue.delete(t),mt.delete(t),t.template}function sr(t,e=t.registry,r){if(!r?.length)return;let o=t,n=so.get(o);if(!n?.has(e)){n===void 0&&(n=new WeakSet,so.set(o,n)),n.add(e);for(let a of r)a(t)}}function vt(t){var e;return(e=_l.get(t))!==null&&e!==void 0?e:null}function dr(t){if(t.template!==void 0)return ue.delete(t),t.template;let e=ft.get(t);if(e)return e;let r=mt.get(t);if(!r)return;ue.delete(t);let o;try{o=r(t)}catch(n){throw ue.set(t,n),n}if(Gl(o)){let n=Promise.resolve(o).then(a=>uo(t,a)).catch(a=>{throw ft.delete(t),ue.set(t,a),a});return ft.set(t,n),n}return uo(t,o)}function Wl(t,e){let r=t;if(e===void 0){ue.delete(r);return}ue.set(r,e)}var E=class t{get isDefined(){return this.platformDefined}constructor(e,r=e.definition){var o;this.platformDefined=!1,C(r)&&(r={name:r}),this.type=e,this.name=r.name,this.registry=(o=r.registry)!==null&&o!==void 0?o:customElements,jl(r.template)?mt.set(this,r.template):this.template=r.template;let n=e.prototype,a=Ie.collect(e,r.attributes),i=new Array(a.length),s={},d={};for(let u=0,c=a.length;u<c;++u){let h=a[u];i[u]=h.attribute,s[h.name]=h,d[h.attribute]=h,S.defineProperty(n,h)}Reflect.defineProperty(e,"observedAttributes",{value:i,enumerable:!0}),this.attributes=a,this.propertyLookup=s,this.attributeLookup=d,this.shadowOptions=r.shadowOptions===void 0?lo:r.shadowOptions===null?void 0:Object.assign(Object.assign({},lo),r.shadowOptions),this.elementOptions=r.elementOptions===void 0?io:Object.assign(Object.assign({},io),r.elementOptions),this.styles=$.normalize(r.styles),this.schema=r.schema,xe.register(this)}define(e=this.registry,r){let o=this.type;if(!e.get(this.name)){if(sr(this,e,r),this.template===void 0&&mt.has(this))return Promise.resolve().then(()=>dr(this)).then(a=>{if(a!==void 0&&!e.get(this.name)){let i=this.platformDefined;this.platformDefined=!0,ir.define(this.name,o,this.elementOptions,e,i)}}).catch(a=>{Wl(this,a),S.notify(this,"template")}),this;let n=this.platformDefined;this.platformDefined=!0,ir.define(this.name,o,this.elementOptions,e,n)}return this}static compose(e,r){let o=co.has(e)||xe.getByType(e)?new t(class extends e{},r):new t(e,r);return Promise.resolve(o)}static registerBaseType(e){co.add(e)}};E.getByType=xe.getByType;E.getForInstance=xe.getForInstance;S.defineProperty(E.prototype,"template");var Vl={bubbles:!0,composed:!0,cancelable:!0},ur="isConnected",ho=new WeakMap,pr=Symbol("fast-late-attribute-observer");function bt(t){var e,r;return(r=(e=t.shadowRoot)!==null&&e!==void 0?e:ho.get(t))!==null&&r!==void 0?r:null}var po,O;(function(t){t[t.connecting=0]="connecting",t[t.connected=1]="connected",t[t.disconnecting=2]="disconnecting",t[t.disconnected=3]="disconnected"})(O||(O={}));var ne=class t{get isConnected(){return S.track(this,ur),this.stage===O.connected}get context(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.context)!==null&&r!==void 0?r:q.default}get isBound(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.isBound)!==null&&r!==void 0?r:!1}get sourceLifetime(){var e;return(e=this.view)===null||e===void 0?void 0:e.sourceLifetime}get template(){var e;if(this._template===null){let r=this.definition;this.source.resolveTemplate?this._template=this.source.resolveTemplate():r.template&&(this._template=(e=r.template)!==null&&e!==void 0?e:null)}return this._template}set template(e){this._template!==e&&(this._template=e,this.needsInitialization||this.renderTemplate(e))}get shadowOptions(){return this._shadowRootOptions}set shadowOptions(e){if(this._shadowRootOptions===void 0&&e!==void 0){this._shadowRootOptions=e;let r=this.source.shadowRoot;r?this.hasExistingShadowRoot=!0:(r=this.source.attachShadow(e),e.mode==="closed"&&ho.set(this.source,r))}}get mainStyles(){var e;if(this._mainStyles===null){let r=this.definition;this.source.resolveStyles?this._mainStyles=this.source.resolveStyles():r.styles&&(this._mainStyles=(e=r.styles)!==null&&e!==void 0?e:null)}return this._mainStyles}set mainStyles(e){this._mainStyles!==e&&(this._mainStyles!==null&&this.removeStyles(this._mainStyles),this._mainStyles=e,this.needsInitialization||this.addStyles(e))}constructor(e,r){this.boundObservables=null,this.needsInitialization=!0,this.hasExistingShadowRoot=!1,this.isPrerendered=new Promise(a=>{this._resolvePrerendered=a}),this.isHydrated=new Promise(a=>{this._resolveHydrated=a}),this._template=null,this.stage=O.disconnected,this.guardBehaviorConnection=!1,this.behaviors=null,this.behaviorsConnected=!1,this._mainStyles=null,this.$fastController=this,this.view=null,this._notifier=new Se(e),this.source=e,this.definition=r,this.shadowOptions=r.shadowOptions;let o=Reflect.getPrototypeOf(e),n=o===null?[]:S.getAccessors(o);if(n.length>0){let a=this.boundObservables=Object.create(null);for(let i=0,s=n.length;i<s;++i){let d=n[i].name,u=e[d];u!==void 0&&(delete e[d],a[d]=u)}Object.keys(a).length===0&&(this.boundObservables=null)}this.captureBoundObservables()}get subject(){return this._notifier.subject}notify(e){this._notifier.notify(e)}subscribe(e,r){this._notifier.subscribe(e,r)}unsubscribe(e,r){this._notifier.unsubscribe(e,r)}onUnbind(e){var r;(r=this.view)===null||r===void 0||r.onUnbind(e)}addBehavior(e){var r,o;let n=(r=this.behaviors)!==null&&r!==void 0?r:this.behaviors=new Map,a=(o=n.get(e))!==null&&o!==void 0?o:0;a===0?(n.set(e,1),e.addedCallback&&e.addedCallback(this),e.connectedCallback&&!this.guardBehaviorConnection&&(this.stage===O.connected||this.stage===O.connecting)&&e.connectedCallback(this)):n.set(e,a+1)}removeBehavior(e,r=!1){let o=this.behaviors;if(o===null)return;let n=o.get(e);n!==void 0&&(n===1||r?(o.delete(e),e.disconnectedCallback&&this.stage!==O.disconnected&&e.disconnectedCallback(this),e.removedCallback&&e.removedCallback(this)):o.set(e,n-1))}addStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=bt(o))!==null&&r!==void 0?r:this.source).append(e):e.isAttachedTo(o)||e.addStylesTo(o)}removeStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=bt(o))!==null&&r!==void 0?r:o).removeChild(e):e.isAttachedTo(o)&&e.removeStylesFrom(o)}connect(){this.stage===O.disconnected&&(this.stage=O.connecting,this.captureBoundObservables(),this.syncLateAttributes(),this.observeLateAttributes(),this.bindObservables(),this.connectBehaviors(),this.needsInitialization?(this.renderTemplate(this.template),this.addStyles(this.mainStyles),this.needsInitialization=!1):this.view!==null&&this.view.bind(this.source),this.stage=O.connected,S.notify(this,ur))}bindObservables(){if(this.boundObservables!==null){let e=this.source,r=this.boundObservables,o=Object.keys(r);for(let n=0,a=o.length;n<a;++n){let i=o[n];e[i]=r[i]}this.boundObservables=null}}captureBoundObservables(){let e=this.source,r=Object.getOwnPropertyNames(e),o=a=>{let i=Reflect.getPrototypeOf(e);for(;i!==null;){let s=Reflect.getOwnPropertyDescriptor(i,a);if(s?.get||s?.set)return!0;i=Reflect.getPrototypeOf(i)}return!1},n=this.boundObservables;for(let a=0,i=r.length;a<i;++a){let d=r[a];if(!o(d))continue;let u=e[d];if(u===void 0){delete e[d];continue}delete e[d],(n??(n=this.boundObservables=Object.create(null)))[d]=u}}syncLateAttributes(){let e=vt(this.definition);if(e!==null)for(let r of Object.keys(e))this.source.hasAttribute(r)&&this.onAttributeChangedCallback(r,null,this.source.getAttribute(r))}observeLateAttributes(){let e=vt(this.definition);if(e===null)return;let r=this.source;r[pr]===void 0&&(r[pr]=new MutationObserver(o=>{let n=r.$fastController,a=vt(n.definition);if(a!==null)for(let i=0,s=o.length;i<s;++i){let d=o[i].attributeName;d===null||a[d]===void 0||n.onAttributeChangedCallback(d,null,r.getAttribute(d))}}),r[pr].observe(r,{attributes:!0,attributeFilter:Object.keys(e)}))}connectBehaviors(){if(this.behaviorsConnected===!1){let e=this.behaviors;if(e!==null){this.guardBehaviorConnection=!0;for(let r of e.keys())r.connectedCallback&&r.connectedCallback(this);this.guardBehaviorConnection=!1}this.behaviorsConnected=!0}}disconnectBehaviors(){if(this.behaviorsConnected===!0){let e=this.behaviors;if(e!==null)for(let r of e.keys())r.disconnectedCallback&&r.disconnectedCallback(this);this.behaviorsConnected=!1}}disconnect(){this.stage===O.connected&&(this.stage=O.disconnecting,S.notify(this,ur),this.view!==null&&this.view.unbind(),this.disconnectBehaviors(),this.stage=O.disconnected)}onAttributeChangedCallback(e,r,o){let n=this.definition.attributeLookup[e];n!==void 0&&n.onAttributeChangedCallback(this.source,o)}emit(e,r,o){return this.stage===O.connected?this.source.dispatchEvent(new CustomEvent(e,Object.assign(Object.assign({detail:r},Vl),o))):!1}renderTemplate(e){var r;let o=this.source,n=(r=bt(o))!==null&&r!==void 0?r:o;if(this.view!==null)this.view.dispose(),this.view=null;else if((!this.needsInitialization||this.hasExistingShadowRoot)&&(!this.hasExistingShadowRoot||!this.needsInitialization))for(let a=n.firstChild;a!==null;a=n.firstChild)n.removeChild(a);if(e){let a=this.hasExistingShadowRoot&&this.needsInitialization,i=!1;a&&t.hydrationHook&&(i=t.hydrationHook(this,e,o,n)),i||this.renderClientSide(e,o,n),this._resolvePrerendered(a),this._resolveHydrated(i)}else this.needsInitialization&&(this._resolvePrerendered(!1),this._resolveHydrated(!1))}renderClientSide(e,r,o){if(this.hasExistingShadowRoot){for(let n=o.firstChild;n!==null;n=o.firstChild)o.removeChild(n);this.hasExistingShadowRoot=!1}this.view=e.render(r,o,r),this.view.sourceLifetime=oe.coupled}static forCustomElement(e,r=!1){let o=e.$fastController;if(o!==void 0&&!r)return o;let n=E.getForInstance(e);if(n===void 0)throw P.error(y.missingElementDefinition);if(n.template===void 0&&no(n,e)){let a=S.getNotifier(n),i={handleChange:()=>{a.unsubscribe(i,"template"),ao(n,s=>{let d=s;t.forCustomElement(d,!0),d.isConnected&&d.$fastController.connect()})}};a.subscribe(i,"template")}return e.$fastController=new po(e,n)}static setStrategy(e){po=e}static installHydrationHook(e){t.hydrationHook=e}};ne.hydrationHook=null;L(ne);ne.setStrategy(ne);function Bt(t){var e;return"adoptedStyleSheets"in t?t:(e=bt(t))!==null&&e!==void 0?e:t.getRootNode()}var St=class t{constructor(e){let r=t.styleSheetCache;this.sheets=e.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=r.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),r.set(o,n)),n})}addStylesTo(e){fo(Bt(e),this.sheets)}removeStylesFrom(e){mo(Bt(e),this.sheets)}};St.styleSheetCache=new Map;var Xl=0,Ul=()=>`fast-${++Xl}`;function go(t){return t===document?document.body:t}var gr=class{constructor(e){this.styles=e,this.styleClass=Ul()}addStylesTo(e){e=go(Bt(e));let r=this.styles,o=this.styleClass;for(let n=0;n<r.length;n++){let a=document.createElement("style");a.innerHTML=r[n],a.className=o,e.append(a)}}removeStylesFrom(e){e=go(Bt(e));let r=e.querySelectorAll(`.${this.styleClass}`);for(let o=0,n=r.length;o<n;++o)e.removeChild(r[o])}},fo=(t,e)=>{t.adoptedStyleSheets=[...t.adoptedStyleSheets,...e]},mo=(t,e)=>{t.adoptedStyleSheets=t.adoptedStyleSheets.filter(r=>e.indexOf(r)===-1)};if($.supportsAdoptedStyleSheets){try{document.adoptedStyleSheets.push(),document.adoptedStyleSheets.splice(),fo=(t,e)=>{t.adoptedStyleSheets.push(...e)},mo=(t,e)=>{for(let r of e){let o=t.adoptedStyleSheets.indexOf(r);o!==-1&&t.adoptedStyleSheets.splice(o,1)}}}catch{}$.setDefaultStrategy(St)}else $.setDefaultStrategy(gr);function vo(t){let e=class extends t{constructor(){super(),ne.forCustomElement(this)}$emit(r,o,n){return this.$fastController.emit(r,o,n)}connectedCallback(){this.$fastController.connect()}disconnectedCallback(){this.$fastController.disconnect()}attributeChangedCallback(r,o,n){this.$fastController.onAttributeChangedCallback(r,o,n)}};return E.registerBaseType(e),e}function Yl(t){return typeof t?.then=="function"}function Kl(t,e,r){return Array.isArray(e)&&(r=e,e=void 0),(G(t)?E.compose(t,e):E.compose(this,t)).then(n=>{sr(n,n.registry,r);let a=dr(n);return Yl(a)?a.then(()=>n.define().type):n.define().type})}function ql(t){return vo(t)}var pe=Object.assign(vo(HTMLElement),{from:ql,define:Kl});var hr=be(),fr=Object.freeze({getForInstance:hr.getForInstance,getByType:hr.getByType,define(t){return hr.register({type:t}),t}});function bo(t,e){let r=[],o="";for(let n=0,a=t.length-1;n<a;++n){o+=t[n];let i=e[n];fr.getForInstance(i)!==void 0&&(i=i.createCSS()),i instanceof $||i instanceof CSSStyleSheet?(o.trim()!==""&&(r.push(o),o=""),r.push(i)):o+=i}return o+=t[t.length-1],o.trim()!==""&&r.push(o),r}var T=((t,...e)=>new $(bo(t,e))),kt=class{constructor(e){this.value=e.length===0?"":e.length===1?e[0]:new $(e)}createCSS(){return this.value}};fr.define(kt);T.partial=(t,...e)=>new kt(bo(t,e));var mr=`fast-${Math.random().toString(36).substring(2,8)}`,xt=`${mr}{`,Re=`}${mr}`,Jl=Re.length,Ql=0,Me=()=>`${mr}-${++Ql}`,yt=Object.freeze({interpolation:t=>`${xt}${t}${Re}`,attribute:t=>`${Me()}="${xt}${t}${Re}"`,comment:t=>`<!--${xt}${t}${Re}-->`}),Ee=Object.freeze({parse(t,e){let r=t.split(xt);if(r.length===1)return null;let o=[];for(let n=0,a=r.length;n<a;++n){let i=r[n],s=i.indexOf(Re),d;if(s===-1)d=i;else{let u=i.substring(0,s);o.push(e[u]),d=i.substring(s+Jl)}d!==""&&o.push(d)}return o}});var vr=be(),D=Object.freeze({getForInstance:vr.getForInstance,getByType:vr.getByType,define(t,e){return e=e||{},e.type=t,vr.register(e),t},assignAspect(t,e){if(!e){t.aspectType=B.content;return}switch(t.sourceAspect=e,e[0]){case":":t.targetAspect=e.substring(1),t.aspectType=t.targetAspect==="classList"?B.tokenList:B.property;break;case"?":t.targetAspect=e.substring(1),t.aspectType=B.booleanAttribute;break;case"@":t.targetAspect=e.substring(1),t.aspectType=B.event;break;default:t.targetAspect=e,t.aspectType=B.attribute;break}}});var ge=class{constructor(e){this.options=e}createHTML(e){return yt.attribute(e(this))}createBehavior(){return this}};L(ge);var Pt=class extends ge{get id(){return this._id}set id(e){this._id=e,this._controllerProperty=`${e}-c`}bind(e){let r=e.targets[this.targetNodeId];r[this._controllerProperty]=e,this.updateTarget(e.source,this.computeNodes(r)),this.observe(r),e.onUnbind(this)}unbind(e){let r=e.targets[this.targetNodeId];this.updateTarget(e.source,Wr),this.disconnect(r),r[this._controllerProperty]=null}getSource(e){return e[this._controllerProperty].source}updateTarget(e,r){e[this.options.property]=r}computeNodes(e){let r=this.getNodes(e);return"filter"in this.options&&(r=r.filter(this.options.filter)),r}};var Zl=Symbol(),ko=new WeakMap;function ei(t){let e=Object.freeze(Object.assign(Object.assign({},t),{[Zl]:!0}));return ko.set(e,e),e}function Bo(t){return t.nodeType===Node.COMMENT_NODE}function So(t){let e=t.getAttribute("data-fe");if(e===null)return null;let r=e.trim();if(!/^\d+$/.test(r))throw P.error(y.invalidHydrationAttributeMarker,{value:e});let o=parseInt(r,10);if(o<1)throw P.error(y.invalidHydrationAttributeMarker,{value:e});return o}var ye=ei({attributeMarkerName:"data-fe",contentBindingStartMarker(){return"fe:b"},contentBindingEndMarker(){return"fe:/b"},repeatStartMarker(){return"fe:r"},repeatEndMarker(){return"fe:/r"},elementBoundaryStartMarker(){return"fe:e"},elementBoundaryEndMarker(){return"fe:/e"},parseAttributeBindingCount:So,resolveAttributeBindings(t,e,r){let o=So(t);return o!==null?{factoryIndices:Array.from({length:o},(a,i)=>e+i),nextFactoryPointer:e+o,cleanup:()=>t.removeAttribute("data-fe")}:null},resolveContentBinding(t,e,r){return t==="fe:b"?{factoryIndices:[e],nextFactoryPointer:e+1}:null},isContentBindingStartMarker(t){return t==="fe:b"},isContentBindingEndMarker(t){return t==="fe:/b"},isRepeatViewStartMarker(t){return t==="fe:r"},isRepeatViewEndMarker(t){return t==="fe:/r"},isElementBoundaryStartMarker(t){return Bo(t)&&t.data==="fe:e"},isElementBoundaryEndMarker(t){return Bo(t)&&t.data==="fe:/e"}}),ti=ko.get(ye);function xo(){return ti}var ze=Symbol.for("fe-hydration");function Nt(t){return t[ze]===ze}var yo="unknown",Po="content following `<!--fe:b-->` content binding marker",No="matching `<!--fe:/b-->` content binding close marker",Fo="matching `<!--fe:/e-->` element boundary close marker";function wo(t,e){let r=e?`: ${e}`:"";return`Hydration mismatch in <${t}>${r}. Install hydrationDebugger() from "@microsoft/fast-element/hydration.js" and pass it as enableHydration({ debugger: hydrationDebugger() }) for an "Expected / Received" report including the SSR HTML snippet.`}function br(t){return`no more attribute bindings (template defines ${t})`}function To(t){return`no more content bindings (template defines ${t})`}function Ao(t,e){let r=(t??yo).toLowerCase();return wo(r,e)}var ri={formatBindingMismatch(t,e,r,o){return{message:Ao(o,void 0)}},formatStructuralError(t,e,r){return{message:Ao(e,r)}}},oi=ri;function Ft(){return oi}function wt(t){var e;return t?(e=t.getRootNode().host)===null||e===void 0?void 0:e.nodeName:void 0}var Br,Sr,ms=(Br=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(customElements),"define"))===null||Br===void 0?void 0:Br.value,vs=(Sr=Object.getOwnPropertyDescriptor(Array.prototype,Symbol.iterator))===null||Sr===void 0?void 0:Sr.value,ni=new WeakMap;function Ho(t){return ni.get(Object.getPrototypeOf(t))===!0}function Tt(t){return t.nodeType===8}function ai(t){return t.nodeType===3}function Do(t){return Tt(t)||ai(t)?t.data.length:t.childNodes.length}var Lo=133;function kr(t,e){let r=document.createRange();return r.setStart(t,0),r.setEnd(e,Do(e)),r}function Co(t,e,r=t){let o=kr(t,e),n=o.startContainer===t?document.createTreeWalker(o.commonAncestorContainer,Lo):null,a=e.contains(r),i=!1;n!==null&&(n.currentNode=r);function s(d){if(n===null||!i&&d&&n.currentNode.contains(e))return null;let u=n.currentNode,c=d?n.nextSibling():n.nextNode();return i||!a||e.contains(c)?(c===e&&(a=!0),c):(n.currentNode=u,null)}return[s,()=>{if(n!==null&&!i&&(o.startContainer!==t||o.endContainer!==e||o.endOffset!==Do(e)||n.currentNode!==t&&n.currentNode!==e&&!o.intersectsNode(n.currentNode))){let d=n.currentNode;n=document.createTreeWalker(n.root,n.whatToShow,{acceptNode:u=>o.comparePoint(u,0)===0?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),n.currentNode=d,i=!0}}]}function $o(t,e){let r=t.parentNode;if(r===null||r!==e.parentNode||t!==e&&!(t.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)){let[i,s]=Co(t,e);return[i,s,()=>{}]}let o=t,n=null;function a(i=!1){if(n!==null)return n[0](i);if(i&&o===e)return null;let s=o;do if(i){if(s===e)return null;s=s.nextSibling}else{let d=s;for(s=s.firstChild;s===null;){if(d===e)return null;if(s=d.nextSibling,d=d.parentNode,d===r||d===null)break}}while(s!==null&&!(Lo&1<<s.nodeType-1));return s!==null&&(o=s),s}return[a,()=>n?.[1](),()=>{n??(n=Co(t,e,o))}]}var _e=class extends Error{constructor(e,r,o,n,a){super(e),this.factories=r,this.node=o,this.expected=n,this.received=a}},Oo=Element.prototype.removeAttribute,Io=Element.prototype.getAttribute,li=Element.prototype.hasAttribute;function Mo(t,e,r){let o=t;for(;o!==null;){let n=Object.getOwnPropertyDescriptor(o,e);if(n!==void 0)return n.value===r;o=Object.getPrototypeOf(o)}return!1}function Ro(t,e){return e?li.call(t,"is")||!Mo(t,"removeAttribute",Oo):t.localName.includes("-")||t.hasAttribute("is")||"attributeChangedCallback"in t||t.removeAttribute!==Oo}function Pe(t,e,r){let o=Ft().formatStructuralError(t,wt(t),r);throw new _e(o.message,e,t,o.expected,o.received)}function Eo(t,e,r){var o;let[n,a,i]=$o(t,e),s={},d={},u=xo(),c=u===ye;u!==ye&&i();let h=si(r),m=h,b=t;for(;b!==null;){switch(b.nodeType){case Node.ELEMENT_NODE:{let k=b,Y=c&&k.localName.includes("-"),st=Y&&Ho(k);if((Y?!Mo(k,"getAttribute",Io):k.getAttribute!==Io)&&i(),c){let $e=ye.parseAttributeBindingCount(k);if($e!==null){$e>4294967295&&ye.resolveAttributeBindings(k,m,h);for(let Oe=0;Oe<$e;Oe++){let jr=r[m++];jr||Pe(b,r,br(r.length)),je(jr,b,s)}Ro(k,st)&&i(),k.removeAttribute("data-fe"),a()}break}let K=u.resolveAttributeBindings(k,m,h);if(K!==null){m=K.nextFactoryPointer;for(let $e of K.factoryIndices){let Oe=r[$e];Oe||Pe(b,r,br(r.length)),je(Oe,b,s)}Ro(k,!1)&&i(),(o=K.cleanup)===null||o===void 0||o.call(K),a()}break}case 8:{let k=b.data;if(c?k==="fe:e":u.isElementBoundaryStartMarker(b))b.data="",ci(n,r,b,u,c);else{let Y;if(c){if(k!=="fe:b")break;Y=m++}else{let K=u.resolveContentBinding(k,m,h);if(K===null)break;m=K.nextFactoryPointer,Y=K.factoryIndices[0]}let st=r[Y];st||Pe(b,r,To(r.length)),ii(b,n,st,r,s,d,u,c)}break}}b=n()}return{targets:s,boundaries:d}}function ii(t,e,r,o,n,a,i,s){let d=e(!0);t.data="",d===null&&Pe(t,o,Po);let u=d,c=0;for(;d!==null;){if(Tt(d)){if(s?d.data==="fe:b":i.isContentBindingStartMarker(d.data))c++;else if(s?d.data==="fe:/b":i.isContentBindingEndMarker(d.data)){if(c===0)break;c--}}d=e(!0)}d===null&&Pe(t,o,No),d.data="",d!==u&&d.previousSibling!==null&&(a[r.targetNodeId]={first:u,last:d.previousSibling}),je(r,d,n)}function ci(t,e,r,o,n){let a=0,i=t(!0);for(;i!==null;){if(Tt(i)){if(n?i.data==="fe:e":o.isElementBoundaryStartMarker(i))i.data="",a++;else if((n?i.data==="fe:/e":o.isElementBoundaryEndMarker(i))&&(i.data="",a--===0))return}i=t(!0)}Pe(r,e,Fo)}function si(t){let e=0;for(;e<t.length&&t[e].targetNodeId==="h";)e++;return e}function je(t,e,r){let o=t.targetNodeId;if(o===void 0)throw new Error("Factory could not be target to the node");r[o]=e}function Ne(t,e){let r=t.parentNode,o=t,n;for(;o!==e;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${e.getRootNode().host.nodeName}".`);r.removeChild(o),o=n}r.removeChild(e)}var Ge=class{constructor(){this.index=0,this.length=0}get event(){return q.getEvent()}get isEven(){return this.index%2===0}get isOdd(){return this.index%2!==0}get isFirst(){return this.index===0}get isInMiddle(){return!this.isFirst&&!this.isLast}get isLast(){return this.index===this.length-1}eventDetail(){return this.event.detail}eventTarget(){return this.event.target}},he=class extends Ge{constructor(e,r,o){super(),this.fragment=e,this.factories=r,this.targets=o,this.behaviors=null,this.unbindables=[],this.source=null,this.isBound=!1,this.sourceLifetime=oe.unknown,this._skipAttrUpdates=!1,this.isPrerendered=Promise.resolve(!1),this.isHydrated=Promise.resolve(!1),this.context=this,this.firstChild=e.firstChild,this.lastChild=e.lastChild}appendTo(e){e.appendChild(this.fragment)}insertBefore(e){if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}remove(){let e=this.fragment,r=this.lastChild,o=this.firstChild,n;for(;o!==r;)n=o.nextSibling,e.appendChild(o),o=n;e.appendChild(r)}dispose(){Ne(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}bind(e,r=this){if(this.source===e&&this.context===r)return;let o=this.behaviors;if(o===null){this.source=e,this.context=r,this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let s=n[a].createBehavior();s.bind(this),o[a]=s}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}static disposeContiguousBatch(e){if(e.length!==0){Ne(e[0].firstChild,e[e.length-1].lastChild);for(let r=0,o=e.length;r<o;++r)e[r].unbind()}}};L(he);S.defineProperty(he.prototype,"index");S.defineProperty(he.prototype,"length");var zo,fe={unhydrated:"unhydrated",hydrating:"hydrating",hydrated:"hydrated"},xr=class extends Error{constructor(e,r,o,n,a,i){super(e),this.factory=r,this.fragment=o,this.templateString=n,this.expected=a,this.received=i}},yr=class extends Ge{get hydrationStage(){return this._hydrationStage}get targets(){return this._targets}get bindingViewBoundaries(){return this._bindingViewBoundaries}constructor(e,r,o,n){super(),this.firstChild=e,this.lastChild=r,this.sourceTemplate=o,this.hostBindingTarget=n,this[zo]=ze,this.context=this,this.source=null,this.isBound=!1,this.sourceLifetime=oe.unknown,this.unbindables=[],this.fragment=null,this.behaviors=null,this._hydrationStage=fe.unhydrated,this._bindingViewBoundaries={},this._targets={},this.factories=o.compile().factories}insertBefore(e){if(this.fragment!==null)if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}appendTo(e){this.fragment!==null&&e.appendChild(this.fragment)}remove(){let e=this.fragment||(this.fragment=document.createDocumentFragment()),r=this.lastChild,o=this.firstChild,n;for(;o!==r;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${r.getRootNode().host.nodeName}".`);e.appendChild(o),o=n}e.appendChild(r)}bind(e,r=this){if(this.source===e&&this.context===r)return;this.hydrationStage!==fe.hydrated&&(this._hydrationStage=fe.hydrating);let o=this.behaviors;if(o===null){this.source=e,this.context=r;try{let{targets:a,boundaries:i}=Eo(this.firstChild,this.lastChild,this.factories);this._targets=a,this._bindingViewBoundaries=i}catch(a){if(a instanceof _e){let i=this.sourceTemplate.html;typeof i!="string"&&(i=i.innerHTML),a.templateString=i}throw a}this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let s=n[a];if(s.targetNodeId==="h"&&this.hostBindingTarget&&je(s,this.hostBindingTarget,this._targets),s.targetNodeId in this.targets){let d=s.createBehavior();d.bind(this),o[a]=d}else{let d=this.sourceTemplate.html;typeof d!="string"&&(d=d.innerHTML);let u=kr(this.firstChild,this.lastChild).cloneContents(),c=Ft().formatBindingMismatch(s,this.firstChild,this.lastChild,wt(this.firstChild));throw new xr(c.message,s,u,d,c.expected,c.received)}}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0,this._hydrationStage=fe.hydrated}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}dispose(){Ne(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}};zo=ze;L(yr);function di(t){return t.create!==void 0}function _o(t,e){if(t.nodeType!==8){t.textContent=e;return}let r=t.$fastText;r!==void 0&&(r.textContent=e),e===""?r?.remove():(r===void 0&&(t.$fastText=r=document.createTextNode(e)),r.parentNode!==t.parentNode&&t.parentNode.insertBefore(r,t))}function ui(t,e,r,o){if(r==null&&(r=""),di(r)){_o(t,"");let n=t.$fastView;if(n===void 0)if(Nt(o)&&Nt(r)&&o.bindingViewBoundaries[this.targetNodeId]!==void 0&&o.hydrationStage!==fe.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];n=r.hydrate(a.first,a.last)}else n=r.create();else t.$fastTemplate!==r&&(n.isComposed&&(n.remove(),n.unbind()),n=r.create());n.isComposed?n.needsBindOnly&&(n.needsBindOnly=!1,n.bind(o.source,o.context)):(n.isComposed=!0,n.bind(o.source,o.context),n.insertBefore(t),t.$fastView=n,t.$fastTemplate=r)}else{let n=t.$fastView;if(n!==void 0&&n.isComposed&&(n.isComposed=!1,n.remove(),n.needsBindOnly?n.needsBindOnly=!1:n.unbind()),n===void 0&&Nt(o)&&o.hydrationStage!==fe.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];a!==void 0&&(t.nodeType===8&&a.first===a.last&&a.first.nodeType===3?t.$fastText=a.first:Ne(a.first,a.last),delete o.bindingViewBoundaries[this.targetNodeId])}_o(t,r)}}function pi(t,e,r){var o;let n=`${this.id}-t`,a=(o=t[n])!==null&&o!==void 0?o:t[n]={v:0,cv:Object.create(null)},i=a.cv,s=a.v,d=t[e];if(r!=null&&r.length){let u=r.split(/\s+/);for(let c=0,h=u.length;c<h;++c){let m=u[c];m!==""&&(i[m]=s,d.add(m))}}if(a.v=s+1,s!==0){s-=1;for(let u in i)i[u]===s&&d.remove(u)}}var gi={[B.attribute]:Q.setAttribute,[B.booleanAttribute]:Q.setBooleanAttribute,[B.property]:(t,e,r)=>t[e]=r,[B.content]:ui,[B.tokenList]:pi,[B.event]:()=>{}},z=class{constructor(e){this.updateTarget=null,this.aspectType=B.content,this.dataBinding=e}createHTML(e){return yt.interpolation(e(this))}createBehavior(){var e;if(this.updateTarget===null){let r=gi[this.aspectType],o=(e=this.dataBinding.policy)!==null&&e!==void 0?e:this.policy;if(!r)throw P.error(y.unsupportedBindingBehavior);this.data=`${this.id}-d`,this.updateTarget=o.protect(this.targetTagName,this.aspectType,this.targetAspect,r)}return this}bind(e){var r;let o=e.targets[this.targetNodeId];switch(this.aspectType){case B.event:o[this.data]=e,o.addEventListener(this.targetAspect,this,this.dataBinding.options);break;case B.content:e.onUnbind(this);default:{let n=(r=o[this.data])!==null&&r!==void 0?r:o[this.data]=this.dataBinding.createObserver(this,this);n.target=o,n.controller=e;let a=n.bind(e);if(e._skipAttrUpdates&&(this.aspectType===B.attribute||this.aspectType===B.booleanAttribute))break;this.updateTarget(o,this.targetAspect,a,e);break}}}unbind(e){let o=e.targets[this.targetNodeId].$fastView;o!==void 0&&o.isComposed&&(o.unbind(),o.needsBindOnly=!0)}handleEvent(e){let r=e.currentTarget[this.data];if(r.isBound){q.setEvent(e);let o=this.dataBinding.evaluate(r.source,r.context);q.setEvent(null),o!==!0&&e.preventDefault()}}handleChange(e,r){let o=r.controller;if(!o.isBound)return;let n=r.target;this.updateTarget(n,this.targetAspect,r.bind(o),o)}};D.define(z,{aspected:!0});var Vo=(t,e)=>`${t}.${e}`,jo={},V={index:0,node:null};function Go(t){t.startsWith("fast-")||P.warn(y.hostBindingWithoutHost,{name:t})}var hi=new Proxy(document.createElement("div"),{get(t,e){Go(e);let r=Reflect.get(t,e);return G(r)?r.bind(t):r},set(t,e,r){return Go(e),Reflect.set(t,e,r)}}),Pr=class{constructor(e,r,o){this.fragment=e,this.directives=r,this.policy=o,this.proto=null,this.nodeIds=new Set,this.descriptors={},this.factories=[]}addFactory(e,r,o,n,a){var i,s;this.nodeIds.has(o)||(this.nodeIds.add(o),this.addTargetDescriptor(r,o,n)),e.id=(i=e.id)!==null&&i!==void 0?i:Me(),e.targetNodeId=o,e.targetTagName=a,e.policy=(s=e.policy)!==null&&s!==void 0?s:this.policy,this.factories.push(e)}freeze(){return this.proto=Object.create(null,this.descriptors),this}addTargetDescriptor(e,r,o){let n=this.descriptors;if(r==="r"||r==="h"||n[r])return;if(!n[e]){let i=e.lastIndexOf("."),s=e.substring(0,i),d=parseInt(e.substring(i+1),10);this.addTargetDescriptor(s,e,d)}let a=jo[r];if(!a){let i=`_${r}`;jo[r]=a={get(){var s;return(s=this[i])!==null&&s!==void 0?s:this[i]=this[e].childNodes[o]}}}n[r]=a}createView(e){let r=this.fragment.cloneNode(!0),o=Object.create(this.proto);o.r=r,o.h=e??hi;for(let n of this.nodeIds)Reflect.get(o,n);return new he(r,this.factories,o)}};function Xo(t,e,r,o,n,a=!1){let i=r.attributes,s=t.directives;for(let d=0,u=i.length;d<u;++d){let c=i[d],h=c.value,m=Ee.parse(h,s),b=null;m===null?a&&(b=new z(pt(()=>h,t.policy)),D.assignAspect(b,c.name)):b=At.aggregate(m,t.policy),b!==null&&(r.removeAttributeNode(c),d--,u--,t.addFactory(b,e,o,n,r.tagName))}}function fi(t,e,r,o,n){let a=Ee.parse(e.textContent,t.directives);if(a===null)return V.node=e.nextSibling,V.index=n+1,V;let i,s=i=e;for(let d=0,u=a.length;d<u;++d){let c=a[d];if(d!==0&&(n++,o=Vo(r,n),i=s.parentNode.insertBefore(document.createTextNode(""),s.nextSibling)),C(c))i.textContent=c;else{if(D.assignAspect(c),c instanceof z){let h=document.createComment("");i.parentNode.replaceChild(h,i),i=h}else i.textContent=" ";t.addFactory(c,r,o,n,null)}s=i}return V.index=n+1,V.node=s.nextSibling,V}function Uo(t,e,r){let o=0,n=e.firstChild;for(;n;){let a=mi(t,r,n,o);n=a.node,o=a.index}}function mi(t,e,r,o){let n=Vo(e,o);switch(r.nodeType){case 1:Xo(t,e,r,n,o),Uo(t,r,n);break;case 3:return fi(t,r,e,n,o);case 8:{let a=Ee.parse(r.data,t.directives);a!==null&&t.addFactory(At.aggregate(a),e,n,o,null);break}}return V.index=o+1,V.node=r.nextSibling,V}function vi(t,e){if(!t||t.nodeType!==8&&t.nodeType!==3)return!1;let r=Ee.parse(t.data,e);return r!==null&&(t.nodeType===8||!C(r[0]))}var Wo="TEMPLATE",At={compile(t,e,r=Q.policy){let o;if(C(t)){o=document.createElement(Wo),o.innerHTML=r.createHTML(t);let i=o.content.firstElementChild;i!==null&&i.tagName===Wo&&(o=i)}else o=t;!o.content.firstChild&&!o.content.lastChild&&o.content.appendChild(document.createComment(""));let n=document.adoptNode(o.content),a=new Pr(n,e,r);return Xo(a,"",o,"h",0,!0),(vi(n.firstChild,e)||n.childNodes.length===1&&Object.keys(e).length>0)&&n.insertBefore(document.createComment(""),n.firstChild),Uo(a,n,"r"),V.node=null,a.freeze()},setDefaultStrategy(t){this.compile=t},aggregate(t,e=Q.policy){if(t.length===1)return t[0];let r,o=!1,n,a=t.length,i=t.map(u=>C(u)?()=>u:(r=u.sourceAspect||r,o=o||u.dataBinding.isVolatile,n=n||u.dataBinding.policy,u.dataBinding.evaluate)),s=(u,c)=>{let h="";for(let m=0;m<a;++m)h+=i[m](u,c);return h},d=new z(gt(s,n??e,o));return D.assignAspect(d,r),d}};var We=class extends ge{bind(e){e.source[this.options]=e.targets[this.targetNodeId]}};D.define(We);var Ht=t=>new We(t);var bi=/([ \x09\x0a\x0c\x0d])([^\0-\x1F\x7F-\x9F "'>=/]+)([ \x09\x0a\x0c\x0d]*=[ \x09\x0a\x0c\x0d]*(?:[^ \x09\x0a\x0c\x0d"'`<>=]*|"[^"]*|'[^']*))$/,Bi=Object.create(null),_=class{constructor(e,r=Bi){this.html=e,this.factories=r}createHTML(e){let r=this.factories;for(let o in r)e(r[o]);return this.html}};_.empty=new _("");D.define(_);function Si(t,e,r,o=D.getForInstance(t)){if(o.aspected){let n=bi.exec(e);n!==null&&D.assignAspect(t,n[2])}return t.createHTML(r)}var Ve=class t{constructor(e,r={},o){this.policy=o,this.result=null,this.html=e,this.factories=r}compile(){return this.result===null&&(this.result=At.compile(this.html,this.factories,this.policy)),this.result}inline(){return new _(C(this.html)?this.html:this.html.innerHTML,this.factories)}withPolicy(e){if(this.result)throw P.error(y.cannotSetTemplatePolicyAfterCompilation);if(this.policy)throw P.error(y.onlySetTemplatePolicyOnce);return this.policy=e,this}render(e,r,o){let n=this.create(o);return n.bind(e),n.appendTo(r),n}create(e){return this.compile().createView(e)}static create(e,r,o){let n="",a=Object.create(null),i=s=>{var d;let u=(d=s.id)!==null&&d!==void 0?d:s.id=Me();return a[u]=s,u};for(let s=0,d=e.length-1;s<d;++s){let u=e[s],c=r[s],h;if(n+=u,G(c))c=new z(gt(c));else if(c instanceof re)c=new z(c);else if(!(h=D.getForInstance(c))){let m=c;c=new z(pt(()=>m))}n+=Si(c,u,i,h)}return new t(n+e[e.length-1],a,o)}};L(Ve);var j=((t,...e)=>{if(Array.isArray(t)&&Array.isArray(t.raw))return Ve.create(t,e);throw P.error(y.directCallToHTMLTagNotAllowed)});j.partial=t=>new _(t);var Yo="slotchange",Xe=class extends Pt{observe(e){e.addEventListener(Yo,this)}disconnect(e){e.removeEventListener(Yo,this)}getNodes(e){return e.assignedNodes(this.options)}handleEvent(e){let r=e.currentTarget;this.updateTarget(this.getSource(r),this.computeNodes(r))}};D.define(Xe);function Nr(t){return C(t)&&(t={property:t}),new Xe(t)}function Ue(t){return t?typeof t=="string"?new _(t):"inline"in t?t.inline():t:_.empty}var Fe=class{};function Ct(t){return j` <slot name="end" ${Ht("end")}>${Ue(t.end)}</slot> `.inline()}function Dt(t){return j` <slot name="start" ${Ht("start")}>${Ue(t.start)}</slot> `.inline()}function Lt(t,...e){let r=ke.locate(t);e.forEach(o=>{Object.getOwnPropertyNames(o.prototype).forEach(a=>{a!=="constructor"&&Object.defineProperty(t.prototype,a,Object.getOwnPropertyDescriptor(o.prototype,a))}),ke.locate(o).forEach(a=>r.push(a))})}var R=Object.freeze({prefix:"fluent",shadowRootMode:"open",registry:globalThis.customElements});var ki=":host([hidden]){display:none}";function we(t){return`${ki}:host{display:${t}}`}var ae="var(--colorNeutralForeground1)",Ko="var(--colorNeutralForeground1Hover)",qo="var(--colorNeutralForeground1Pressed)";var Fr="var(--colorNeutralForeground2)",Jo="var(--colorNeutralForeground2Hover)",Qo="var(--colorNeutralForeground2Pressed)";var wr="var(--colorNeutralForeground2BrandHover)",Tr="var(--colorNeutralForeground2BrandPressed)";var le="var(--colorNeutralForeground3)";var Zo="var(--colorNeutralForegroundDisabled)";var Z="var(--colorNeutralForegroundOnBrand)",en="var(--colorNeutralForegroundInverted)";var tn="var(--colorNeutralForegroundStaticInverted)";var Ar="var(--colorBrandForeground1)",rn="var(--colorBrandForeground2)";var on="var(--colorNeutralForeground1Static)";var ee="var(--colorNeutralBackground1)",nn="var(--colorNeutralBackground1Hover)",an="var(--colorNeutralBackground1Pressed)";var ln="var(--colorNeutralBackground4)";var cn="var(--colorNeutralBackground5)";var sn="var(--colorSubtleBackground)",dn="var(--colorSubtleBackgroundHover)",un="var(--colorSubtleBackgroundPressed)";var Te="var(--colorTransparentBackground)",Hr="var(--colorTransparentBackgroundHover)",Cr="var(--colorTransparentBackgroundPressed)";var pn="var(--colorNeutralBackgroundDisabled)";var $t="var(--colorBrandBackground)",gn="var(--colorBrandBackgroundHover)",hn="var(--colorBrandBackgroundPressed)";var fn="var(--colorBrandBackground2)";var mn="var(--colorNeutralStrokeAccessible)";var vn="var(--colorNeutralStroke1)",bn="var(--colorNeutralStroke1Hover)",Bn="var(--colorNeutralStroke1Pressed)";var Ot="var(--colorNeutralStroke2)";var Sn="var(--colorBrandStroke2)";var kn="var(--colorNeutralStrokeDisabled)";var ie="var(--colorTransparentStroke)";var Dr="var(--colorStrokeFocus2)",xn="var(--colorNeutralShadowAmbient)",yn="var(--colorNeutralShadowKey)";var Pn="var(--colorPaletteRedBackground1)";var Nn="var(--colorPaletteRedBackground3)";var Fn="var(--colorPaletteRedBorder1)";var wn="var(--colorPaletteRedForeground1)";var Lr="var(--colorPaletteRedForeground3)";var Tn="var(--colorPaletteGreenBackground1)";var An="var(--colorPaletteGreenBackground3)";var Hn="var(--colorPaletteGreenBorder2)",Cn="var(--colorPaletteGreenForeground1)",Dn="var(--colorPaletteGreenForeground2)",Ln="var(--colorPaletteGreenForeground3)";var $n="var(--colorPaletteDarkOrangeBackground1)";var On="var(--colorPaletteDarkOrangeBackground3)";var In="var(--colorPaletteDarkOrangeBorder1)";var Rn="var(--colorPaletteDarkOrangeForeground1)";var $r="var(--colorPaletteDarkOrangeForeground3)",Mn="var(--colorPaletteYellowBackground1)";var En="var(--colorPaletteYellowBackground3)";var zn="var(--colorPaletteYellowBorder1)";var It="var(--colorPaletteYellowForeground2)";var Rt="var(--borderRadiusNone)",Mt="var(--borderRadiusSmall)",Ae="var(--borderRadiusMedium)",_n="var(--borderRadiusLarge)";var Et="var(--borderRadiusCircular)",He="var(--fontFamilyBase)";var jn="var(--fontSizeBase100)",ce="var(--fontSizeBase200)",Gn="var(--fontSizeBase300)",Wn="var(--fontSizeBase400)";var Vn="var(--fontWeightRegular)";var zt="var(--fontWeightSemibold)";var Xn="var(--lineHeightBase100)",se="var(--lineHeightBase200)",Un="var(--lineHeightBase300)",Yn="var(--lineHeightBase400)";var Kn="var(--shadow2)",qn="var(--shadow4)";var _t="var(--strokeWidthThin)",Jn="var(--strokeWidthThick)";var Ce="var(--spacingHorizontalXXS)",me="var(--spacingHorizontalXS)",jt="var(--spacingHorizontalSNudge)",Qn="var(--spacingHorizontalS)",Zn="var(--spacingHorizontalMNudge)",ea="var(--spacingHorizontalM)",ta="var(--spacingHorizontalL)";var ra="var(--spacingVerticalXS)";var oa="var(--durationFaster)";var na="var(--curveEasyEase)";var Ye={submit:"submit",reset:"reset",button:"button"};var aa=`${R.prefix}-button`;var Or=CSS.supports("anchor-name: --a"),la="anchor"in HTMLElement.prototype,Wd=CSS.supports("selector(:state(g))");function ia(t,e){let r=t.getRootNode();return r.nodeType===Node.DOCUMENT_NODE||r.nodeType===Node.DOCUMENT_FRAGMENT_NODE?r.getElementById(e):r.ownerDocument?.getElementById(e)??null}var ca=`${R.prefix}-badge`;var sa=T.partial`
  ${we("inline-flex")} :host {
    position: relative;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    font-family: ${He};
    font-weight: ${zt};
    font-size: ${ce};
    line-height: ${se};
    min-width: 20px;
    height: 20px;
    padding-inline: calc(${me} + ${Ce});
    border-radius: ${Et};
    border-color: ${ie};
    background-color: ${$t};
    color: ${Z};
    contain: content;
  }

  ::slotted(svg) {
    font-size: 12px;
  }

  :host(:not([appearance='ghost']))::after {
    position: absolute;
    content: '';
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    border-style: solid;
    border-width: ${_t};
    border-color: inherit;
    border-radius: inherit;
  }
`,da=T.partial`
  :host([size='tiny']) {
    width: 6px;
    height: 6px;
    font-size: 4px;
    line-height: 4px;
    padding-inline: 0;
    min-width: unset;
  }
  :host([size='tiny']) ::slotted(svg) {
    font-size: 6px;
  }
  :host([size='extra-small']) {
    width: 10px;
    height: 10px;
    font-size: 6px;
    line-height: 6px;
    padding-inline: 0;
    min-width: unset;
  }
  :host([size='extra-small']) ::slotted(svg) {
    font-size: 10px;
  }
  :host([size='small']) {
    min-width: 16px;
    height: 16px;
    font-size: ${jn};
    line-height: ${Xn};
    padding-inline: calc(${Ce} + ${Ce});
  }
  :host([size='small']) ::slotted(svg) {
    font-size: 12px;
  }
  :host([size='large']) {
    min-width: 24px;
    height: 24px;
    font-size: ${ce};
    line-height: ${se};
    padding-inline: calc(${me} + ${Ce});
  }
  :host([size='large']) ::slotted(svg) {
    font-size: 16px;
  }
  :host([size='extra-large']) {
    min-width: 32px;
    height: 32px;
    font-size: ${ce};
    line-height: ${se};
    padding-inline: calc(${jt} + ${Ce});
  }
  :host([size='extra-large']) ::slotted(svg) {
    font-size: 20px;
  }
`,ua=T.partial`
  :host([color='danger']) {
    background-color: ${Nn};
    color: ${Z};
  }

  :host([color='important']) {
    background-color: ${ae};
    color: ${ee};
  }

  :host([color='informative']) {
    background-color: ${cn};
    color: ${le};
  }

  :host([color='severe']) {
    background-color: ${On};
    color: ${Z};
  }

  :host([color='subtle']) {
    background-color: ${ee};
    color: ${ae};
  }

  :host([color='success']) {
    background-color: ${An};
    color: ${Z};
  }

  :host([color='warning']) {
    background-color: ${En};
    color: ${on};
  }
`,pa=T.partial`
  :host([appearance='ghost']) {
    color: ${Ar};
    background-color: initial;
  }

  :host([appearance='ghost'][color='danger']) {
    color: ${Lr};
  }

  :host([appearance='ghost'][color='important']) {
    color: ${ae};
  }

  :host([appearance='ghost'][color='informative']) {
    color: ${le};
  }

  :host([appearance='ghost'][color='severe']) {
    color: ${$r};
  }

  :host([appearance='ghost'][color='subtle']) {
    color: ${en};
  }

  :host([appearance='ghost'][color='success']) {
    color: ${Ln};
  }

  :host([appearance='ghost'][color='warning']) {
    color: ${It};
  }
`,ga=T.partial`
  :host([appearance='outline']) {
    border-color: currentColor;
    color: ${Ar};
    background-color: initial;
  }

  :host([appearance='outline'][color='danger']) {
    color: ${Lr};
  }

  :host([appearance='outline'][color='important']) {
    color: ${le};
    border-color: ${mn};
  }

  :host([appearance='outline'][color='informative']) {
    color: ${le};
    border-color: ${Ot};
  }

  :host([appearance='outline'][color='severe']) {
    color: ${$r};
  }

  :host([appearance='outline'][color='subtle']) {
    color: ${tn};
  }

  :host([appearance='outline'][color='success']) {
    color: ${Dn};
  }

  :host([appearance='outline'][color='warning']) {
    color: ${It};
  }
`,ha=T.partial`
  :host([appearance='tint']) {
    background-color: ${fn};
    color: ${rn};
    border-color: ${Sn};
  }

  :host([appearance='tint'][color='danger']) {
    background-color: ${Pn};
    color: ${wn};
    border-color: ${Fn};
  }

  :host([appearance='tint'][color='important']) {
    background-color: ${le};
    color: ${ee};
    border-color: ${ie};
  }

  :host([appearance='tint'][color='informative']) {
    background-color: ${ln};
    color: ${le};
    border-color: ${Ot};
  }

  :host([appearance='tint'][color='severe']) {
    background-color: ${$n};
    color: ${Rn};
    border-color: ${In};
  }

  :host([appearance='tint'][color='subtle']) {
    background-color: ${ee};
    color: ${le};
    border-color: ${Ot};
  }

  :host([appearance='tint'][color='success']) {
    background-color: ${Tn};
    color: ${Cn};
    border-color: ${Hn};
  }

  :host([appearance='tint'][color='warning']) {
    background-color: ${Mn};
    color: ${It};
    border-color: ${zn};
  }
`;var fa=T`
  :host([shape='square']) {
    border-radius: ${Rt};
  }

  :host([shape='rounded']) {
    border-radius: ${Ae};
  }

  :host([shape='rounded']:is([size='tiny'], [size='extra-small'], [size='small'])) {
    border-radius: ${Mt};
  }

  ${ha}
  ${ga}
  ${pa}
  ${ua}
  ${da}
  ${sa}

  @media (forced-colors: active) {
    :host,
    :host([appearance='outline']),
    :host([appearance='tint']) {
      border-color: CanvasText;
    }
  }
`;function xi(t={}){return j`
    ${Dt(t)}
    <slot>${Ue(t.defaultContent)}</slot>
    ${Ct(t)}
  `}var ma=xi();var va={name:ca,registry:R.registry,styles:fa,template:ma};var Ke=class extends pe{};Lt(Ke,Fe);var yi=(t=":focus-visible")=>T`
  ${we("inline-flex")}

  :host {
    --icon-spacing: ${jt};
    position: relative;
    contain: layout style;
    vertical-align: middle;
    align-items: center;
    box-sizing: border-box;
    justify-content: center;
    text-align: center;
    text-decoration-line: none;
    margin: 0;
    min-height: 32px;
    outline-style: none;
    background-color: ${ee};
    color: ${ae};
    border: ${_t} solid ${vn};
    padding: 0 ${ea};
    min-width: 96px;
    border-radius: ${Ae};
    font-size: ${Gn};
    font-family: ${He};
    font-weight: ${zt};
    line-height: ${Un};
    transition-duration: ${oa};
    transition-property: background, border, color;
    transition-timing-function: ${na};
    cursor: pointer;
    user-select: none;
  }

  .content {
    display: inherit;
  }

  :host(:hover) {
    background-color: ${nn};
    color: ${Ko};
    border-color: ${bn};
  }

  :host(:hover:active) {
    background-color: ${an};
    border-color: ${Bn};
    color: ${qo};
    outline-style: none;
  }

  :host(${t}) {
    border-color: ${ie};
    outline: ${Jn} solid ${ie};
    box-shadow: ${qn}, 0 0 0 2px ${Dr};
  }

  @media screen and (prefers-reduced-motion: reduce) {
    :host {
      transition-duration: 0.01ms;
    }
  }

  ::slotted(svg) {
    font-size: 20px;
    height: 20px;
    width: 20px;
    fill: currentColor;
  }

  ::slotted([slot='start']) {
    margin-inline-end: var(--icon-spacing);
  }

  ::slotted([slot='end']),
  [slot='end'] {
    flex-shrink: 0;
    margin-inline-start: var(--icon-spacing);
  }

  :host([icon-only]) {
    min-width: 32px;
    max-width: 32px;
  }

  :host([size='small']) {
    --icon-spacing: ${me};
    min-height: 24px;
    min-width: 64px;
    padding: 0 ${Qn};
    border-radius: ${Mt};
    font-size: ${ce};
    line-height: ${se};
    font-weight: ${Vn};
  }

  :host([size='small'][icon-only]) {
    min-width: 24px;
    max-width: 24px;
  }

  :host([size='large']) {
    min-height: 40px;
    border-radius: ${_n};
    padding: 0 ${ta};
    font-size: ${Wn};
    line-height: ${Yn};
  }

  :host([size='large'][icon-only]) {
    min-width: 40px;
    max-width: 40px;
  }

  :host([size='large']) ::slotted(svg) {
    font-size: 24px;
    height: 24px;
    width: 24px;
  }

  :host(:is([shape='circular'], [shape='circular']${t})) {
    border-radius: ${Et};
  }

  :host(:is([shape='square'], [shape='square']${t})) {
    border-radius: ${Rt};
  }

  :host([appearance='primary']) {
    background-color: ${$t};
    color: ${Z};
    border-color: transparent;
  }

  :host([appearance='primary']:hover) {
    background-color: ${gn};
  }

  :host([appearance='primary']:is(:hover, :hover:active):not(${t})) {
    border-color: transparent;
  }

  :host([appearance='primary']:is(:hover, :hover:active)) {
    color: ${Z};
  }

  :host([appearance='primary']:hover:active) {
    background-color: ${hn};
  }

  :host([appearance='primary']${t}) {
    border-color: ${Z};
    box-shadow: ${Kn}, 0 0 0 2px ${Dr};
  }

  :host([appearance='outline']) {
    background-color: ${Te};
  }

  :host([appearance='outline']:hover) {
    background-color: ${Hr};
  }

  :host([appearance='outline']:hover:active) {
    background-color: ${Cr};
  }

  :host([appearance='subtle']) {
    background-color: ${sn};
    color: ${Fr};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) {
    background-color: ${dn};
    color: ${Jo};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover:active) {
    background-color: ${un};
    color: ${Qo};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) ::slotted(svg) {
    fill: ${wr};
  }

  :host([appearance='subtle']:hover:active) ::slotted(svg) {
    fill: ${Tr};
  }

  :host([appearance='transparent']) {
    background-color: ${Te};
    color: ${Fr};
  }

  :host([appearance='transparent']:hover) {
    background-color: ${Hr};
    color: ${wr};
  }

  :host([appearance='transparent']:hover:active) {
    background-color: ${Cr};
    color: ${Tr};
  }

  :host(:is([appearance='transparent'], [appearance='transparent']:is(:hover, :active))) {
    border-color: transparent;
  }
`,Pi=yi(),ba=T`
  ${Pi}

  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable])),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover:active) {
    background-color: ${pn};
    border-color: ${kn};
    color: ${Zo};
    cursor: not-allowed;
  }

  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
  }

  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${Te};
  }

  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${Te};
    border-color: transparent;
  }

  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
    background-color: ${Te};
  }

  @media (forced-colors: active) {
    :host {
      background-color: ButtonFace;
      color: ButtonText;
    }

    :host(:is(:hover, :focus-visible)) {
      border-color: Highlight !important;
    }

    :host([appearance='primary']:not(:is(:hover, :focus-visible))) {
      background-color: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }

    :host(
        :is(
            :disabled,
            [disabled],
            [disabled-focusable],
            [appearance]:disabled,
            [appearance][disabled],
            [appearance][disabled-focusable]
          )
      ) {
      background-color: ButtonFace;
      color: GrayText;
      border-color: ButtonText;
    }
  }
`;function Ni(t={}){return j`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @keypress="${(e,r)=>e.keypressHandler(r.event)}"
    >
      ${Dt(t)}
      <span class="content" part="content">
        <slot ${Nr("defaultSlottedContent")}></slot>
      </span>
      ${Ct(t)}
    </template>
  `}var Ba=Ni();var Sa={name:aa,registry:R.registry,styles:ba,template:Ba};function ka(t){let e=t.ownerDocument;t?.isConnected&&t?.hasAttribute("autofocus")&&t?.checkVisibility?.({contentVisibilityAuto:!0,visibilityProperty:!0})&&[null,t,e.body,e.documentElement].includes(e.activeElement)&&M.enqueue(()=>{t.focus()})}var A=class extends pe{disabledChanged(){this.setTabIndex()}disabledFocusableChanged(e,r){this.elementInternals&&(this.elementInternals.ariaDisabled=`${!!r}`)}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}typeChanged(e,r){r!==Ye.submit&&(this.formSubmissionFallbackControl?.remove(),this.shadowRoot?.querySelector('slot[name="internal"]')?.remove())}clickHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}return this.press(),!0}connectedCallback(){super.connectedCallback(),this.elementInternals.ariaDisabled=`${!!this.disabledFocusable}`,this.setTabIndex(),ka(this)}constructor(){super(),this.disabledFocusable=!1,this.elementInternals=this.attachInternals(),this.elementInternals.role="button"}createAndInsertFormSubmissionFallbackControl(){let e=this.formSubmissionFallbackControlSlot??document.createElement("slot");e.setAttribute("name","internal"),this.shadowRoot?.appendChild(e),this.formSubmissionFallbackControlSlot=e;let r=this.formSubmissionFallbackControl??document.createElement("button");r.style.display="none",r.setAttribute("type","submit"),r.setAttribute("slot","internal"),this.formNoValidate&&r.toggleAttribute("formnovalidate",!0),this.elementInternals.form?.id&&r.setAttribute("form",this.elementInternals.form.id),this.name&&r.setAttribute("name",this.name),this.value&&r.setAttribute("value",this.value),this.formAction&&r.setAttribute("formaction",this.formAction??""),this.formEnctype&&r.setAttribute("formenctype",this.formEnctype??""),this.formMethod&&r.setAttribute("formmethod",this.formMethod??""),this.formTarget&&r.setAttribute("formtarget",this.formTarget??""),this.append(r),this.formSubmissionFallbackControl=r}formDisabledCallback(e){this.disabled=e}keypressHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}if(e.key==="Enter"||e.key===" "){this.click();return}return!0}press(){switch(this.type){case Ye.reset:{this.resetForm();break}case Ye.submit:{this.submitForm();break}}}resetForm(){this.elementInternals.form?.reset()}setTabIndex(){if(this.disabled){this.removeAttribute("tabindex");return}this.tabIndex=Number(this.getAttribute("tabindex")??0)<0?-1:0}submitForm(){if(!(!this.elementInternals.form||this.disabled||this.type!==Ye.submit)){if(!this.name&&!this.formAction&&!this.formEnctype&&!this.formAttribute&&!this.formMethod&&!this.formNoValidate&&!this.formTarget){this.elementInternals.form.requestSubmit();return}try{this.elementInternals.setFormValue(this.value??""),this.elementInternals.form.requestSubmit(this)}catch{this.createAndInsertFormSubmissionFallbackControl(),this.elementInternals.setFormValue(null),this.elementInternals.form.requestSubmit(this.formSubmissionFallbackControl)}}}};N([er],A.prototype,"defaultSlottedContent",void 0);N([F({mode:"boolean"})],A.prototype,"disabled",void 0);N([F({attribute:"disabled-focusable",mode:"boolean"})],A.prototype,"disabledFocusable",void 0);N([F({attribute:"formaction"})],A.prototype,"formAction",void 0);N([F({attribute:"form"})],A.prototype,"formAttribute",void 0);N([F({attribute:"formenctype"})],A.prototype,"formEnctype",void 0);N([F({attribute:"formmethod"})],A.prototype,"formMethod",void 0);N([F({attribute:"formnovalidate",mode:"boolean"})],A.prototype,"formNoValidate",void 0);N([F({attribute:"formtarget"})],A.prototype,"formTarget",void 0);N([F],A.prototype,"name",void 0);N([F],A.prototype,"type",void 0);N([F],A.prototype,"value",void 0);var qe=class extends A{};Lt(qe,Fe);var Fi=0;function Je(t="id-"){let e=`${t}${Fi++}`;return document.getElementById(e)?Je(t):e}var wi="adoptedStyleSheets"in document,Ti="CSSScopeRule"in window,xa=new WeakMap,ya=new Map,Ze=new WeakMap,Ir=new WeakMap,Qe=new CSSStyleSheet;function Gt(t,e=document){if(!(!e||!Li(e))){if(!wi||e instanceof HTMLElement&&!e.shadowRoot&&!Ti){let r=e===document?document.documentElement:e;Mi(t,r);return}[document,document.documentElement,document.body].includes(e)?$i(t):Oi(t,e)}}var Ai=/^[a-zA-Z_-][a-zA-Z0-9_-]*$/;function Hi(t){return Ai.test(t)?t:""}var Ci=/(;|{|}|\/\*|\*\/|@import|url\s*\(|expression\s*\(|javascript:)/i;function Di(t){return Ci.test(t)?"":t}function Rr(t){let e=xa.get(t);return e===void 0&&(e=Object.keys(t).reduce((r,o)=>{let n=Hi(o),a=Di(t[o].toString());return n&&a?`${r}--${n}:${a};`:r},""),xa.set(t,e)),e}function Li(t){return[document,document.documentElement].includes(t)||t instanceof HTMLElement&&!!t.closest("body")}function $i(t){if(t===null){document.adoptedStyleSheets.includes(Qe)&&Qe.replaceSync("");return}Qe.replaceSync(`
    html {
      ${Rr(t)}
    }
  `),document.adoptedStyleSheets.includes(Qe)||document.adoptedStyleSheets.push(Qe)}function Oi(t,e){if(t===null){e.shadowRoot&&Ze.has(e)?Ze.get(e).replaceSync(""):(delete e.dataset.fluentTheme,Pa(e));return}e.shadowRoot?Ii(e).replaceSync(`
      :host {
        ${Rr(t)}
      }
    `):(e.dataset.fluentTheme=Ri(Rr(t)),Pa(e))}function Ii(t){if(!Ze.has(t)){let e=new CSSStyleSheet;Ze.set(t,e),t.shadowRoot?.adoptedStyleSheets.push(e)}return Ze.get(t)}function Ri(t){let e=ya.get(t);if(e===void 0){e=Je("fluent-theme-");let r=new CSSStyleSheet;ya.set(t,e),r.replaceSync(`
      @scope ([data-fluent-theme="${e}"]) {
        :scope {
          ${t}
        }
      }
    `),document.adoptedStyleSheets.push(r)}return e}function Mi(t,e){let r;if(t===null){if(!Ir.has(e))return;r=Ir.get(e)}else Ir.set(e,t),r=t;for(let[o,n]of Object.entries(r))t===null?e.style.removeProperty(`--${o}`):e.style.setProperty(`--${o}`,n.toString())}var{userAgent:Ei}=navigator,zi=/\bAppleWebKit\/[\d+\.]+\b/.test(Ei);function Pa(t){if(!zi)return;let e="visibility",r="hidden",o=t.style.getPropertyValue(e);t.style.setProperty(e,r),M.process(),t.style.setProperty(e,o)}var Na=`${R.prefix}-tooltip`;var Fa=T`
  ${we("inline-flex")}

  :host(:not(:popover-open)) {
    display: none;
  }

  :host {
    --position-area: block-start;
    --position-try-options: flip-block;
    --block-offset: ${ra};
    --inline-offset: ${me};
    background: ${ee};
    border-radius: ${Ae};
    border: 1px solid ${ie};
    box-sizing: border-box;
    color: ${ae};
    display: inline-flex;
    filter: drop-shadow(0 0 2px ${xn}) drop-shadow(0 4px 8px ${yn});
    font-family: ${He};
    font-size: ${ce};
    inset: unset;
    line-height: ${se};
    margin: unset; /* Remove browser default for [popover] */
    max-width: 240px;
    overflow: visible;
    padding: 4px ${Zn} 6px;
    position: absolute;
    position-area: var(--position-area);
    position-try-fallbacks: var(--position-try-options);
    width: auto;
    z-index: 1;
  }

  @supports (inset-area: block-start) {
    :host {
      inset-area: var(--position-area);
      position-try-fallbacks: var(--position-try-options);
    }
  }

  :host(:is([positioning^='above'], [positioning^='below'], :not([positioning]))) {
    margin-block: var(--block-offset);
  }

  :host(:is([positioning^='before'], [positioning^='after'])) {
    margin-inline: var(--inline-offset);
    --position-try-options: flip-inline;
  }

  :host([positioning='above-start']) {
    --position-area: block-start span-inline-end;
  }
  :host([positioning='above']) {
    --position-area: block-start;
  }
  :host([positioning='above-end']) {
    --position-area: block-start span-inline-start;
  }
  :host([positioning='below-start']) {
    --position-area: block-end span-inline-end;
  }
  :host([positioning='below']) {
    --position-area: block-end;
  }
  :host([positioning='below-end']) {
    --position-area: block-end span-inline-start;
  }
  :host([positioning='before-top']) {
    --position-area: inline-start span-block-end;
  }
  :host([positioning='before']) {
    --position-area: inline-start;
  }
  :host([positioning='before-bottom']) {
    --position-area: inline-start span-block-start;
  }
  :host([positioning='after-top']) {
    --position-area: inline-end span-block-end;
  }
  :host([positioning='after']) {
    --position-area: inline-end;
  }
  :host([positioning='after-bottom']) {
    --position-area: inline-end span-block-start;
  }
`;var wa=j`
  <template>
    <slot></slot>
  </template>
`;var Ta={name:Na,registry:R.registry,styles:Fa,template:wa};var de=class extends pe{positioningChanged(){this.setFallbackStyles()}get anchorElement(){return ia(this,this.anchor)}get controlElement(){let e=this.anchorElement;return e?.constructor?.elementIdentity==="link"?e.control??e:e}constructor(){super(),this.elementInternals=this.attachInternals(),this.id=Je("tooltip-"),this.defaultDelay=250,this.anchor="",this.anchorPositioningStyleElement=null,this.mouseenterAnchorHandler=()=>this.showTooltip(this.delay),this.mouseleaveAnchorHandler=()=>this.hideTooltip(this.delay),this.focusAnchorHandler=()=>this.showTooltip(0),this.blurAnchorHandler=()=>this.hideTooltip(0),this.anchorPositioningReady=!1,this.elementInternals.role="tooltip"}connectedCallback(){super.connectedCallback(),this.popover??="auto",this.ariaHidden??="true";let e=this.anchorElement,r=this.controlElement;if(!e||!r)return;let o=e.style.anchorName||`--${this.anchor}`,n=r,a=n.ariaDescribedByElements??[];if(n.ariaDescribedByElements=a.includes(this)?a:[...a,this],r.addEventListener("focus",this.focusAnchorHandler),r.addEventListener("blur",this.blurAnchorHandler),r.addEventListener("mouseenter",this.mouseenterAnchorHandler),r.addEventListener("mouseleave",this.mouseleaveAnchorHandler),Or){la||(e.style.anchorName=o,this.style.positionAnchor=o);return}M.enqueue(()=>this.setFallbackStyles())}disconnectedCallback(){let e=this.controlElement;if(e){e?.removeEventListener("focus",this.focusAnchorHandler),e?.removeEventListener("blur",this.blurAnchorHandler),e?.removeEventListener("mouseenter",this.mouseenterAnchorHandler),e?.removeEventListener("mouseleave",this.mouseleaveAnchorHandler);let r=e;r.ariaDescribedByElements=(r.ariaDescribedByElements??[]).filter(o=>o!==this)}super.disconnectedCallback()}showTooltip(e=this.defaultDelay){if(!this.anchorPositioningReady){this.setFallbackStyles().then(()=>{this.showTooltip(e)});return}setTimeout(()=>{this.ariaHidden="false",this.showPopover()},e)}hideTooltip(e=this.defaultDelay){setTimeout(()=>{if(this.matches(":hover")||this.anchorElement?.matches(":hover")||this.controlElement?.matches(":hover")){this.hideTooltip(e);return}this.ariaHidden="true",this.hidePopover()},e)}async setFallbackStyles(){if(Or){this.anchorPositioningReady=!0;return}if(!this.anchorElement)return;let e=this.anchorElement.style.anchorName||`--${this.anchor}`;this.anchorPositioningStyleElement||(this.anchorPositioningStyleElement=document.createElement("style"),document.head.append(this.anchorPositioningStyleElement));let[r,o]=this.positioning?.split("-")??[];o||((r==="above"||r==="below")&&(o="centerX"),(r==="before"||r==="after")&&(o="centerY"));let n={above:"bottom: anchor(top);",below:"top: anchor(bottom);",before:"right: anchor(left);",after:"left: anchor(right);"},a=n[r]??n.above,i={start:"left: anchor(left);",end:"right: anchor(right);",top:"top: anchor(top);",bottom:"bottom: anchor(bottom);",centerX:"left: anchor(center); translate: -50% 0;",centerY:"top: anchor(center); translate: 0 -50%;"},s=i[o]??i.centerX;this.anchorPositioningStyleElement.textContent=`
      #${this.anchor} {
        anchor-name: ${e};
      }
      #${this.id} {
        inset: unset;
        position-anchor: ${e};
        position: fixed;
        ${a}
        ${s}
      }
    `,window.CSS_ANCHOR_POLYFILL&&(await window.CSS_ANCHOR_POLYFILL({elements:[this.anchorPositioningStyleElement]}),this.anchorPositioningReady=!0)}};N([F],de.prototype,"id",void 0);N([F({converter:ar})],de.prototype,"delay",void 0);N([F],de.prototype,"positioning",void 0);N([F],de.prototype,"anchor",void 0);var l={2:"#050505",4:"#0a0a0a",6:"#0f0f0f",8:"#141414",10:"#1a1a1a",12:"#1f1f1f",14:"#242424",16:"#292929",18:"#2e2e2e",20:"#333333",22:"#383838",24:"#3d3d3d",26:"#424242",28:"#474747",30:"#4d4d4d",32:"#525252",34:"#575757",36:"#5c5c5c",38:"#616161",40:"#666666",42:"#6b6b6b",44:"#707070",46:"#757575",48:"#7a7a7a",50:"#808080",52:"#858585",54:"#8a8a8a",56:"#8f8f8f",58:"#949494",60:"#999999",62:"#9e9e9e",64:"#a3a3a3",66:"#a8a8a8",68:"#adadad",70:"#b3b3b3",72:"#b8b8b8",74:"#bdbdbd",76:"#c2c2c2",78:"#c7c7c7",80:"#cccccc",82:"#d1d1d1",84:"#d6d6d6",86:"#dbdbdb",88:"#e0e0e0",90:"#e6e6e6",92:"#ebebeb",94:"#f0f0f0",96:"#f5f5f5",98:"#fafafa",99:"#fcfcfc"},w={5:"rgba(255, 255, 255, 0.05)",10:"rgba(255, 255, 255, 0.1)",20:"rgba(255, 255, 255, 0.2)",30:"rgba(255, 255, 255, 0.3)",40:"rgba(255, 255, 255, 0.4)",50:"rgba(255, 255, 255, 0.5)",60:"rgba(255, 255, 255, 0.6)",70:"rgba(255, 255, 255, 0.7)",80:"rgba(255, 255, 255, 0.8)",90:"rgba(255, 255, 255, 0.9)"},I={5:"rgba(0, 0, 0, 0.05)",10:"rgba(0, 0, 0, 0.1)",20:"rgba(0, 0, 0, 0.2)",30:"rgba(0, 0, 0, 0.3)",40:"rgba(0, 0, 0, 0.4)",50:"rgba(0, 0, 0, 0.5)",60:"rgba(0, 0, 0, 0.6)",70:"rgba(0, 0, 0, 0.7)",80:"rgba(0, 0, 0, 0.8)",90:"rgba(0, 0, 0, 0.9)"},Aa={5:"rgba(26, 26, 26, 0.05)",10:"rgba(26, 26, 26, 0.1)",20:"rgba(26, 26, 26, 0.2)",30:"rgba(26, 26, 26, 0.3)",40:"rgba(26, 26, 26, 0.4)",50:"rgba(26, 26, 26, 0.5)",60:"rgba(26, 26, 26, 0.6)",70:"rgba(26, 26, 26, 0.7)",80:"rgba(26, 26, 26, 0.8)",90:"rgba(26, 26, 26, 0.9)"},Ha={5:"rgba(31, 31, 31, 0.05)",10:"rgba(31, 31, 31, 0.1)",20:"rgba(31, 31, 31, 0.2)",30:"rgba(31, 31, 31, 0.3)",40:"rgba(31, 31, 31, 0.4)",50:"rgba(31, 31, 31, 0.5)",60:"rgba(31, 31, 31, 0.6)",70:"rgba(31, 31, 31, 0.7)",80:"rgba(31, 31, 31, 0.8)",90:"rgba(31, 31, 31, 0.9)"},Mr={5:"rgba(36, 36, 36, 0.05)",10:"rgba(36, 36, 36, 0.1)",20:"rgba(36, 36, 36, 0.2)",30:"rgba(36, 36, 36, 0.3)",40:"rgba(36, 36, 36, 0.4)",50:"rgba(36, 36, 36, 0.5)",60:"rgba(36, 36, 36, 0.6)",70:"rgba(36, 36, 36, 0.7)",80:"rgba(36, 36, 36, 0.8)",90:"rgba(36, 36, 36, 0.9)"},g="#ffffff",De="#000000";var Ca={shade50:"#130204",shade40:"#230308",shade30:"#420610",shade20:"#590815",shade10:"#690a19",primary:"#750b1c",tint10:"#861b2c",tint20:"#962f3f",tint30:"#ac4f5e",tint40:"#d69ca5",tint50:"#e9c7cd",tint60:"#f9f0f2"};var Er={shade50:"#200205",shade40:"#3b0509",shade30:"#6e0811",shade20:"#960b18",shade10:"#b10e1c",primary:"#c50f1f",tint10:"#cc2635",tint20:"#d33f4c",tint30:"#dc626d",tint40:"#eeacb2",tint50:"#f6d1d5",tint60:"#fdf3f4"},Da={shade50:"#210809",shade40:"#3f1011",shade30:"#751d1f",shade20:"#9f282b",shade10:"#bc2f32",primary:"#d13438",tint10:"#d7494c",tint20:"#dc5e62",tint30:"#e37d80",tint40:"#f1bbbc",tint50:"#f8dadb",tint60:"#fdf6f6"},La={shade50:"#230900",shade40:"#411200",shade30:"#7a2101",shade20:"#a62d01",shade10:"#c43501",primary:"#da3b01",tint10:"#de501c",tint20:"#e36537",tint30:"#e9835e",tint40:"#f4bfab",tint50:"#f9dcd1",tint60:"#fdf6f3"};var $a={shade50:"#200d03",shade40:"#3d1805",shade30:"#712d09",shade20:"#9a3d0c",shade10:"#b6480e",primary:"#ca5010",tint10:"#d06228",tint20:"#d77440",tint30:"#df8e64",tint40:"#efc4ad",tint50:"#f7dfd2",tint60:"#fdf7f4"},Oa={shade50:"#271002",shade40:"#4a1e04",shade30:"#8a3707",shade20:"#bc4b09",shade10:"#de590b",primary:"#f7630c",tint10:"#f87528",tint20:"#f98845",tint30:"#faa06b",tint40:"#fdcfb4",tint50:"#fee5d7",tint60:"#fff9f5"},Ia={shade50:"#291600",shade40:"#4d2a00",shade30:"#8f4e00",shade20:"#c26a00",shade10:"#e67e00",primary:"#ff8c00",tint10:"#ff9a1f",tint20:"#ffa83d",tint30:"#ffba66",tint40:"#ffddb3",tint50:"#ffedd6",tint60:"#fffaf5"},Ra={shade50:"#251a00",shade40:"#463100",shade30:"#835b00",shade20:"#b27c00",shade10:"#d39300",primary:"#eaa300",tint10:"#edad1c",tint20:"#efb839",tint30:"#f2c661",tint40:"#f9e2ae",tint50:"#fcefd3",tint60:"#fefbf4"},Ma={shade50:"#282400",shade40:"#4c4400",shade30:"#817400",shade20:"#c0ad00",shade10:"#e4cc00",primary:"#fde300",tint10:"#fde61e",tint20:"#fdea3d",tint30:"#feee66",tint40:"#fef7b2",tint50:"#fffad6",tint60:"#fffef5"},Ea={shade50:"#1f1900",shade40:"#3a2f00",shade30:"#6c5700",shade20:"#937700",shade10:"#ae8c00",primary:"#c19c00",tint10:"#c8a718",tint20:"#d0b232",tint30:"#dac157",tint40:"#ecdfa5",tint50:"#f5eece",tint60:"#fdfbf2"},za={shade50:"#181202",shade40:"#2e2103",shade30:"#553e06",shade20:"#745408",shade10:"#89640a",primary:"#986f0b",tint10:"#a47d1e",tint20:"#b18c34",tint30:"#c1a256",tint40:"#e0cea2",tint50:"#efe4cb",tint60:"#fbf8f2"},_a={shade50:"#170e07",shade40:"#2b1a0e",shade30:"#50301a",shade20:"#6c4123",shade10:"#804d29",primary:"#8e562e",tint10:"#9c663f",tint20:"#a97652",tint30:"#bb8f6f",tint40:"#ddc3b0",tint50:"#edded3",tint60:"#faf7f4"};var ja={shade50:"#0c1501",shade40:"#162702",shade30:"#294903",shade20:"#376304",shade10:"#427505",primary:"#498205",tint10:"#599116",tint20:"#6ba02b",tint30:"#85b44c",tint40:"#bdd99b",tint50:"#dbebc7",tint60:"#f6faf0"},Ga={shade50:"#002111",shade40:"#003d20",shade30:"#00723b",shade20:"#009b51",shade10:"#00b85f",primary:"#00cc6a",tint10:"#19d279",tint20:"#34d889",tint30:"#5ae0a0",tint40:"#a8f0cd",tint50:"#cff7e4",tint60:"#f3fdf8"},Wa={shade50:"#031a02",shade40:"#063004",shade30:"#0b5a08",shade20:"#0e7a0b",shade10:"#11910d",primary:"#13a10e",tint10:"#27ac22",tint20:"#3db838",tint30:"#5ec75a",tint40:"#a7e3a5",tint50:"#cef0cd",tint60:"#f2fbf2"},zr={shade50:"#031403",shade40:"#052505",shade30:"#094509",shade20:"#0c5e0c",shade10:"#0e700e",primary:"#107c10",tint10:"#218c21",tint20:"#359b35",tint30:"#54b054",tint40:"#9fd89f",tint50:"#c9eac9",tint60:"#f1faf1"},Va={shade50:"#021102",shade40:"#032003",shade30:"#063b06",shade20:"#085108",shade10:"#0a5f0a",primary:"#0b6a0b",tint10:"#1a7c1a",tint20:"#2d8e2d",tint30:"#4da64d",tint40:"#9ad29a",tint50:"#c6e7c6",tint60:"#f0f9f0"},Xa={shade50:"#001d1f",shade40:"#00373a",shade30:"#00666d",shade20:"#008b94",shade10:"#00a5af",primary:"#00b7c3",tint10:"#18bfca",tint20:"#32c8d1",tint30:"#58d3db",tint40:"#a6e9ed",tint50:"#cef3f5",tint60:"#f2fcfd"},Ua={shade50:"#001516",shade40:"#012728",shade30:"#02494c",shade20:"#026467",shade10:"#037679",primary:"#038387",tint10:"#159195",tint20:"#2aa0a4",tint30:"#4cb4b7",tint40:"#9bd9db",tint50:"#c7ebec",tint60:"#f0fafa"};var Ya={shade50:"#000f12",shade40:"#001b22",shade30:"#00333f",shade20:"#004555",shade10:"#005265",primary:"#005b70",tint10:"#0f6c81",tint20:"#237d92",tint30:"#4496a9",tint40:"#94c8d4",tint50:"#c3e1e8",tint60:"#eff7f9"};var Ka={shade50:"#001322",shade40:"#002440",shade30:"#004377",shade20:"#005ba1",shade10:"#006cbf",primary:"#0078d4",tint10:"#1a86d9",tint20:"#3595de",tint30:"#5caae5",tint40:"#a9d3f2",tint50:"#d0e7f8",tint60:"#f3f9fd"},qa={shade50:"#000c16",shade40:"#00172a",shade30:"#002c4e",shade20:"#003b6a",shade10:"#00467e",primary:"#004e8c",tint10:"#125e9a",tint20:"#286fa8",tint30:"#4a89ba",tint40:"#9abfdc",tint50:"#c7dced",tint60:"#f0f6fa"};var Ja={shade50:"#0d1126",shade40:"#182047",shade30:"#2c3c85",shade20:"#3c51b4",shade10:"#4760d5",primary:"#4f6bed",tint10:"#637cef",tint20:"#778df1",tint30:"#93a4f4",tint40:"#c8d1fa",tint50:"#e1e6fc",tint60:"#f7f9fe"},Qa={shade50:"#00061d",shade40:"#000c36",shade30:"#001665",shade20:"#001e89",shade10:"#0023a2",primary:"#0027b4",tint10:"#173bbd",tint20:"#3050c6",tint30:"#546fd2",tint40:"#a3b2e8",tint50:"#ccd5f3",tint60:"#f2f4fc"},Za={shade50:"#120f25",shade40:"#221d46",shade30:"#3f3682",shade20:"#5649b0",shade10:"#6656d1",primary:"#7160e8",tint10:"#8172eb",tint20:"#9184ee",tint30:"#a79cf1",tint40:"#d2ccf8",tint50:"#e7e4fb",tint60:"#f9f8fe"},el={shade50:"#0f0717",shade40:"#1c0e2b",shade30:"#341a51",shade20:"#46236e",shade10:"#532982",primary:"#5c2e91",tint10:"#6b3f9e",tint20:"#7c52ab",tint30:"#9470bd",tint40:"#c6b1de",tint50:"#e0d3ed",tint60:"#f7f4fb"};var tl={shade50:"#160418",shade40:"#29072e",shade30:"#4c0d55",shade20:"#671174",shade10:"#7a1589",primary:"#881798",tint10:"#952aa4",tint20:"#a33fb1",tint30:"#b55fc1",tint40:"#d9a7e0",tint50:"#eaceef",tint60:"#faf2fb"},rl={shade50:"#1f091d",shade40:"#3a1136",shade30:"#6d2064",shade20:"#932b88",shade10:"#af33a1",primary:"#c239b3",tint10:"#c94cbc",tint20:"#d161c4",tint30:"#da7ed0",tint40:"#edbbe7",tint50:"#f5daf2",tint60:"#fdf5fc"},ol={shade50:"#1c0b1f",shade40:"#35153a",shade30:"#63276d",shade20:"#863593",shade10:"#9f3faf",primary:"#b146c2",tint10:"#ba58c9",tint20:"#c36bd1",tint30:"#cf87da",tint40:"#e6bfed",tint50:"#f2dcf5",tint60:"#fcf6fd"},nl={shade50:"#24091b",shade40:"#441232",shade30:"#80215d",shade20:"#ad2d7e",shade10:"#cd3595",primary:"#e43ba6",tint10:"#e750b0",tint20:"#ea66ba",tint30:"#ef85c8",tint40:"#f7c0e3",tint50:"#fbddf0",tint60:"#fef6fb"};var al={shade50:"#1f0013",shade40:"#390024",shade30:"#6b0043",shade20:"#91005a",shade10:"#ac006b",primary:"#bf0077",tint10:"#c71885",tint20:"#ce3293",tint30:"#d957a8",tint40:"#eca5d1",tint50:"#f5cee6",tint60:"#fcf2f9"},ll={shade50:"#13000c",shade40:"#240017",shade30:"#43002b",shade20:"#5a003b",shade10:"#6b0045",primary:"#77004d",tint10:"#87105d",tint20:"#98246f",tint30:"#ad4589",tint40:"#d696c0",tint50:"#e9c4dc",tint60:"#faf0f6"},il={shade50:"#141313",shade40:"#252323",shade30:"#444241",shade20:"#5d5958",shade10:"#6e6968",primary:"#7a7574",tint10:"#8a8584",tint20:"#9a9594",tint30:"#afabaa",tint40:"#d7d4d4",tint50:"#eae8e8",tint60:"#faf9f9"},cl={shade50:"#0f0e0e",shade40:"#1c1b1a",shade30:"#343231",shade20:"#474443",shade10:"#54514f",primary:"#5d5a58",tint10:"#706d6b",tint20:"#84817e",tint30:"#9e9b99",tint40:"#cecccb",tint50:"#e5e4e3",tint60:"#f8f8f8"};var sl={shade50:"#111314",shade40:"#1f2426",shade30:"#3b4447",shade20:"#505c60",shade10:"#5f6d71",primary:"#69797e",tint10:"#79898d",tint20:"#89989d",tint30:"#a0adb2",tint40:"#cdd6d8",tint50:"#e4e9ea",tint60:"#f8f9fa"},dl={shade50:"#090a0b",shade40:"#111315",shade30:"#202427",shade20:"#2b3135",shade10:"#333a3f",primary:"#394146",tint10:"#4d565c",tint20:"#626c72",tint30:"#808a90",tint40:"#bcc3c7",tint50:"#dbdfe1",tint60:"#f6f7f8"};var v={red:Da,green:zr,darkOrange:La,yellow:Ma,berry:rl,lightGreen:Wa,marigold:Ra},X={darkRed:Ca,cranberry:Er,pumpkin:$a,peach:Ia,gold:Ea,brass:za,brown:_a,forest:ja,seafoam:Ga,darkGreen:Va,lightTeal:Xa,teal:Ua,steel:Ya,blue:Ka,royalBlue:qa,cornflower:Ja,navy:Qa,lavender:Za,purple:el,grape:tl,lilac:ol,pink:nl,magenta:al,plum:ll,beige:il,mink:cl,platinum:sl,anchor:dl},f={cranberry:Er,green:zr,orange:Oa};var Wt=["red","green","darkOrange","yellow","berry","lightGreen","marigold"],Vt=["darkRed","cranberry","pumpkin","peach","gold","brass","brown","forest","seafoam","darkGreen","lightTeal","teal","steel","blue","royalBlue","cornflower","navy","lavender","purple","grape","lilac","pink","magenta","plum","beige","mink","platinum","anchor"];var H={success:"green",warning:"orange",danger:"cranberry"};var et=Wt.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:v[e].tint60,[`colorPalette${r}Background2`]:v[e].tint40,[`colorPalette${r}Background3`]:v[e].primary,[`colorPalette${r}Foreground1`]:v[e].shade10,[`colorPalette${r}Foreground2`]:v[e].shade30,[`colorPalette${r}Foreground3`]:v[e].primary,[`colorPalette${r}BorderActive`]:v[e].primary,[`colorPalette${r}Border1`]:v[e].tint40,[`colorPalette${r}Border2`]:v[e].primary};return Object.assign(t,o)},{});et.colorPaletteYellowForeground1=v.yellow.shade30;et.colorPaletteRedForegroundInverted=v.red.tint20;et.colorPaletteGreenForegroundInverted=v.green.tint20;et.colorPaletteYellowForegroundInverted=v.yellow.tint40;var _i=Vt.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:X[e].tint40,[`colorPalette${r}Foreground2`]:X[e].shade30,[`colorPalette${r}BorderActive`]:X[e].primary};return Object.assign(t,o)},{}),ul={...et,..._i},ve=Object.entries(H).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:f[r].tint60,[`colorStatus${o}Background2`]:f[r].tint40,[`colorStatus${o}Background3`]:f[r].primary,[`colorStatus${o}Foreground1`]:f[r].shade10,[`colorStatus${o}Foreground2`]:f[r].shade30,[`colorStatus${o}Foreground3`]:f[r].primary,[`colorStatus${o}ForegroundInverted`]:f[r].tint30,[`colorStatus${o}BorderActive`]:f[r].primary,[`colorStatus${o}Border1`]:f[r].tint40,[`colorStatus${o}Border2`]:f[r].primary};return Object.assign(t,n)},{});ve.colorStatusDangerBackground3Hover=f[H.danger].shade10;ve.colorStatusDangerBackground3Pressed=f[H.danger].shade20;ve.colorStatusWarningForeground1=f[H.warning].shade20;ve.colorStatusWarningForeground3=f[H.warning].shade20;ve.colorStatusWarningBorder2=f[H.warning].shade20;var pl=t=>({colorNeutralForeground1:l[14],colorNeutralForeground1Hover:l[14],colorNeutralForeground1Pressed:l[14],colorNeutralForeground1Selected:l[14],colorNeutralForeground2:l[26],colorNeutralForeground2Hover:l[14],colorNeutralForeground2Pressed:l[14],colorNeutralForeground2Selected:l[14],colorNeutralForeground2BrandHover:t[80],colorNeutralForeground2BrandPressed:t[70],colorNeutralForeground2BrandSelected:t[80],colorNeutralForeground3:l[38],colorNeutralForeground3Hover:l[26],colorNeutralForeground3Pressed:l[26],colorNeutralForeground3Selected:l[26],colorNeutralForeground3BrandHover:t[80],colorNeutralForeground3BrandPressed:t[70],colorNeutralForeground3BrandSelected:t[80],colorNeutralForeground4:l[44],colorNeutralForeground5:l[38],colorNeutralForeground5Hover:l[14],colorNeutralForeground5Pressed:l[14],colorNeutralForeground5Selected:l[14],colorNeutralForegroundDisabled:l[74],colorNeutralForegroundInvertedDisabled:w[40],colorBrandForegroundLink:t[70],colorBrandForegroundLinkHover:t[60],colorBrandForegroundLinkPressed:t[40],colorBrandForegroundLinkSelected:t[70],colorNeutralForeground2Link:l[26],colorNeutralForeground2LinkHover:l[14],colorNeutralForeground2LinkPressed:l[14],colorNeutralForeground2LinkSelected:l[14],colorCompoundBrandForeground1:t[80],colorCompoundBrandForeground1Hover:t[70],colorCompoundBrandForeground1Pressed:t[60],colorBrandForeground1:t[80],colorBrandForeground2:t[70],colorBrandForeground2Hover:t[60],colorBrandForeground2Pressed:t[30],colorNeutralForeground1Static:l[14],colorNeutralForegroundStaticInverted:g,colorNeutralForegroundInverted:g,colorNeutralForegroundInvertedHover:g,colorNeutralForegroundInvertedPressed:g,colorNeutralForegroundInvertedSelected:g,colorNeutralForegroundInverted2:g,colorNeutralForegroundOnBrand:g,colorNeutralForegroundInvertedLink:g,colorNeutralForegroundInvertedLinkHover:g,colorNeutralForegroundInvertedLinkPressed:g,colorNeutralForegroundInvertedLinkSelected:g,colorBrandForegroundInverted:t[100],colorBrandForegroundInvertedHover:t[110],colorBrandForegroundInvertedPressed:t[100],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:g,colorNeutralBackground1Hover:l[96],colorNeutralBackground1Pressed:l[88],colorNeutralBackground1Selected:l[92],colorNeutralBackground2:l[98],colorNeutralBackground2Hover:l[94],colorNeutralBackground2Pressed:l[86],colorNeutralBackground2Selected:l[90],colorNeutralBackground3:l[96],colorNeutralBackground3Hover:l[92],colorNeutralBackground3Pressed:l[84],colorNeutralBackground3Selected:l[88],colorNeutralBackground4:l[94],colorNeutralBackground4Hover:l[98],colorNeutralBackground4Pressed:l[96],colorNeutralBackground4Selected:g,colorNeutralBackground5:l[92],colorNeutralBackground5Hover:l[96],colorNeutralBackground5Pressed:l[94],colorNeutralBackground5Selected:l[98],colorNeutralBackground6:l[90],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:l[92],colorNeutralBackground7Pressed:l[84],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:l[99],colorNeutralBackgroundInverted:l[16],colorNeutralBackgroundInvertedHover:l[24],colorNeutralBackgroundInvertedPressed:l[12],colorNeutralBackgroundInvertedSelected:l[22],colorNeutralBackgroundStatic:l[20],colorNeutralBackgroundAlpha:w[50],colorNeutralBackgroundAlpha2:w[80],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:l[96],colorSubtleBackgroundPressed:l[88],colorSubtleBackgroundSelected:l[92],colorSubtleBackgroundLightAlphaHover:w[70],colorSubtleBackgroundLightAlphaPressed:w[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:I[10],colorSubtleBackgroundInvertedPressed:I[30],colorSubtleBackgroundInvertedSelected:I[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:l[94],colorNeutralBackgroundDisabled2:g,colorNeutralBackgroundInvertedDisabled:w[10],colorNeutralStencil1:l[90],colorNeutralStencil2:l[98],colorNeutralStencil1Alpha:I[10],colorNeutralStencil2Alpha:I[5],colorBackgroundOverlay:I[40],colorScrollbarOverlay:I[50],colorBrandBackground:t[80],colorBrandBackgroundHover:t[70],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[80],colorCompoundBrandBackgroundHover:t[70],colorCompoundBrandBackgroundPressed:t[60],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[160],colorBrandBackground2Hover:t[150],colorBrandBackground2Pressed:t[130],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:g,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:l[98],colorNeutralCardBackgroundHover:g,colorNeutralCardBackgroundPressed:l[96],colorNeutralCardBackgroundSelected:l[92],colorNeutralCardBackgroundDisabled:l[94],colorNeutralStrokeAccessible:l[38],colorNeutralStrokeAccessibleHover:l[34],colorNeutralStrokeAccessiblePressed:l[30],colorNeutralStrokeAccessibleSelected:t[80],colorNeutralStroke1:l[82],colorNeutralStroke1Hover:l[78],colorNeutralStroke1Pressed:l[70],colorNeutralStroke1Selected:l[74],colorNeutralStroke2:l[88],colorNeutralStroke3:l[94],colorNeutralStroke4:l[92],colorNeutralStroke4Hover:l[88],colorNeutralStroke4Pressed:l[84],colorNeutralStroke4Selected:l[92],colorNeutralStrokeSubtle:l[88],colorNeutralStrokeOnBrand:g,colorNeutralStrokeOnBrand2:g,colorNeutralStrokeOnBrand2Hover:g,colorNeutralStrokeOnBrand2Pressed:g,colorNeutralStrokeOnBrand2Selected:g,colorBrandStroke1:t[80],colorBrandStroke2:t[140],colorBrandStroke2Hover:t[120],colorBrandStroke2Pressed:t[80],colorBrandStroke2Contrast:t[140],colorCompoundBrandStroke:t[80],colorCompoundBrandStrokeHover:t[70],colorCompoundBrandStrokePressed:t[60],colorNeutralStrokeDisabled:l[88],colorNeutralStrokeDisabled2:l[92],colorNeutralStrokeInvertedDisabled:w[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:I[5],colorNeutralStrokeAlpha2:w[20],colorStrokeFocus1:g,colorStrokeFocus2:De,colorNeutralShadowAmbient:"rgba(0,0,0,0.12)",colorNeutralShadowKey:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.06)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.07)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.20)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.24)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var tt={borderRadiusNone:"0",borderRadiusSmall:"2px",borderRadiusMedium:"4px",borderRadiusLarge:"6px",borderRadiusXLarge:"8px",borderRadius2XLarge:"12px",borderRadius3XLarge:"16px",borderRadius4XLarge:"24px",borderRadius5XLarge:"32px",borderRadius6XLarge:"40px",borderRadiusCircular:"10000px"};var Xt={curveAccelerateMax:"cubic-bezier(0.9,0.1,1,0.2)",curveAccelerateMid:"cubic-bezier(1,0,1,1)",curveAccelerateMin:"cubic-bezier(0.8,0,0.78,1)",curveDecelerateMax:"cubic-bezier(0.1,0.9,0.2,1)",curveDecelerateMid:"cubic-bezier(0,0,0,1)",curveDecelerateMin:"cubic-bezier(0.33,0,0.1,1)",curveEasyEaseMax:"cubic-bezier(0.8,0,0.2,1)",curveEasyEase:"cubic-bezier(0.33,0,0.67,1)",curveLinear:"cubic-bezier(0,0,1,1)"};var Ut={durationUltraFast:"50ms",durationFaster:"100ms",durationFast:"150ms",durationNormal:"200ms",durationGentle:"250ms",durationSlow:"300ms",durationSlower:"400ms",durationUltraSlow:"500ms"};var rt={fontSizeBase100:"10px",fontSizeBase200:"12px",fontSizeBase300:"14px",fontSizeBase400:"16px",fontSizeBase500:"20px",fontSizeBase600:"24px",fontSizeHero700:"28px",fontSizeHero800:"32px",fontSizeHero900:"40px",fontSizeHero1000:"68px"},ot={lineHeightBase100:"14px",lineHeightBase200:"16px",lineHeightBase300:"20px",lineHeightBase400:"22px",lineHeightBase500:"28px",lineHeightBase600:"32px",lineHeightHero700:"36px",lineHeightHero800:"40px",lineHeightHero900:"52px",lineHeightHero1000:"92px"},nt={fontWeightRegular:400,fontWeightMedium:500,fontWeightSemibold:600,fontWeightBold:700},at={fontFamilyBase:"'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",fontFamilyMonospace:"Consolas, 'Courier New', Courier, monospace",fontFamilyNumeric:"Bahnschrift, 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif"};var x={none:"0",xxs:"2px",xs:"4px",sNudge:"6px",s:"8px",mNudge:"10px",m:"12px",l:"16px",xl:"20px",xxl:"24px",xxxl:"32px"},Yt={spacingHorizontalNone:x.none,spacingHorizontalXXS:x.xxs,spacingHorizontalXS:x.xs,spacingHorizontalSNudge:x.sNudge,spacingHorizontalS:x.s,spacingHorizontalMNudge:x.mNudge,spacingHorizontalM:x.m,spacingHorizontalL:x.l,spacingHorizontalXL:x.xl,spacingHorizontalXXL:x.xxl,spacingHorizontalXXXL:x.xxxl},Kt={spacingVerticalNone:x.none,spacingVerticalXXS:x.xxs,spacingVerticalXS:x.xs,spacingVerticalSNudge:x.sNudge,spacingVerticalS:x.s,spacingVerticalMNudge:x.mNudge,spacingVerticalM:x.m,spacingVerticalL:x.l,spacingVerticalXL:x.xl,spacingVerticalXXL:x.xxl,spacingVerticalXXXL:x.xxxl};var lt={strokeWidthThin:"1px",strokeWidthThick:"2px",strokeWidthThicker:"3px",strokeWidthThickest:"4px"};function Le(t,e,r=""){return{[`shadow2${r}`]:`0 0 2px ${t}, 0 1px 2px ${e}`,[`shadow4${r}`]:`0 0 2px ${t}, 0 2px 4px ${e}`,[`shadow8${r}`]:`0 0 2px ${t}, 0 4px 8px ${e}`,[`shadow16${r}`]:`0 0 2px ${t}, 0 8px 16px ${e}`,[`shadow28${r}`]:`0 0 8px ${t}, 0 14px 28px ${e}`,[`shadow64${r}`]:`0 0 8px ${t}, 0 32px 64px ${e}`}}var gl=t=>{let e=pl(t);return{...tt,...rt,...ot,...at,...nt,...lt,...Yt,...Kt,...Ut,...Xt,...e,...ul,...ve,...Le(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Le(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var qt={10:"#061724",20:"#082338",30:"#0a2e4a",40:"#0c3b5e",50:"#0e4775",60:"#0f548c",70:"#115ea3",80:"#0f6cbd",90:"#2886de",100:"#479ef5",110:"#62abf5",120:"#77b7f7",130:"#96c6fa",140:"#b4d6fa",150:"#cfe4fa",160:"#ebf3fc"};var U=Wt.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:v[e].shade40,[`colorPalette${r}Background2`]:v[e].shade30,[`colorPalette${r}Background3`]:v[e].primary,[`colorPalette${r}Foreground1`]:v[e].tint30,[`colorPalette${r}Foreground2`]:v[e].tint40,[`colorPalette${r}Foreground3`]:v[e].tint20,[`colorPalette${r}BorderActive`]:v[e].tint30,[`colorPalette${r}Border1`]:v[e].primary,[`colorPalette${r}Border2`]:v[e].tint20};return Object.assign(t,o)},{});U.colorPaletteRedForeground3=v.red.tint30;U.colorPaletteRedBorder2=v.red.tint30;U.colorPaletteGreenForeground3=v.green.tint40;U.colorPaletteGreenBorder2=v.green.tint40;U.colorPaletteDarkOrangeForeground3=v.darkOrange.tint30;U.colorPaletteDarkOrangeBorder2=v.darkOrange.tint30;U.colorPaletteRedForegroundInverted=v.red.primary;U.colorPaletteGreenForegroundInverted=v.green.primary;U.colorPaletteYellowForegroundInverted=v.yellow.shade30;var _r=Vt.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:X[e].shade30,[`colorPalette${r}Foreground2`]:X[e].tint40,[`colorPalette${r}BorderActive`]:X[e].tint30};return Object.assign(t,o)},{});_r.colorPaletteDarkRedBackground2=X.darkRed.shade20;_r.colorPalettePlumBackground2=X.plum.shade20;var hl={...U,..._r},te=Object.entries(H).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:f[r].shade40,[`colorStatus${o}Background2`]:f[r].shade30,[`colorStatus${o}Background3`]:f[r].primary,[`colorStatus${o}Foreground1`]:f[r].tint30,[`colorStatus${o}Foreground2`]:f[r].tint40,[`colorStatus${o}Foreground3`]:f[r].tint20,[`colorStatus${o}BorderActive`]:f[r].tint30,[`colorStatus${o}ForegroundInverted`]:f[r].shade10,[`colorStatus${o}Border1`]:f[r].primary,[`colorStatus${o}Border2`]:f[r].tint20};return Object.assign(t,n)},{});te.colorStatusDangerBackground3Hover=f[H.danger].shade10;te.colorStatusDangerBackground3Pressed=f[H.danger].shade20;te.colorStatusDangerForeground3=f[H.danger].tint40;te.colorStatusDangerBorder2=f[H.danger].tint30;te.colorStatusSuccessForeground3=f[H.success].tint40;te.colorStatusSuccessBorder2=f[H.success].tint40;te.colorStatusWarningForegroundInverted=f[H.warning].shade20;var it=gl(qt);var fl=t=>({colorNeutralForeground1:g,colorNeutralForeground1Hover:g,colorNeutralForeground1Pressed:g,colorNeutralForeground1Selected:g,colorNeutralForeground2:l[84],colorNeutralForeground2Hover:g,colorNeutralForeground2Pressed:g,colorNeutralForeground2Selected:g,colorNeutralForeground2BrandHover:t[100],colorNeutralForeground2BrandPressed:t[90],colorNeutralForeground2BrandSelected:t[100],colorNeutralForeground3:l[68],colorNeutralForeground3Hover:l[84],colorNeutralForeground3Pressed:l[84],colorNeutralForeground3Selected:l[84],colorNeutralForeground3BrandHover:t[100],colorNeutralForeground3BrandPressed:t[90],colorNeutralForeground3BrandSelected:t[100],colorNeutralForeground4:l[60],colorNeutralForeground5:l[68],colorNeutralForeground5Hover:g,colorNeutralForeground5Pressed:g,colorNeutralForeground5Selected:g,colorNeutralForegroundDisabled:l[36],colorNeutralForegroundInvertedDisabled:w[40],colorBrandForegroundLink:t[100],colorBrandForegroundLinkHover:t[110],colorBrandForegroundLinkPressed:t[90],colorBrandForegroundLinkSelected:t[100],colorNeutralForeground2Link:l[84],colorNeutralForeground2LinkHover:g,colorNeutralForeground2LinkPressed:g,colorNeutralForeground2LinkSelected:g,colorCompoundBrandForeground1:t[100],colorCompoundBrandForeground1Hover:t[110],colorCompoundBrandForeground1Pressed:t[90],colorBrandForeground1:t[100],colorBrandForeground2:t[110],colorBrandForeground2Hover:t[130],colorBrandForeground2Pressed:t[160],colorNeutralForeground1Static:l[14],colorNeutralForegroundStaticInverted:g,colorNeutralForegroundInverted:l[14],colorNeutralForegroundInvertedHover:l[14],colorNeutralForegroundInvertedPressed:l[14],colorNeutralForegroundInvertedSelected:l[14],colorNeutralForegroundInverted2:l[14],colorNeutralForegroundOnBrand:g,colorNeutralForegroundInvertedLink:g,colorNeutralForegroundInvertedLinkHover:g,colorNeutralForegroundInvertedLinkPressed:g,colorNeutralForegroundInvertedLinkSelected:g,colorBrandForegroundInverted:t[80],colorBrandForegroundInvertedHover:t[70],colorBrandForegroundInvertedPressed:t[60],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:l[16],colorNeutralBackground1Hover:l[24],colorNeutralBackground1Pressed:l[12],colorNeutralBackground1Selected:l[22],colorNeutralBackground2:l[12],colorNeutralBackground2Hover:l[20],colorNeutralBackground2Pressed:l[8],colorNeutralBackground2Selected:l[18],colorNeutralBackground3:l[8],colorNeutralBackground3Hover:l[16],colorNeutralBackground3Pressed:l[4],colorNeutralBackground3Selected:l[14],colorNeutralBackground4:l[4],colorNeutralBackground4Hover:l[12],colorNeutralBackground4Pressed:De,colorNeutralBackground4Selected:l[10],colorNeutralBackground5:De,colorNeutralBackground5Hover:l[8],colorNeutralBackground5Pressed:l[2],colorNeutralBackground5Selected:l[6],colorNeutralBackground6:l[20],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:l[10],colorNeutralBackground7Pressed:l[4],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:l[16],colorNeutralBackgroundInverted:g,colorNeutralBackgroundInvertedHover:l[96],colorNeutralBackgroundInvertedPressed:l[88],colorNeutralBackgroundInvertedSelected:l[92],colorNeutralBackgroundStatic:l[24],colorNeutralBackgroundAlpha:Aa[50],colorNeutralBackgroundAlpha2:Ha[70],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:l[22],colorSubtleBackgroundPressed:l[18],colorSubtleBackgroundSelected:l[20],colorSubtleBackgroundLightAlphaHover:Mr[80],colorSubtleBackgroundLightAlphaPressed:Mr[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:I[10],colorSubtleBackgroundInvertedPressed:I[30],colorSubtleBackgroundInvertedSelected:I[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:l[8],colorNeutralBackgroundDisabled2:l[16],colorNeutralBackgroundInvertedDisabled:w[10],colorNeutralStencil1:l[34],colorNeutralStencil2:l[20],colorNeutralStencil1Alpha:w[10],colorNeutralStencil2Alpha:w[5],colorBackgroundOverlay:I[50],colorScrollbarOverlay:w[60],colorBrandBackground:t[70],colorBrandBackgroundHover:t[80],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[100],colorCompoundBrandBackgroundHover:t[110],colorCompoundBrandBackgroundPressed:t[90],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[20],colorBrandBackground2Hover:t[40],colorBrandBackground2Pressed:t[10],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:g,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:l[20],colorNeutralCardBackgroundHover:l[24],colorNeutralCardBackgroundPressed:l[18],colorNeutralCardBackgroundSelected:l[22],colorNeutralCardBackgroundDisabled:l[8],colorNeutralStrokeAccessible:l[68],colorNeutralStrokeAccessibleHover:l[74],colorNeutralStrokeAccessiblePressed:l[70],colorNeutralStrokeAccessibleSelected:t[100],colorNeutralStroke1:l[40],colorNeutralStroke1Hover:l[46],colorNeutralStroke1Pressed:l[42],colorNeutralStroke1Selected:l[44],colorNeutralStroke2:l[32],colorNeutralStroke3:l[24],colorNeutralStroke4:l[24],colorNeutralStroke4Hover:l[18],colorNeutralStroke4Pressed:l[14],colorNeutralStroke4Selected:l[24],colorNeutralStrokeSubtle:l[4],colorNeutralStrokeOnBrand:l[16],colorNeutralStrokeOnBrand2:g,colorNeutralStrokeOnBrand2Hover:g,colorNeutralStrokeOnBrand2Pressed:g,colorNeutralStrokeOnBrand2Selected:g,colorBrandStroke1:t[100],colorBrandStroke2:t[50],colorBrandStroke2Hover:t[50],colorBrandStroke2Pressed:t[30],colorBrandStroke2Contrast:t[50],colorCompoundBrandStroke:t[100],colorCompoundBrandStrokeHover:t[110],colorCompoundBrandStrokePressed:t[90],colorNeutralStrokeDisabled:l[26],colorNeutralStrokeDisabled2:l[24],colorNeutralStrokeInvertedDisabled:w[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:w[10],colorNeutralStrokeAlpha2:w[20],colorStrokeFocus1:De,colorStrokeFocus2:g,colorNeutralShadowAmbient:"rgba(0,0,0,0.24)",colorNeutralShadowKey:"rgba(0,0,0,0.28)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.12)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.40)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.48)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var ml=t=>{let e=fl(t);return{...tt,...rt,...ot,...at,...nt,...lt,...Yt,...Kt,...Ut,...Xt,...e,...hl,...te,...Le(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Le(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var ct=ml(qt);qe.define(Sa);Ke.define(va);de.define(Ta);var vl=window.matchMedia("(prefers-color-scheme: dark)"),bl=()=>Gt(vl.matches?ct:it);bl();vl.addEventListener("change",bl);
