// A lead form is plain HTML until the application's scripts take it over. If
// they are slow, blocked or broken, pressing Send made the browser submit the
// form itself: the page reloaded with the name, phone and email in the address
// (and so in the browser history and in our access logs), and the request was
// lost without a word. This runs from the page head, before those scripts, and
// holds a form until LeadAttributionBridge raises the flag.

export const FORMS_READY_FLAG = "__tbbFormsReady";

export const FORM_GUARD_MESSAGE = "The page has not finished loading. Wait a moment and press the button again, or message us on WhatsApp.";

export const FORM_GUARD_SCRIPT = `(function(){
document.addEventListener("submit",function(e){
var f=e.target;
if(window[${JSON.stringify(FORMS_READY_FLAG)}]||!f||!f.classList||!f.classList.contains("js-form-proccess"))return;
e.preventDefault();
var b=f.querySelector(".js-errorbox-all");
if(!b){b=document.createElement("div");b.className="js-errorbox-all t-form__errorbox-wrapper";f.appendChild(b);}
b.setAttribute("role","alert");
var m=b.querySelector(".js-rule-error-all");
if(!m){m=document.createElement("span");m.className="js-rule-error js-rule-error-all";b.appendChild(m);}
m.textContent=${JSON.stringify(FORM_GUARD_MESSAGE)};
b.style.display="block";
},true);
})();`;
