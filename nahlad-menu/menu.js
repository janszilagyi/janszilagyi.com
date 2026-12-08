(function(){
  var b=document.querySelector('.burger'),body=document.body;
  function set(o){body.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu');}
  b.addEventListener('click',function(){set(!body.classList.contains('menu-open'));});
  document.querySelectorAll('.overlay a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){set(false);});});
  addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
})();
