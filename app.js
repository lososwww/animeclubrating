'use strict';
const body=document.querySelector('#body'),statusLine=document.querySelector('#status');
const colors=['#d9e7dc','#e5dcf0','#eedcba','#cfe1eb','#f0d5ca'];

const elements=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
async function openBook(bytes){
  const view=new DataView(bytes),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
  const decoder=new TextDecoder(),files=new Map();
  let end=bytes.byteLength-22;
  while(end>=0 && u32(end)!==0x06054b50)end--;
  if(end<0)throw Error('Файл должен иметь формат .xlsx.');
  let p=u32(end+16);
  for(let i=0;i<u16(end+10);i++){
    if(u32(p)!==0x02014b50)throw Error('Повреждённый архив Excel.');
    const name=decoder.decode(bytes.slice(p+46,p+46+u16(p+28)));
    files.set(name,{offset:u32(p+42),size:u32(p+20),method:u16(p+10)});
    p+=46+u16(p+28)+u16(p+30)+u16(p+32);
  }
  async function xml(path){
    const f=files.get(path);if(!f)throw Error('Не найден лист с результатами.');
    const start=f.offset+30+u16(f.offset+26)+u16(f.offset+28);
    const blob=new Blob([bytes.slice(start,start+f.size)]);
    const str=f.method===0?await blob.text():await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    const doc=new DOMParser().parseFromString(str,'application/xml');
    if(elements(doc,'parsererror').length)throw Error('Повреждена структура Excel.');
    return doc;
  }
  const book=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels');
  const sheet=elements(book,'sheet').find(s=>s.getAttribute('name')==='Рейтинг');
  if(!sheet)throw Error('В книге нужен лист «Рейтинг».');
  const id=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
  const resolve=target=>new URL(target,'https://workbook.invalid/xl/workbook.xml').pathname.slice(1);
  const links=elements(rels,'Relationship');
  const path=resolve(links.find(r=>r.getAttribute('Id')===id).getAttribute('Target'));
  const strings=links.find(r=>r.getAttribute('Type').endsWith('/sharedStrings'));
  const rich=node=>elements(node,'t').map(t=>t.textContent).join('');
  const shared=strings?elements(await xml(resolve(strings.getAttribute('Target'))),'si').map(rich):[];
  return elements(await xml(path),'row').map(row=>{
    const values=[];
    for(const c of elements(row,'c')){
      const letters=c.getAttribute('r').match(/^[A-Z]+/)[0];
      const index=[...letters].reduce((a,b)=>a*26+b.charCodeAt(0)-64,0)-1;
      const type=c.getAttribute('t'),value=elements(c,'v')[0]?.textContent??'';
      values[index]=type==='s'?shared[Number(value)]:type==='inlineStr'?rich(c):value;
    }
    return values;
  });
}
function install(rows){
  const [header,...records]=rows;
  if(header?.[0]?.trim()!=='Ник'||header?.[1]?.trim()!=='Очки')throw Error('В первой строке должны быть заголовки «Ник» и «Очки».');
  const seen=new Set();
  const list=records.filter(r=>r.some(v=>String(v).trim())).map(r=>{
    const name=String(r[0]??'').trim();
    const raw=String(r[1]??'').trim();
    const total=Number(raw);
    if(!name||seen.has(name.toLowerCase()))throw Error('Проверь пустые или повторяющиеся ники.');
    if(!raw||!Number.isSafeInteger(total)||total<0)throw Error('Проверь очки у '+name+'. Нужно целое число от нуля.');
    seen.add(name.toLowerCase());
    return {name,total};
  }).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'ru'));
  render(list);
}
function cell(row,value,cls){const c=row.insertCell();c.textContent=value;if(cls)c.className=cls;return c}
function render(list){
  body.replaceChildren();
  let rank=0;
  list.forEach(({name,total},i)=>{
    if(!i||list[i-1].total!==total)rank=i+1;
    const row=body.insertRow();cell(row,String(rank).padStart(2,'0'),rank===1?'rank first':'rank');
    const nick=cell(row,name),avatar=document.createElement('span');
    avatar.className='avatar';avatar.setAttribute('aria-hidden','true');avatar.textContent=Array.from(name)[0].toUpperCase();
    avatar.style.setProperty('--tone',colors[name.codePointAt(0)%colors.length]);nick.prepend(avatar);
    cell(row,total);
  });
  statusLine.textContent=list.length?'Участников: '+list.length:'Пока нет результатов';
}
let lastBook;
async function readLocal(){
  const script=document.createElement('script');
  script.src='data/local-points.js?t='+Date.now();
  try{
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>reject(Error('Для локального просмотра запусти Start.cmd и оставь его окно открытым.'));
      document.head.append(script);
    });
    if(window.localBook===lastBook)return;
    const bytes=Uint8Array.from(atob(window.localBook),c=>c.charCodeAt(0)).buffer;
    install(await openBook(bytes));
    lastBook=window.localBook;
  }finally{script.remove()}
}
async function refresh(){
  const local=location.protocol==='file:';
  try{
    if(local)await readLocal();
    else{
      const response=await fetch('data/points.xlsx',{cache:'no-store'});
      if(!response.ok)throw Error('Проверь файл data/points.xlsx.');
      install(await openBook(await response.arrayBuffer()));
    }
  }catch(error){lastBook=undefined;statusLine.textContent=error.message}
  setTimeout(refresh,local?1000:30000);
}
refresh();
