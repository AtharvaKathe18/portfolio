// Chrome changes :focus-visible on the first keypress after a pointer click.
// Remember pointer-selected aim controls until focus leaves them.
const pointerTargets=new WeakSet<HTMLElement>();
export function markMatchPointer(target:EventTarget|null){
 if(target instanceof HTMLElement){const button=target.closest<HTMLElement>('button');if(button?.closest('[data-match-aim]'))pointerTargets.add(button);}
}
export function clearMatchPointer(target:EventTarget|null){
 if(target instanceof HTMLElement)pointerTargets.delete(target);
}
/** Match shortcuts must keep working after pointer-based aiming, while preserving
 * normal keyboard interaction with navigation, dialogs and editable fields. */
export function matchKeyboard(e:KeyboardEvent,root:HTMLElement|null){
 if(!root||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]'))return null;
 const focused=e.target instanceof HTMLElement?e.target:null;
 const control=focused?.closest<HTMLElement>('button,a,input,textarea,select,[contenteditable="true"],[role="button"]');
 if(control&&(!root.contains(control)||control.matches('a,textarea,select,[contenteditable="true"],input:not([type="range"])')))return null;
 const aim=!!control?.closest('[data-match-aim]');
 const action=!!control?.closest('[data-match-action]');
 if(control&&!aim&&!action)return null;
 const range=control?.matches('input[type="range"]')??false;
 const keyboardButton=!!control?.matches('button:focus-visible')&&!pointerTargets.has(control!);
 const key=e.key.toLowerCase();
 // Space on a keyboard-focused button remains its native activation; F is
 // available regardless of focus. Pointer-focused targets and range inputs
 // can shoot directly without requiring an extra click on the pitch.
 const shoot=!e.repeat&&(key==='f'||(e.code==='Space'&&(!control||aim&&!keyboardButton)));
 const movement=!range&&(!control||aim&&!keyboardButton);
 const letters=!control||aim||action;
 return {key,shoot,movement,letters,repeat:e.repeat};
}
