const destination=document.querySelector('[data-legacy-destination]');
if(destination){
  const next=new URL(destination.href);
  if(location.hash&&next.pathname.match(/lesson0[123]\.html$/))next.hash=location.hash;
  next.search=location.search;
  location.replace(next.href);
}
