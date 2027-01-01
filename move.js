// Preserve known bookmarks. Discard unknown fragments and query parameters.
const file=location.pathname.split('/').pop();
const page=['about.html','status.html'].includes(file)?file:'';
const next=new URL('/firebird-calculator/'+page,location.origin);
const view=location.hash.slice(1).replace(/^desktop\//,'');
if (!page && ['studio','calculator','controller','usb'].includes(view)) next.hash=view;
location.replace(next.href);
