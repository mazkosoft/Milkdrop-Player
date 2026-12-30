/* MilkDrop Player — isolated, embeddable retro media components. */
(() => {
 const base=new URL('.',document.currentScript.src);
 class MilkdropEmbed extends HTMLElement {
   static get observedAttributes(){return ['mode','src','title','media','controls','preset','variant','color','accent','lang'];}
   constructor(){super();this.attachShadow({mode:'open'});this._pending=new Map();this._sequence=0;this._onMessage=this._onMessage.bind(this);}
   connectedCallback(){
     if(this._frame)return;
     this.shadowRoot.innerHTML='<style>:host{display:block;position:relative;width:100%;height:clamp(240px,56vw,620px);min-width:0;box-sizing:border-box;border-radius:6px;overflow:hidden;clip-path:inset(0 round 6px)} :host([mode=mini]){height:86px}:host([mode=mini][variant=strip]){height:70px}:host([mode=mini][variant=ultra]){height:34px}:host([mode=mini][variant=capsule]){height:52px}:host([mode=mini][variant=transport]){height:46px}:host([mode=mini][variant=lcd]){height:118px}:host([mode=mini][variant=square]){height:322px}:host([mode=mini][variant=desktop]){height:154px}:host([mode=mini][variant=ultra]){border-radius:4px;clip-path:inset(0 round 4px)}:host([mode=mini][variant=capsule]){border-radius:6px;clip-path:inset(0 round 6px)}:host([mode=mini][variant=transport]){border-radius:6px;clip-path:inset(0 round 6px)}:host([data-visual-open]){overflow:visible;clip-path:none;z-index:50}:host([data-visual-open]) iframe{position:absolute;inset:0 auto auto 0;z-index:1;box-shadow:0 5px 15px #0006} :host([hidden]){display:none} iframe{display:block;width:100%;height:100%;border:0;background:transparent;border-radius:inherit}</style><iframe allow="autoplay; fullscreen; microphone" allowtransparency="true" allowfullscreen title="MilkDrop Player"></iframe>';
     this._frame=this.shadowRoot.querySelector('iframe');
     window.addEventListener('message',this._onMessage);this._resizeObserver=new ResizeObserver(()=>this._resizeVisual());this._resizeObserver.observe(this);this._load();
   }
   disconnectedCallback(){this._resizeObserver?.disconnect();this._visualExpanded=false;this.removeAttribute('data-visual-open');window.removeEventListener('message',this._onMessage);for(const pending of this._pending.values()){clearTimeout(pending.timer);pending.reject(new Error('Player disconnected'));}this._pending.clear();this._frame?.remove();this._frame=null;}
   attributeChangedCallback(name,oldValue,newValue){if(oldValue===newValue||!this._frame)return;if(name==='color'||name==='accent'){this._sendTheme();return;}if(name==='lang'){this._sendLang();return;}this._load();}
   _sendTheme(){if(this._themePending)return;this._themePending=true;queueMicrotask(()=>{this._themePending=false;if(this._ready&&this._frame)this._frame.contentWindow.postMessage({type:'milkdrop:theme',theme:{color:this.getAttribute('color'),accent:this.getAttribute('accent')}},this._origin==='null'?'*':this._origin);});}
   _sendLang(){const v=this.getAttribute('lang');if(this._ready&&this._frame&&(v==='en'||v==='zh'))this._frame.contentWindow.postMessage({type:'milkdrop:lang',lang:v},this._origin==='null'?'*':this._origin);}
   _load(){
     this._ready=false;
     if(this._visualExpanded){this._visualExpanded=false;this.removeAttribute('data-visual-open');this._frame.style.removeProperty('height');}
     for(const pending of this._pending.values()){clearTimeout(pending.timer);pending.reject(new Error('Player reloaded'));}this._pending.clear();
     const url=new URL('index.html',base);
     url.searchParams.set('embed','1');
     url.searchParams.set('mode',this.localName==='milkdrop-visualizer'?'visual':this.getAttribute('mode')||'auto');
     for(const key of ['src','title','media','controls','preset','variant','color','accent','lang'])if(this.hasAttribute(key)){const value=this.getAttribute(key);url.searchParams.set(key,key==='src'?new URL(value,document.baseURI).href:value);}
     this._origin=url.origin;
     this._frame.src=url.href;
   }
   _resizeVisual(){if(!this._visualExpanded||!this._frame)return;const w=this.clientWidth;this._frame.style.height=(Math.round(this.getBoundingClientRect().height)+w)+'px';}
   _onMessage(event){
     if(event.source!==this._frame?.contentWindow||event.origin!==this._origin)return;
     const msg=event.data;
     if(msg?.type==='milkdrop:mini-visual'&&typeof msg.open==='boolean'){
       if(msg.open&&!this._visualExpanded){this._visualExpanded=true;this.setAttribute('data-visual-open','');this._resizeVisual();}
       else if(!msg.open&&this._visualExpanded){this._visualExpanded=false;this.removeAttribute('data-visual-open');this._frame.style.removeProperty('height');}
       return;
     }
     if(msg?.type==='milkdrop:ready'){this._ready=true;this._sendTheme();this._sendLang();this.dispatchEvent(new Event('ready'));return;}
     if(msg?.type!=='milkdrop:reply')return;
     const pending=this._pending.get(msg.id);if(!pending)return;
     this._pending.delete(msg.id);clearTimeout(pending.timer);
     if(msg.error)pending.reject(new Error(msg.error));else pending.resolve(msg.result);
   }
   command(method,...args){
     if(!this._ready)return Promise.reject(new Error('Wait for the ready event'));
     return new Promise((resolve,reject)=>{
       const id=String(++this._sequence),timer=setTimeout(()=>{this._pending.delete(id);reject(new Error('Player command timed out'));},30000);
       this._pending.set(id,{resolve,reject,timer});this._frame.contentWindow.postMessage({type:'milkdrop:command',id,method,args},this._origin==='null'?'*':this._origin);
     });
   }
   setTheme(theme={}){for(const key of ['color','accent']){if(theme[key]==null)this.removeAttribute(key);else this.setAttribute(key,String(theme[key]));}return this.command('setTheme',theme);}
   setLanguage(lang){if(lang==='en'||lang==='zh'){this.setAttribute('lang',lang);this._sendLang();}}
   addSource(item){return this.command('addSource',{...item,src:new URL(item.src,document.baseURI).href});}
   play(){return this.command('play');} pause(){return this.command('pause');}
   next(){return this.command('next');} previous(){return this.command('previous');}
   seek(time){return this.command('seek',time);} setVolume(volume){return this.command('setVolume',volume);}
   setPreset(name){return this.command('setPreset',name);} getPresets(){return this.command('getPresets');}
   randomPreset(){return this.command('randomPreset');} savePlaylist(){return this.command('savePlaylist');} clearPlaylist(){return this.command('clearPlaylist');}
   getState(){return this.command('getState');} openPresets(){return this.command('openPresets');}
 }
 if(!customElements.get('milkdrop-player'))customElements.define('milkdrop-player',MilkdropEmbed);
 if(!customElements.get('milkdrop-visualizer'))customElements.define('milkdrop-visualizer',class extends MilkdropEmbed{});
})();