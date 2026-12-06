/** iOS browsers attach manual AutoFill controls to ordinary form inputs. */
export function usesIOSWordEditor(userAgent, maxTouchPoints=0){
 return /iPhone|iPad|iPod/.test(userAgent)||(/Macintosh/.test(userAgent)&&maxTouchPoints>1);
}

export function singleLineWord(value,limit=40){
 return String(value).replace(/\r\n?|\n/g,' ').slice(0,limit);
}

/** Retain the input API used by the game while editing plain text, not form data. */
export function mountWordEntry(input,{userAgent=navigator.userAgent,maxTouchPoints=navigator.maxTouchPoints}={}){
 if(!usesIOSWordEditor(userAgent,maxTouchPoints))return input;
 const doc=input.ownerDocument,editor=doc.createElement('div'),form=input.form;
 editor.contentEditable='plaintext-only';
 if(editor.contentEditable!=='plaintext-only')return input;
 for(const attribute of input.attributes){
  if(!['type','maxlength','value','placeholder','disabled','readonly'].includes(attribute.name))editor.setAttribute(attribute.name,attribute.value);
 }
 editor.setAttribute('role','textbox');
 editor.setAttribute('aria-multiline','false');
 const label=doc.querySelector('label[for="'+input.id+'"]');
 if(label){label.id ||= input.id+'-label';editor.setAttribute('aria-labelledby',label.id);}
 const limit=input.maxLength>0?input.maxLength:40;
 let disabled=!!input.disabled,readOnly=!!input.readOnly;
 function syncEditable(){
  editor.contentEditable=disabled||readOnly?'false':'plaintext-only';
  editor.tabIndex=disabled?-1:0;
  editor.setAttribute('aria-disabled',String(disabled));
  editor.setAttribute('aria-readonly',String(readOnly));
  if(disabled&&doc.activeElement===editor)editor.blur();
 }
 Object.defineProperties(editor,{
  value:{get:()=>editor.textContent,set:value=>{editor.textContent=String(value??'');}},
  disabled:{get:()=>disabled,set:value=>{disabled=!!value;syncEditable();}},
  readOnly:{get:()=>readOnly,set:value=>{readOnly=!!value;syncEditable();}},
  placeholder:{get:()=>editor.getAttribute('data-placeholder')??'',set:value=>editor.setAttribute('data-placeholder',value)},
 });
 editor.value=input.value;editor.placeholder=input.placeholder;syncEditable();
 function normalize(){
  const text=editor.textContent,clean=singleLineWord(text,limit);
  if(text===clean&&(clean||editor.childNodes.length===0))return;
  const selection=doc.getSelection();let offset=clean.length;
  if(selection?.rangeCount&&editor.contains(selection.anchorNode)){
   const before=selection.getRangeAt(0).cloneRange();before.selectNodeContents(editor);before.setEnd(selection.anchorNode,selection.anchorOffset);
   offset=singleLineWord(before.toString(),limit).length;
  }
  editor.textContent=clean;
  if(doc.activeElement===editor&&selection){
   const caret=doc.createRange();
   if(editor.firstChild)caret.setStart(editor.firstChild,Math.min(offset,clean.length));else caret.setStart(editor,0);
   caret.collapse(true);selection.removeAllRanges();selection.addRange(caret);
  }
 }
 function commit(event){
  if(event.isComposing||event.keyCode===229)return;
  event.preventDefault();
  if(!disabled&&!readOnly)form?.requestSubmit();
 }
 editor.addEventListener('keydown',event=>{if(event.key==='Enter')commit(event);});
 editor.addEventListener('beforeinput',event=>{if(['insertParagraph','insertLineBreak'].includes(event.inputType))commit(event);});
 editor.addEventListener('input',event=>{if(!event.isComposing)normalize();});
 editor.addEventListener('compositionend',normalize);
 editor.addEventListener('paste',event=>{
  if(!event.clipboardData||disabled||readOnly)return;
  event.preventDefault();
  const text=singleLineWord(event.clipboardData.getData('text/plain'),limit),selection=doc.getSelection();
  if(selection?.rangeCount&&editor.contains(selection.getRangeAt(0).commonAncestorContainer)){
   const range=selection.getRangeAt(0);range.deleteContents();const node=doc.createTextNode(text);range.insertNode(node);range.setStartAfter(node);range.collapse(true);selection.removeAllRanges();selection.addRange(range);
  }else editor.textContent+=text;
  normalize();editor.dispatchEvent(new Event('input',{bubbles:true}));
 });
 input.replaceWith(editor);
 label?.addEventListener('click',()=>{if(!disabled)editor.focus();});
 return editor;
}
