(()=>{
"use strict";
const _print = x => console.log(x && typeof x==="object" && Object.hasOwn(x,"$luma_ref") ? x.text : x);
function _assert(ok){if(!ok)throw Error("Test fehlgeschlagen")}
const _len = x => Array.isArray(x) ? x.length : [...x].length;
// Only arrays allocated by _append can be exclusive. Reading a list gives
// up exclusivity, including when it escapes via an argument or a loop.
const _exclusive = new WeakSet();
function _share(xs){_exclusive.delete(xs);return xs}
function _remove(xs,v){return xs.filter(x=>!_equal(x,v))}
// Keep external JSON objects with a "tag" field distinct from Luma options.
const _optionBrand=Symbol("Luma.Option");
function _option(v){
 return v===undefined?{[_optionBrand]:true,tag:"None"}:{[_optionBrand]:true,tag:"Some",value:v};
}
function _wire(data){
 return JSON.stringify(data,(_,v)=>{
  while(v&&v[_optionBrand])v=v.tag==="Some"?v.value:null;
  return v;
 });
}
function _append(xs,v){
 if(!_exclusive.has(xs)){xs=xs.slice();_exclusive.add(xs)}
 xs.push(v);
 return xs;
}
function _number(x,int){
 if((x|0)===x)return x;
 if(!Number.isFinite(x)||int&&!Number.isSafeInteger(x)) throw Error("Ungültiges Rechenergebnis oder Überlauf");
 return x;
}
function _at(xs,i){
 if(i<0||i>=xs.length) throw Error("Listenindex außerhalb des Bereichs");
 return xs[i];
}
let x=0,y=0,angle=0,ink="#8762ff";
function _color(c){if(!/^#[0-9a-f]{6}$/i.test(c))throw Error("Farbe muss #RRGGBB sein");ink=c}
function _turn(deg){angle+=deg*Math.PI/180}
function _forward(d){
 const a=x,b=y;
 x+=Math.cos(angle)*d;y+=Math.sin(angle)*d;
 if(typeof globalThis.drawLine==="function")globalThis.drawLine(a,b,x,y,ink);
 else console.log("Linie",a,b,x,y,ink);
}
function _equal(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&_equal(a[k],b[k]));
}
// Shared language preference for Luma pages on the same origin.
function preferredLanguage(useBrowser=false){
 const query=new URLSearchParams(location.search).get("lang");
 let stored;
 try {stored=localStorage.getItem("luma.language")}catch{}
 for(const candidate of [query,stored,useBrowser?navigator.language:undefined]){
  const lang=candidate?.toLowerCase().split("-")[0];
  if(lang==="de"||lang==="en")return lang;

 }
 return "en";
}
function rememberLanguage(lang){
 document.documentElement.lang=lang;
 try {localStorage.setItem("luma.language",lang)}catch{}
}
function chooseLanguage(lang){
 rememberLanguage(lang);
 try {
  const url=new URL(location.href);
  url.searchParams.set("lang",lang);
  history.replaceState(history.state,"",url);
 }catch{}
}

let _catalog={
  "Luma – Programmiersprache für das Web": "Luma – A programming language for the web",
  "Luma Startseite": "Luma home",
  "Sprache": "Language",
  "Beispiele": "Examples",
  "Eine experimentelle Programmiersprache für das Web. Luma übersetzt deinen Code in JavaScript und nutzt ganz normales CSS.": "An experimental programming language for the web. Luma compiles your code to JavaScript and uses standard CSS.",
  "Loslegen": "Get started",
  "Code ansehen": "View code",
  "Kleeblattknoten": "Trefoil knot",
  "Schleife": "Loop",
  "Wellenring": "Wave ring",
  "Vorige Grafik": "Previous graphic",
  "Nächste Grafik": "Next graphic",
  "Die Sprache": "The language",
  "Mit Luma schreibst du kleine Programme für das Terminal und interaktive Webseiten. Auch diese Seite ist in Luma und CSS geschrieben.": "Use Luma to write small command-line programs and interactive websites. This site is built with Luma and CSS.",
  "Typen und Werte": "Types and values",
  "Jede Variable braucht einen Startwert. Bei let alter = 16 erkennt der Compiler den Typ Int selbst. Du kannst ihn auch ausdrücklich angeben, etwa mit let alter: Int = 16. Einen null-Wert gibt es in Luma nicht.": "Every variable needs an initial value. In let age = 16, the compiler infers the type Int. You can also specify it explicitly with let age: Int = 16. Luma has no null value.",
  "HTML und CSS": "HTML and CSS",
  "Im app-Block werden aus h1, p oder button echte HTML-Elemente. Eine CSS-Datei bindest du mit import ein. Ihr Inhalt bleibt beim Übersetzen unverändert.": "Inside an app block, h1, p and button become HTML elements. Use import to link a CSS file. The compiler leaves your CSS unchanged.",
  "Daten und Backend": "Data and backends",
  "Mit use http kannst du Daten von einer API abrufen und an sie senden. Für Textnachrichten über WebSockets gibt es use socket. Du entscheidest selbst, welcher Server die Anfragen beantwortet.": "Use the http module to send and receive data through an API, or the socket module to exchange text messages over WebSockets. You choose the server that handles requests.",
  "Stand der Version 1.0 Beta": "What's in the 1.0 beta",
  "Der Compiler ist in Rust geschrieben und läuft im Playground über WebAssembly. Im Terminal führt Luma Programme mit einer eingebauten Laufzeit aus. Mit luma dev kannst du Web-Apps lokal entwickeln. Die Beta unterstützt eigene Datentypen, Komponenten und lokale Python-Importe über eine experimentelle Bridge.": "The compiler is written in Rust and runs in the Playground using WebAssembly. Luma includes a runtime for terminal programs. Run luma dev to develop web apps locally. The beta supports custom types, components and local Python imports through an experimental bridge.",
  "Funktion": "Function",
  "Liste": "List",
  "Web-App": "Web app",
  "Die Funktion berechnet das Quadrat einer ganzen Zahl. Die Schleife übergibt ihr nacheinander die Werte 1 bis 4.": "This function squares an integer. The loop calls it once for each number from 1 to 4.",
  "Mit let bleibt die Liste unverändert. Die Summe darf sich ändern, deshalb steht vor ihr var.": "The list stays fixed with let. The running total changes, so it uses var.",
  "Ein Klick verändert den Wert von zahl. Mit state aktualisiert Luma den Text im Absatz automatisch.": "Each click changes count. With state, Luma updates the paragraph automatically.",
  "Im Playground schreiben": "Try the Playground",
  "Ergebnis": "Result",
  "Jeder Klick erhöht die Zahl um eins.": "Each click adds one to the count.",
  "Luma 1.0 Beta herunterladen": "Download Luma 1.0 Beta",
  "Quellcode mit Beispielen · ZIP": "Source code and examples · ZIP",
  "Compiler installieren": "Install the compiler",
  "Für die Installation brauchst du Rust mit Cargo und einen C-Compiler. Auf dem Mac liefern die Xcode Command Line Tools den C-Compiler. Entpacke das ZIP und öffne im Terminal den Ordner mit der Datei Cargo.toml.": "You need Rust with Cargo and a C compiler. On macOS, the Xcode Command Line Tools provide the C compiler. Extract the ZIP and open the folder containing Cargo.toml in your terminal.",
  "Ein Beispiel ausführen": "Run an example",
  "Prüfe im selben Ordner das Fibonacci-Beispiel und starte es dann.": "In the same folder, check the Fibonacci example and then run it.",
  "Für die ersten Schritte im Browser brauchst du keine lokale Installation.": "You can also get started in the browser without installing anything.",
  "Playground öffnen": "Open Playground",
  "Quelltext dieser Seite": "Page source",
  "Nach oben ↑": "Back to top ↑",
  "fn quadrat(x: Int) = x * x\n\nfor i in 1..4 {\n    print(quadrat(i))\n}": "fn square(x: Int) = x * x\n\nfor i in 1..4 {\n    print(square(i))\n}",
  "let werte = [4, 8, 12]\nvar summe = 0\n\nfor wert in werte {\n    summe += wert\n}\nprint(summe)": "let values = [4, 8, 12]\nvar total = 0\n\nfor value in values {\n    total += value\n}\nprint(total)",
  "use web\nstate zahl = 0\n\napp {\n    p(zahl)\n    button(\"Weiter\") { zahl += 1 }\n}": "use web\nstate count = 0\n\napp {\n    p(count)\n    button(\"Next\") { count += 1 }\n}",
  "Neu in Beta 2.1": "New in Beta 2.1",
  "Luma 1.0 Beta 2.4 herunterladen": "Download Luma 1.0 Beta 2.4",
  "Luma kann jetzt Terminal-Eingaben lesen, Dateien mit Freigabe speichern und große Listen im Browser abschnittsweise anzeigen. Das Quellpaket enthält unter anderem einen Chat und einen SSH-Client für OpenSSH.": "Luma can now read terminal input, save files with permission and display large lists in sections in the browser. The source archive includes a chat and an SSH client for OpenSSH.",
  "Neu in Beta 3": "New in Beta 3",
  "Luma 1.0 Beta 3.1 herunterladen": "Download Luma 1.0 Beta 3.1",
  "Windows · ZIP herunterladen": "Windows · Download ZIP",
  "Linux · ZIP herunterladen": "Linux · Download ZIP",
  "Beta 3 markiert Fehler im Quelltext. Der Chat lädt verpasste Nachrichten seitenweise nach. Für kleine Rechenprogramme gibt es einen experimentellen nativen Build.": "Beta 3 points to errors in your source. The chat example catches up on missed messages one page at a time. Try the experimental native build for small integer programs."
}
;
let _language=preferredLanguage();
if (/^(de|en)$/i.test(new URLSearchParams(location.search).get("lang"))) rememberLanguage(_language);
const _sourceTitle=document.title;
function _translate(text){
 return _language==="en" && typeof text==="string" && Object.hasOwn(_catalog,text) ? _catalog[text] : text;
}
function _locale(){
 document.documentElement.lang=_language;
 document.title=_translate(_sourceTitle);
}
_locale();
function _switchLanguage(){
 _language=_language==="de"?"en":"de";
 chooseLanguage(_language);
 _locale();
 _update();
}
window.addEventListener("pageshow",e=>{
 if(e.persisted){_language=preferredLanguage();_locale();_update()}
});
/*DEV_CATALOG*/function _field(obj,k){
 if(typeof KeyboardEvent!=="undefined"&&obj instanceof KeyboardEvent && k==="key")return obj.key;
 if(obj instanceof Error && k==="message")return obj.message;
 if(!Object.hasOwn(obj,k)) throw Error("Feld fehlt: "+k);
 return obj[k];
}
function _typed(x,t,d){
 if(d>0){
  if(!Array.isArray(x))throw Error("JSON-Liste erwartet");
  return x.map(v=>_typed(v,t,d-1));
 }
 if(t==="Json"||t==="Bool"&&typeof x==="boolean"||t==="Text"&&typeof x==="string"||
    t==="Int"&&Number.isSafeInteger(x)||t==="Float"&&Number.isFinite(x))return x;
 throw Error("Antwort hat falschen Typ. Erwartet: "+t);
}
function _stored(key){
 const value=localStorage.getItem(key);
 return _option(value===null?undefined:value);
}
let _path="",_cells=new Map(),_seen,_counts;
function _component(site,render){
 const prefix=_path+"/"+site;
 const n=_counts.get(prefix)||0;
 _counts.set(prefix,n+1);
 const prev=_path;
 _path=prefix+"."+n;
 const state=_cells.get(_path)||Object.create(null);
 _seen.set(_path,state);
 try{render(state)}finally{_path=prev}
}
function _keyed(parent,site,id,ids,render){
 if(ids.has(id))throw Error("Duplicate key: "+id);
 ids.add(id);parent._keyed=true;
 const prev=_path,first=parent.childNodes.length;
 _path+=JSON.stringify([site,id]);
 try{
  render();
  for(let i=first;i<parent.childNodes.length;i++){
   const child=parent.childNodes[i];
   child._key=child._key??_path+":"+(i-first);
  }
 }finally{_path=prev}
}
let _view,_queued=false;
async function _act(fn,...args){
 const msg=document.getElementById("luma-error");
 if(msg)msg.textContent="";
 try{await fn(...args)}
 catch(e){if(msg)msg.textContent=e.message;else console.error(e)}
}
function _events(node,handlers){
 for(const k of Object.keys(node._handlers||{}))node["on"+k]=null;
 node._handlers=handlers;
 if(!handlers)return;
 for(const [k,fn] of Object.entries(handlers)){
  node["on"+k]=e=>{
   if(!node.isConnected)return;
   if(k==="submit")e.preventDefault();
   let arg=e;
   if(k==="timeupdate")arg=node.currentTime;
   if(k==="input"||k==="change"){
    if(k==="input"&&node._binding)node._binding(e);
    arg=node.value;
   }
   if(k==="error")arg=node.error?.message||"Resource could not be loaded";
   return _act(fn,arg);
  };
 }
}
function _el(parent,tag,attrs,text,children,click){
 if(typeof _translate==="function"){
  if(tag==="languageSwitch"){
   tag="button";click=_switchLanguage;
   const english=_language==="en";
   text=english?"DE":"EN";
   attrs={class:"language-switch",lang:english?"de":"en","aria-label":english?"Auf Deutsch wechseln":"Switch to English"};
  }else if(attrs.translate!=="no"){
   text=_translate(text);
   for(const k of ["title","aria-label","placeholder","alt"])if(Object.hasOwn(attrs,k))attrs[k]=_translate(attrs[k]);
  }
 }
 const node=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs)){
  if(k==="_handlers")continue;
  if(k==="bind"||k==="deferRender")continue;
  if(["href","src","action","formaction"].includes(k.toLowerCase())&&
   !["https:","http:","mailto:","tel:","file:"].includes(new URL(v,document.baseURI).protocol))
    throw Error("Ungültiges URL-Protokoll");
  // Only attach a media URL to a committed node. A detached fresh video
  // otherwise starts a second request on every timeupdate.
  if(k.toLowerCase()==="src"&&["video","audio","track","source"].includes(tag.toLowerCase())){
   node._mediaSrc=String(v);continue;
  }
  if(k.startsWith("aria-"))node.setAttribute(k,String(v));else if(v!==false)node.setAttribute(k,v===true?"":String(v));
 }
 if(text!=="")node.textContent=String(text);
 children(node);
 if(tag==="select"&&Object.hasOwn(attrs,"value"))node.value=attrs.value;
 if(attrs.bind){
  const property=typeof attrs.bind[0]==="boolean"?"checked":"value";
  node[property]=attrs.bind[0];
  node.oninput=e=>attrs.bind[1](e.target[property],attrs.deferRender);
 }
 node._binding=node.oninput;
 _events(node,attrs._handlers);
 if(click){
  node.type="button";node._forced=!!attrs.disabled;
  node.onclick=async e=>{
   const button=e.currentTarget;
   button._pending=true;button.disabled=true;
   try{await _act(click)}finally{button._pending=false;button.disabled=!!button._forced}
  };
 }
 parent.append(node);
}
// Keep existing controls, focus and selection while updating the DOM.
function _patch(old,fresh){
 if(old.nodeName!==fresh.nodeName){old.replaceWith(fresh);return}
 if(old.nodeType===3){if(old.data!==fresh.data)old.data=fresh.data;return}
 if(old._mediaSrc!==undefined||fresh._mediaSrc!==undefined){
  old._mediaSrc=fresh._mediaSrc;
  if(old._mediaSrc===undefined)old.removeAttribute("src");
 }
 if(old.hasAttributes())for(const k of old.getAttributeNames())if(!(k==="src"&&fresh._mediaSrc!==undefined)&&!(k==="open"&&old.tagName==="DETAILS")&&!fresh.hasAttribute(k)&&!(old._pending&&k==="disabled"))old.removeAttribute(k);
 if(fresh.hasAttributes())for(const k of fresh.getAttributeNames())if(old.getAttribute(k)!==fresh.getAttribute(k))old.setAttribute(k,fresh.getAttribute(k));
 if(fresh.onclick)old._forced=fresh._forced;
 if(old._handlers&&!fresh._handlers)_events(old,undefined);
 old._binding=fresh._binding;
 old.oninput=old._binding;
 old.onclick=fresh.onclick;
 if(fresh._handlers)_events(old,fresh._handlers);
 if(old.onscroll||fresh.onscroll)old.onscroll=fresh.onscroll;
 if(old._keyed||fresh._keyed){
  const scroll=old.hasAttribute("data-anchor")&&old.scrollHeight>old.clientHeight;
  const anchor=scroll&&Array.from(old.children).find(n=>n._key&&n.getBoundingClientRect().bottom>=old.getBoundingClientRect().top);
  const y=anchor&&anchor.getBoundingClientRect().top;
  old._keyed=fresh._keyed;
  const a=Array.from(old.childNodes),b=Array.from(fresh.childNodes);
  if(a.length===b.length && a.every((node,i)=>node._key===b[i]._key)){
   for(let i=0;i<a.length;i++)_patch(a[i],b[i]);
  }else{
  const keys=new Map(),plain=[];
  for(const n of a)if(n._key)keys.set(n._key,n);else plain.push(n);
  let at=0;
  for(let i=0;i<b.length;i++){
   const v=b[i],n=v._key?keys.get(v._key):plain[at++];
   const ref=old.childNodes[i]||null;
   if(!n){old.insertBefore(v,ref);continue}
   if(n!==ref){
    if(old.moveBefore && old.isConnected)old.moveBefore(n,ref);
    else old.insertBefore(n,ref);
   }
   _patch(n,v);
  }
  while(old.childNodes.length>b.length)old.lastChild.remove();
  }
  if(anchor&&anchor.isConnected)old.scrollTop+=anchor.getBoundingClientRect().top-y;
 }else{
  let a=old.firstChild,b=fresh.firstChild;
  while(a&&b){
   // replaceWith moves b out of fresh, so save both siblings first.
   const next=a.nextSibling,nextB=b.nextSibling;
   _patch(a,b);
   a=next;b=nextB;
  }
  while(a){const next=a.nextSibling;a.remove();a=next}
  while(b){const next=b.nextSibling;old.append(b);b=next}
 }
 if(old.tagName==="INPUT"&&old.type==="checkbox"&&old._binding){
  if(old.checked!==fresh.checked)old.checked=fresh.checked;
 }else if((old._binding||["INPUT","SELECT"].includes(old.tagName)&&fresh.hasAttribute("value")&&fresh.type!=="file")&&old.value!==fresh.value)old.value=fresh.value;
}
function _render(){
 const root=document.getElementById("luma-root"),next=root.cloneNode(false);
 _seen=new Map();_counts=new Map();
 const focus=document.activeElement;
 _view(next);_patch(root,next);
 for(const el of root.querySelectorAll("video,audio,source,track")){
  if(el._mediaSrc!==undefined&&el.getAttribute("src")!==el._mediaSrc)el.setAttribute("src",el._mediaSrc);
 }
 // Changing a nested <source> does not by itself restart resource selection.
 for(const el of root.querySelectorAll("video,audio")){
  const sources=el.hasAttribute("src")?"":Array.from(el.children).filter(n=>n.tagName==="SOURCE").map(n=>n.outerHTML).join("");
  if(el._sources!==undefined&&el._sources!==sources&&!el.hasAttribute("src"))el.load();
  el._sources=sources;
 }
 if(focus&&focus!==document.body&&focus.isConnected&&focus!==document.activeElement)focus.focus({preventScroll:true});
 const previous=_cells;_cells=_seen;
 for(const [id,cell] of previous)if(!_cells.has(id)&&cell.dispose)_act(cell.dispose);
 for(const [id,cell] of _cells)if(!previous.has(id)&&cell.start)_act(cell.start);
}
function _update(){
 if(!_view||_queued)return;
 _queued=true;
 queueMicrotask(()=>{_queued=false;try{_render()}catch(e){document.getElementById("luma-error").textContent=e.message}});
}
function _start(view,mount){
 window.addEventListener("hashchange",_update);window.addEventListener("resize",_update);
 _view=view;
 _act(async()=>{_render();await mount()});
}
/*@12*/let v_system=0;
/*@13*/let v_form=0;
/*@14*/let v_example=0;
/*@15*/const v_shapes=[("sign.svg#form1"),("sign.svg#form2"),("sign.svg#form3")];
/*@16*/const v_titles=[("Kleeblattknoten"),("Schleife"),("Wellenring")];
/*@17*/const v_numbers=[("01"),("02"),("03")];
/*@18*/const v_snippets=[("fn quadrat(x: Int) = x * x\n\nfor i in 1..4 {\n    print(quadrat(i))\n}"),("let werte = [4, 8, 12]\nvar summe = 0\n\nfor wert in werte {\n    summe += wert\n}\nprint(summe)"),("use web\nstate zahl = 0\n\napp {\n    p(zahl)\n    button(\"Weiter\") { zahl += 1 }\n}")];
/*@19*/const v_outputs=[("1   4   9   16"),("24"),("Jeder Klick erhöht die Zahl um eins.")];
/*@20*/const v_notes=[("Die Funktion berechnet das Quadrat einer ganzen Zahl. Die Schleife übergibt ihr nacheinander die Werte 1 bis 4."),("Mit let bleibt die Liste unverändert. Die Summe darf sich ändern, deshalb steht vor ihr var."),("Ein Klick verändert den Wert von zahl. Mit state aktualisiert Luma den Text im Absatz automatisch.")];
_start(parent=>{_el(parent,'div',{['class']:("download-strip")},'',parent=>{_el(parent,'span',{},("Downloads"),parent=>{},false);
_el(parent,'a',{['href']:("install-beta.sh"),['download']:("install-beta.sh")},("macOS · Apple Silicon · 2.4"),parent=>{},false);
_el(parent,'a',{['href']:("Luma-1.0.0-beta.3.1-Windows-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Windows-x64.zip")},("Windows x64 · 3.1 Preview · ZIP"),parent=>{},false);
_el(parent,'a',{['href']:("Luma-1.0.0-beta.3.1-Linux-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Linux-x64.zip")},("Linux x64 · 3.1 Preview · ZIP"),parent=>{},false);
},false);
_el(parent,'header',{['id']:("anfang")},'',parent=>{_el(parent,'a',{['href']:("#anfang"),['class']:("brand"),['aria-label']:("Luma Startseite")},'',parent=>{_el(parent,'img',{['src']:("sign.svg"),['alt']:("")},'',parent=>{},false);
_el(parent,'span',{},("Luma"),parent=>{},false);
},false);
_el(parent,'nav',{['aria-label']:("Navigation")},'',parent=>{_el(parent,'a',{['href']:("docs.html")},("Loslegen"),parent=>{},false);
_el(parent,'a',{['href']:("docs.html")},("Docs"),parent=>{},false);
_el(parent,'a',{['href']:("benchmark.html")},("Benchmark"),parent=>{},false);
_el(parent,'a',{['href']:("#installation")},("Downloads"),parent=>{},false);
},false);
_el(parent,'languageSwitch',{},'',parent=>{},false);
_el(parent,'a',{['href']:("playground.html"),['class']:("external")},("Playground"),parent=>{},false);
},false);
_el(parent,'main',{},'',parent=>{_el(parent,'section',{['class']:("hero")},'',parent=>{_el(parent,'div',{['class']:("intro")},'',parent=>{_el(parent,'h1',{},("Luma"),parent=>{_el(parent,'span',{['class']:("dot")},("."),parent=>{},false);
},false);
_el(parent,'p',{},("Eine experimentelle Programmiersprache für das Web. Luma übersetzt deinen Code in JavaScript und nutzt ganz normales CSS."),parent=>{},false);
_el(parent,'div',{['class']:("actions")},'',parent=>{_el(parent,'a',{['class']:("primary"),['href']:("#installation")},("Downloads"),parent=>{},false);
_el(parent,'a',{['class']:("code-link"),['href']:("docs.html")},("Loslegen"),parent=>{},false);
_el(parent,'a',{['class']:("editor-link"),['href']:("#vscode")},("VS Code"),parent=>{},false);
},false);
},false);
_el(parent,'figure',{},'',parent=>{_el(parent,'img',{['src']:_at(_share(v_shapes),v_form),['alt']:_at(_share(v_titles),v_form),['width']:560,['height']:560},'',parent=>{},false);
_el(parent,'figcaption',{},'',parent=>{_el(parent,'button',{['aria-label']:("Vorige Grafik")},("←"),parent=>{},async()=>{
/*@57*/v_form=_number((_number((v_form+2),true)%3),true);_update();
}
);
_el(parent,'span',{['aria-live']:("polite")},(("Fig. ")+_at(_share(v_numbers),v_form)),parent=>{},false);
_el(parent,'button',{['aria-label']:("Nächste Grafik")},("→"),parent=>{},async()=>{
/*@59*/v_form=_number((_number((v_form+1),true)%3),true);_update();
}
);
},false);
},false);
},false);
_el(parent,'section',{['id']:("sprache"),['class']:("split")},'',parent=>{_el(parent,'h2',{},("Die Sprache"),parent=>{},false);
_el(parent,'div',{['class']:("prose")},'',parent=>{_el(parent,'p',{},("Mit Luma schreibst du kleine Programme für das Terminal und interaktive Webseiten. Auch diese Seite ist in Luma und CSS geschrieben."),parent=>{},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("Typen und Werte"),parent=>{},false);
_el(parent,'p',{},("Jede Variable braucht einen Startwert. Bei let alter = 16 erkennt der Compiler den Typ Int selbst. Du kannst ihn auch ausdrücklich angeben, etwa mit let alter: Int = 16. Einen null-Wert gibt es in Luma nicht."),parent=>{},false);
},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("HTML und CSS"),parent=>{},false);
_el(parent,'p',{},("Im app-Block werden aus h1, p oder button echte HTML-Elemente. Eine CSS-Datei bindest du mit import ein. Ihr Inhalt bleibt beim Übersetzen unverändert."),parent=>{},false);
},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("Daten und Backend"),parent=>{},false);
_el(parent,'p',{},("Mit use http kannst du Daten von einer API abrufen und an sie senden. Für Textnachrichten über WebSockets gibt es use socket. Du entscheidest selbst, welcher Server die Anfragen beantwortet."),parent=>{},false);
},false);
_el(parent,'details',{['lang']:("de")},'',parent=>{_el(parent,'summary',{},("Neu in Beta 2.3"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Mit use media steuerst du Audio und Video direkt in Luma. Das Beispiel Apps/Player im Quellpaket merkt sich die Position und startet die nächste Folge."),parent=>{},false);
},false);
_el(parent,'details',{['lang']:("en")},'',parent=>{_el(parent,'summary',{},("New in Beta 2.3"),parent=>{},false);
_el(parent,'p',{},("Use media to control video and audio in Luma. Apps/Player in the source download remembers your position and starts the next episode."),parent=>{},false);
},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("Neu in Beta 3"),parent=>{},false);
_el(parent,'p',{},("Beta 3 markiert Fehler im Quelltext. Der Chat lädt verpasste Nachrichten seitenweise nach. Für kleine Rechenprogramme gibt es einen experimentellen nativen Build."),parent=>{},false);
},false);
},false);
},false);
_el(parent,'section',{['id']:("beispiele"),['class']:("split")},'',parent=>{_el(parent,'div',{},'',parent=>{_el(parent,'h2',{},("Beispiele"),parent=>{},false);
_el(parent,'p',{['class']:("note")},_at(_share(v_notes),v_example),parent=>{},false);
_el(parent,'a',{['class']:("external"),['href']:("playground.html")},("Im Playground schreiben"),parent=>{},false);
},false);
_el(parent,'div',{},'',parent=>{_el(parent,'div',{['class']:("tabs")},'',parent=>{_el(parent,'button',{['class']:_at(_share(v_numbers),v_example),['data-id']:("01")},("Funktion"),parent=>{},async()=>{
/*@101*/v_example=0;_update();
}
);
_el(parent,'button',{['class']:_at(_share(v_numbers),v_example),['data-id']:("02")},("Liste"),parent=>{},async()=>{
/*@102*/v_example=1;_update();
}
);
_el(parent,'button',{['class']:_at(_share(v_numbers),v_example),['data-id']:("03")},("Web-App"),parent=>{},async()=>{
/*@103*/v_example=2;_update();
}
);
},false);
_el(parent,'pre',{['aria-live']:("polite")},_at(_share(v_snippets),v_example),parent=>{},false);
_el(parent,'div',{['class']:("out")},'',parent=>{_el(parent,'span',{},("Ergebnis"),parent=>{},false);
_el(parent,'code',{},_at(_share(v_outputs),v_example),parent=>{},false);
},false);
},false);
},false);
_el(parent,'section',{['id']:("installation"),['class']:("split")},'',parent=>{_el(parent,'div',{},'',parent=>{_el(parent,'h2',{},("Installation"),parent=>{},false);
_el(parent,'div',{['class']:("jump")},'',parent=>{_el(parent,'a',{['href']:("benchmark.html")},("Benchmark · Beta 3"),parent=>{},false);
_el(parent,'a',{['href']:("#updates")},("Updates"),parent=>{},false);
_el(parent,'a',{['href']:("Luma-1.0.0-beta.3.1-Windows-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Windows-x64.zip")},("Windows · ZIP herunterladen"),parent=>{},false);
_el(parent,'a',{['href']:("Luma-1.0.0-beta.3.1-Linux-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Linux-x64.zip")},("Linux · ZIP herunterladen"),parent=>{},false);
_el(parent,'a',{['href']:("#vscode")},("VS Code"),parent=>{},false);
_el(parent,'a',{['href']:("#quelle")},("Quellcode mit Beispielen · ZIP"),parent=>{},false);
},false);
},false);
_el(parent,'div',{['class']:("setup")},'',parent=>{_el(parent,'p',{['lang']:("en")},("The installers and luma --update provide Beta 2.4 on all three platforms. To try Beta 3.1, download the Windows or Linux ZIP or build from source on macOS."),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Die Installer und luma --update liefern auf allen drei Plattformen Beta 2.4. Zum Testen von Beta 3.1 nutze das Windows- oder Linux-ZIP oder baue auf dem Mac aus dem Quellcode."),parent=>{},false);
_el(parent,'a',{['href']:("#quelle"),['class']:("external"),['lang']:("en")},("Beta 3.1 · Source ZIP"),parent=>{},false);
_el(parent,'a',{['href']:("#quelle"),['class']:("external"),['lang']:("de")},("Beta 3.1 · Quellcode-ZIP"),parent=>{},false);
_el(parent,'div',{['class']:("tabs systems"),['role']:("group"),['aria-label']:("System")},'',parent=>{_el(parent,'button',{['aria-pressed']:(v_system===0)},("macOS"),parent=>{},async()=>{
/*@130*/v_system=0;_update();
}
);
_el(parent,'button',{['aria-pressed']:(v_system===1)},("Windows"),parent=>{},async()=>{
/*@131*/v_system=1;_update();
}
);
_el(parent,'button',{['aria-pressed']:(v_system===2)},("Linux"),parent=>{},async()=>{
/*@132*/v_system=2;_update();
}
);
},false);
_el(parent,'div',{['class']:("guide"),['aria-live']:("polite")},'',parent=>{if((v_system===0)){_el(parent,'h3',{},("macOS · Apple Silicon"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne das Terminal und führe den Befehl aus. Er installiert die für deinen Mac veröffentlichte Beta in ~/.local/bin. Die Version kann vom Quellcode unten abweichen."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Run this in Terminal to install the published beta for your Mac in ~/.local/bin. The version may differ from the source download below."),parent=>{},false);
_el(parent,'pre',{['class']:("command")},("curl -fsSL https://luma.ukysdev.de/install.sh | sh"),parent=>{},false);
_el(parent,'a',{['href']:("https://luma.ukysdev.de/install.sh"),['class']:("external"),['lang']:("de")},("Installationsskript ansehen"),parent=>{},false);
_el(parent,'a',{['href']:("https://luma.ukysdev.de/install.sh"),['class']:("external"),['lang']:("en")},("View installation script"),parent=>{},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("PATH · Terminal"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne ein neues Terminal. Falls luma in zsh weiterhin fehlt, lade die Einstellungen neu."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Open a new terminal. If zsh still cannot find luma, reload your settings."),parent=>{},false);
_el(parent,'pre',{},("source ~/.zshrc"),parent=>{},false);
},false);
}if((v_system===1)){_el(parent,'h3',{},("Windows · x64"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne PowerShell. Der Installer installiert Luma im Benutzerprofil. Der Windows-Build ist experimentell."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Open PowerShell. The installer adds Luma to your user profile. The Windows build is experimental."),parent=>{},false);
_el(parent,'pre',{['class']:("command")},("irm https://luma.ukysdev.de/install.ps1 | iex"),parent=>{},false);
_el(parent,'a',{['href']:("install.ps1"),['class']:("external")},("install.ps1"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("In Git Bash kannst du den Shell-Befehl verwenden."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("In Git Bash you can use the shell command."),parent=>{},false);
_el(parent,'pre',{},("curl -fsSL https://luma.ukysdev.de/install.sh | sh"),parent=>{},false);
_el(parent,'a',{['class']:("primary"),['href']:("Luma-1.0.0-beta.3.1-Windows-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Windows-x64.zip")},("Luma 1.0.0-beta.3.1 · Windows ZIP"),parent=>{},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("PowerShell · luma.exe"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Falls das Skript gesperrt ist, entpacke das ZIP und starte die EXE im entpackten Ordner."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("If PowerShell blocks the script, run Luma directly from the extracted folder."),parent=>{},false);
_el(parent,'pre',{},(".\\luma.exe --version"),parent=>{},false);
},false);
}if((v_system===2)){_el(parent,'h3',{},("Linux · x64"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne ein Terminal. Du brauchst curl und unzip. Luma wird ohne sudo in ~/.local/bin installiert."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Open a terminal with curl and unzip available. Luma installs into ~/.local/bin without sudo."),parent=>{},false);
_el(parent,'pre',{['class']:("command")},("curl -fsSL https://luma.ukysdev.de/install.sh | sh"),parent=>{},false);
_el(parent,'a',{['href']:("install.sh"),['class']:("external")},("install.sh"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Alternativ kannst du das ZIP entpacken und im Ordner sh install.sh ausführen."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Alternatively, extract the ZIP and run sh install.sh in the extracted folder."),parent=>{},false);
_el(parent,'a',{['class']:("primary"),['href']:("Luma-1.0.0-beta.3.1-Linux-x64.zip"),['download']:("Luma-1.0.0-beta.3.1-Linux-x64.zip")},("Luma 1.0.0-beta.3.1 · Linux ZIP"),parent=>{},false);
_el(parent,'details',{},'',parent=>{_el(parent,'summary',{},("PATH · Terminal"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Füge das Installationsverzeichnis für die aktuelle Bash- oder Zsh-Sitzung zum Suchpfad hinzu."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Add the installation folder to the search path for the current Bash or Zsh session."),parent=>{},false);
_el(parent,'pre',{},("export PATH=\"$HOME/.local/bin:$PATH\""),parent=>{},false);
},false);
}},false);
_el(parent,'h3',{['lang']:("de")},("Installation prüfen"),parent=>{},false);
_el(parent,'h3',{['lang']:("en")},("Check the installation"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne ein neues Terminal und prüfe die installierte Version."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Open a new terminal to check the installed version."),parent=>{},false);
_el(parent,'pre',{},("luma --version"),parent=>{},false);
_el(parent,'h3',{['lang']:("de")},("Erste Website starten"),parent=>{},false);
_el(parent,'h3',{['lang']:("en")},("Start your first website"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Erstelle ein Projekt und starte den lokalen Server. Mit Strg+C beendest du ihn."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Create a project and start the local server. Press Ctrl+C to stop it."),parent=>{},false);
_el(parent,'pre',{},("luma new hello\ncd hello\nluma dev"),parent=>{},false);
_el(parent,'h3',{['id']:("updates")},("Updates"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Luma prüft den Kanal für dein System. Erst eine dort veröffentlichte neuere Version lässt sich per Update installieren."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Luma checks the channel for your system. An update requires a newer release published on that channel."),parent=>{},false);
_el(parent,'pre',{},("luma --check-update\nluma --update"),parent=>{},false);
_el(parent,'h3',{['id']:("vscode")},("VS Code"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Die Erweiterung erkennt .luma-Dateien und hebt die Syntax hervor. Mit installiertem Luma kannst du Programme direkt im Editor starten und Fehlermeldungen sehen."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("The extension recognizes .luma files and highlights syntax. With Luma installed, you can run programs and see diagnostics in the editor."),parent=>{},false);
_el(parent,'a',{['href']:("Luma-VSCode.vsix"),['download']:("Luma-VSCode.vsix"),['class']:("primary"),['lang']:("de")},("Luma für VS Code · VSIX"),parent=>{},false);
_el(parent,'a',{['href']:("Luma-VSCode.vsix"),['download']:("Luma-VSCode.vsix"),['class']:("primary"),['lang']:("en")},("Luma for VS Code · VSIX"),parent=>{},false);
_el(parent,'p',{['lang']:("de")},("Öffne in VS Code die Erweiterungen. Wähle im Menü „…“ den Eintrag „Aus VSIX installieren…“ und öffne die heruntergeladene Datei."),parent=>{},false);
_el(parent,'p',{['lang']:("en")},("Open Extensions in VS Code. In the … menu, choose “Install from VSIX…” and select the downloaded file."),parent=>{},false);
_el(parent,'h3',{['id']:("quelle")},("Quellcode mit Beispielen · ZIP"),parent=>{},false);
_el(parent,'p',{},("Für die Installation brauchst du Rust mit Cargo und einen C-Compiler. Auf dem Mac liefern die Xcode Command Line Tools den C-Compiler. Entpacke das ZIP und öffne im Terminal den Ordner mit der Datei Cargo.toml."),parent=>{},false);
_el(parent,'a',{['href']:("Luma-1.0.0-beta.3.1.zip"),['download']:("Luma-1.0.0-beta.3.1.zip"),['class']:("external")},("Luma 1.0 Beta 3.1 herunterladen"),parent=>{},false);
_el(parent,'pre',{},("cargo install --path . --locked --force"),parent=>{},false);
_el(parent,'p',{},("Für die ersten Schritte im Browser brauchst du keine lokale Installation."),parent=>{},false);
_el(parent,'a',{['href']:("playground.html"),['class']:("external")},("Playground öffnen"),parent=>{},false);
},false);
},false);
},false);
_el(parent,'footer',{},'',parent=>{_el(parent,'a',{['href']:("#anfang"),['class']:("brand")},'',parent=>{_el(parent,'img',{['src']:("sign.svg"),['alt']:("")},'',parent=>{},false);
_el(parent,'span',{},("Luma"),parent=>{},false);
},false);
_el(parent,'a',{['href']:("main.luma"),['download']:("main.luma")},("Quelltext dieser Seite"),parent=>{},false);
_el(parent,'a',{['href']:("#anfang")},("Nach oben ↑"),parent=>{},false);
},false);
},async()=>{});
})();