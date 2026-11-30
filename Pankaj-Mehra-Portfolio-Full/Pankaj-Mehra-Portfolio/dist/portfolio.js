const navLinks = document.querySelectorAll('nav div a');
const sections = [...document.querySelectorAll('main section')];
function highlightSection() {
  const current = sections.filter(section => section.getBoundingClientRect().top <= 170).pop() || sections[0];
  navLinks.forEach(link => link.classList.toggle('active', link.hash === '#' + current.id));
}
window.addEventListener('scroll', highlightSection, {passive:true});
highlightSection();

const contactForm = document.querySelector('#message');
contactForm.addEventListener('submit', async event => {
 event.preventDefault();
 const button = contactForm.querySelector('button');
 const status = document.querySelector('#send-status');
 if (button.disabled) return;
 button.disabled = true;
 status.textContent = 'Sending…';
 const { name, email, message } = Object.fromEntries(new FormData(contactForm));
 try {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
   method: 'POST',
   headers: { 'Content-Type': 'application/json' },
   body: JSON.stringify({
    service_id: 'service_jvypvup',
    template_id: 'template_7zim9lz',
    user_id: 'Ap6D31TCZ-IuEL2WY',
    template_params: { name, email, message, from_name: name, from_email: email, reply_to: email, title: 'Portfolio inquiry', time: new Date().toISOString() }
   })
  });
  if (!response.ok) throw new Error('Email submission failed');
  contactForm.reset();
  status.textContent = '';
  button.disabled = false;
  document.querySelector('#message-sent').showModal();
 } catch {
  status.textContent = 'Couldn’t send your message. Try again or email mehrapankaj8885@gmail.com.';
 } finally {
  button.disabled = false;
 }
});
