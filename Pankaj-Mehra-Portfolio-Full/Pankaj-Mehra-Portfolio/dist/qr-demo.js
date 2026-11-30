const field=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'), link=document.querySelector('.download');
const suffixes={'Paytm':'ptyes','PhonePe':'ybl'};
let acknowledged='';
function render(){
 const value=field('upi').value.trim(), mobile=/^\d{10}$/.test(value);
 const amount=field('amount'), provider=field('provider').value;
 field('summary-provider').textContent=provider;
 field('summary-name').textContent=field('recipient').value.trim()||'Unspecified';
 field('summary-amount').textContent=!amount.validity.valid?'Invalid amount':amount.value?'₹'+Number(amount.value).toFixed(2):'Open amount';
 const id=mobile?value+'@'+suffixes[provider]:value;
 const valid=/^[a-z\d._-]+@[a-z][a-z\d.-]*$/i.test(id) && amount.validity.valid;
 canvas.hidden=link.hidden=!valid;
 document.querySelector('.symbol').hidden=valid;
 const status=document.querySelector('[role=status]');
 if(!valid){
  link.removeAttribute('href');
  status.textContent=!value?'Enter a mobile number or UPI ID to preview your code.':!amount.validity.valid?'Enter a positive amount with up to two decimal places.':'Enter a complete UPI ID or a 10-digit mobile number.';
  return;
 }
 const name=field('recipient').value.trim()||'Recipient Name';
 let payload='upi://pay?pa='+encodeURIComponent(id)+'&pn='+encodeURIComponent(name)+'&mc=1234';
 if(amount.value)payload+='&am='+Number(amount.value).toFixed(2)+'&cu=INR';

 const code=qrcode(0,'M');code.addData(payload);code.make();
 const n=code.getModuleCount(),scale=8;
 canvas.width=canvas.height=(n+8)*scale;
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(code.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
 link.href=canvas.toDataURL('image/png');link.download=provider.toLowerCase().replace(' ','_')+'_qr.png';
 status.textContent=(mobile?'Unverified example: ':'Entered UPI ID: ')+id+(amount.value?' · ₹'+Number(amount.value).toFixed(2):'');
 if(mobile && acknowledged!==id){
  acknowledged=id;
  field('example-address').textContent=id;
  if(!field('notice').open)field('notice').showModal();
 }

}
const form=document.querySelector('form');form.oninput=render;form.onchange=render;form.onsubmit=e=>e.preventDefault();render();
