const $=id=>document.getElementById(id);
let editingId=null;
async function api(url,options={}){
 const response=await fetch(url,options);
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Ha ocurrido un error.');
 return data;
}
function message(text){$('message').textContent=text;}
async function loadPosts(){
 try{
  const posts=await api('/api/posts');const list=$('list');list.replaceChildren();
  for(const post of posts){
   const panel=document.createElement('div');panel.className='panel';
   const title=document.createElement('strong');title.textContent=post.title;
   const date=document.createElement('p');date.textContent=post.created_at;
   const actions=document.createElement('div');actions.className='actions';
   const edit=document.createElement('button');edit.className='btn light';edit.textContent='Editar';
   edit.onclick=()=>{editingId=post.id;$('title').value=post.title;$('body').value=post.body;$('formTitle').textContent='Editar publicación';$('cancelEdit').hidden=false;window.scrollTo({top:0,behavior:'smooth'});};
   const del=document.createElement('button');del.className='btn danger';del.textContent='Eliminar';
   del.onclick=async()=>{if(confirm('¿Eliminar esta publicación?')){try{await api('/api/posts/'+post.id,{method:'DELETE'});await loadPosts();}catch(e){alert(e.message);}}};
   actions.append(edit,del);panel.append(title,date,actions);list.append(panel);
  }
 }catch(e){message(e.message);}
}
$('loginForm').addEventListener('submit',async e=>{
 e.preventDefault();
 try{await api('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:$('password').value})});$('login').hidden=true;$('manager').hidden=false;loadPosts();}
 catch(error){alert(error.message);}
});
$('postForm').addEventListener('submit',async e=>{
 e.preventDefault();
 try{
  const payload={title:$('title').value,body:$('body').value};
  if(editingId){await api('/api/posts/'+editingId,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});}
  else{await api('/api/posts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});}
  $('postForm').reset();editingId=null;$('formTitle').textContent='Nueva publicación';$('cancelEdit').hidden=true;message('Publicación guardada.');await loadPosts();
 }catch(error){message(error.message);}
});
$('cancelEdit').onclick=()=>{editingId=null;$('postForm').reset();$('formTitle').textContent='Nueva publicación';$('cancelEdit').hidden=true;};
$('logout').onclick=async()=>{await api('/api/logout',{method:'POST'});location.reload();};
