/* Local-only content editor. Nothing is sent to a server. */
(()=>{
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='editor.css';document.head.append(css);
  const draft=JSON.parse(JSON.stringify(window.CAPE));
  const uploads=new Map(), originalFiles=new Map();
  const panel=document.createElement('dialog');
  panel.id='edit-panel';panel.lang='zh-CN';panel.setAttribute('aria-label','编辑网页');
  const open=document.createElement('button');
  open.id='edit-toggle';open.lang='zh-CN';open.textContent='编辑网页';
  document.body.append(panel,open);
  panel.innerHTML=`
    <div class="ed-heading"><strong>编辑项目页</strong><button class="ed-preview">预览</button></div>
    <div class="ed-body">
      <div class="ed-nav"><select aria-label="选择编辑章节"></select><button class="ed-add">新增章节</button></div>
      <div id="ed-fields"></div>
    </div>
    <div class="ed-actions">
      <div id="ed-message" role="status">修改仅在当前标签页有效，请在刷新或关闭前下载。</div>
      <label class="load-dir" hidden>选择原始网页文件夹，以便离线打包<input type="file" webkitdirectory multiple></label>
      <button type="button" class="ed-download">下载完整网页 ZIP</button>
    </div>`;
  const select=$('select',panel),fields=$('#ed-fields',panel),message=$('#ed-message',panel);
  const download=$('.ed-download',panel);
  let current='intro',dirty=false;
  function mark(){dirty=true;message.textContent='有修改尚未导出，请在刷新或关闭前下载。'}
  function show(){
    open.hidden=true;document.body.classList.add('editing');
    update();panel.showModal();
  }
  function preview(){
    renderPage(draft);
    const target=current==='intro'?'top':current;
    document.getElementById(target)?.scrollIntoView({behavior:'instant'});
    open.hidden=false;document.body.classList.remove('editing');
  }
  panel.onclose=preview;
  panel.onclick=e=>{if(e.target===panel && e.clientX<panel.getBoundingClientRect().left)panel.close()};
  $('.ed-preview',panel).onclick=()=>panel.close();
  open.onclick=show;
  select.onchange=()=>{current=select.value;update()};
  $('.ed-add',panel).onclick=()=>{
    current='section-'+Date.now().toString(36);
    draft.sections.push({id:current,title:'New section',text:'',media:[]});
    mark();update();$('input',fields).select();
  };
  function el(tag,parent,cls='',text=''){
    const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;
  }
  function action(parent,label,handler,cls=''){
    const b=el('button',parent,cls,label);b.type='button';b.onclick=handler;return b;
  }
  function field(parent,target,key,title,rows=0){
    const label=el('label',parent,'ed-field',title);
    const input=el(rows?'textarea':'input',label);
    if(rows)input.rows=rows;
    input.value=target[key]||'';
    input.oninput=()=>{
      target[key]=input.value;mark();
      if(key==='title' && current!=='intro') select.selectedOptions[0].textContent=input.value||'未命名章节';
    };
    return input;
  }
  function filePick(parent,label,handler){
    const btn=el('label',parent,'file-pick',label);
    const file=el('input',btn);
    file.type='file';file.accept='video/mp4,video/webm,image/jpeg,image/png,image/webp,image/gif,image/avif';
    file.onchange=()=>{
      const f=file.files[0];if(!f)return;
      if(!/^(video\/(mp4|webm)|image\/(jpeg|png|webp|gif|avif))$/.test(f.type)){
        message.textContent='请选择 MP4、WebM、JPG、PNG、WebP、AVIF 或 GIF。';return;
      }
      const src=URL.createObjectURL(f);uploads.set(src,f);
      handler({type:f.type.split('/')[0],src,caption:'',label:f.name.replace(/\.[^.]+$/,'')});
      mark();update(true);
    };
  }
  function mediaForm(m,section){
    const row=el('div',fields,'ed-media');
    const top=el('div',row,'ed-media-head');
    const thumb=el(m.poster?'img':m.type,top);
    if(m.type==='video'&&!m.poster){thumb.muted=true;thumb.preload='metadata';}
    thumb.src=m.poster||m.src;
    filePick(top,'更换素材',fresh=>{
      if(uploads.has(m.src))URL.revokeObjectURL(m.src);
      m.type=fresh.type;m.src=fresh.src;delete m.poster;
    });
    if(section)action(top,'移除',()=>{
      section.media.splice(section.media.indexOf(m),1);mark();update(true);
    },'ed-delete');
    if(section)field(row,m,'label','素材名称');
    field(row,m,'caption',section?'图注或视频说明':'首屏角标',section?2:0);
  }
  function update(keep=false){
    const body=$('.ed-body',panel),scroll=body.scrollTop;
    select.replaceChildren(new Option('首屏与项目信息','intro'),
      ...draft.sections.map(s=>new Option(s.title||'未命名章节',s.id)),new Option('引用信息','citation'));
    select.value=current;fields.replaceChildren();
    const entry=draft.sections.find(s=>s.id===current);
    if(current==='intro'){
      mediaForm(draft.hero);
      field(fields,draft,'brand','项目简称');
      field(fields,draft,'subtitle','滚动副标题');
      field(fields,draft,'title','论文标题',3);
      field(fields,draft,'authors','作者',2);
      field(fields,draft,'paper','论文链接（留空隐藏）');
      field(fields,draft,'code','代码链接（留空隐藏）');
    }else if(current==='citation'){
      field(fields,draft,'citation','BibTeX（留空隐藏）',10);
    }else{
      field(fields,entry,'title','章节标题');
      field(fields,entry,'text','正文（空一行分段）',6);
      for(const m of entry.media)mediaForm(m,entry);
      filePick(fields,'添加图片或视频',m=>entry.media.push(m));
      if(entry.steps?.length&&entry.media.some(m=>m.src==='media/method.png')){
        const more=el('details',fields);el('summary',more,'','编辑方法图解说');
        entry.steps.forEach(s=>{field(more,s,'label','步骤名称');field(more,s,'text','说明',3)});
      }
      const i=draft.sections.indexOf(entry);
      function move(n){
        draft.sections.splice(i,1);draft.sections.splice(i+n,0,entry);mark();update();
      }
      const actions=el('div',fields,'ed-order');
      if(i>0)action(actions,'上移',()=>move(-1));
      if(i<draft.sections.length-1)action(actions,'下移',()=>move(1));
      action(actions,'删除章节',()=>{
        if(!confirm('从当前草稿删除本章节及素材？'))return;
        draft.sections.splice(i,1);current='intro';mark();update();
      },'ed-delete');
    }
    body.scrollTop=keep?scroll:0;
  }
  const dir=$('.load-dir',panel);
  if(location.protocol==='file:'){
    dir.hidden=false;
    $('input',dir).onchange=e=>{
      originalFiles.clear();
      for(const f of e.target.files)originalFiles.set(f.webkitRelativePath.split('/').slice(1).join('/'),f);
      message.textContent=originalFiles.has('app.js')?'已读取网页文件夹，可以打包。':'请选择包含 index.html 和 app.js 的目录。';
    };
  }
  const baseFiles=['index.html','style.css','app.js','editor.js','editor.css','mark.svg','fflate.min.js','fflate-LICENSE.txt',
    'fonts/source-serif-4.woff2','fonts/source-serif-4-LICENSE.txt','fonts/inter.woff2','fonts/inter-LICENSE.txt',
    'media/Go1-LICENSE.txt','README.md','CAPE-DiffLoco.pdf','media/timing-logs.zip','media/seed_summary.csv'];
  async function collect(path){
    if(originalFiles.has(path))return new Uint8Array(await originalFiles.get(path).arrayBuffer());
    if(location.protocol==='file:')throw new Error('请先选择包含 index.html 的原始网页文件夹。缺少 '+path);
    const r=await fetch(path);
    if(!r.ok||(!path.endsWith('.html')&&r.headers.get('content-type')?.includes('text/html')))throw new Error('未能读取 '+path);
    return new Uint8Array(await r.arrayBuffer());
  }
  download.onclick=async()=>{
    download.disabled=true;message.textContent='正在打包网页、字体和媒体…';
    try{
      const data=JSON.parse(JSON.stringify(draft));
      const files={}, paths=new Set(baseFiles);
      let id=0;
      for(const m of [data.hero,...data.sections.flatMap(s=>s.media)]){
        for(const key of ['src','poster']){
          const val=m[key];if(!val)continue;
          if(uploads.has(val)){
            const f=uploads.get(val);
            m[key]='media/custom-'+Date.now()+'-'+(++id)+'.'+f.type.split('/')[1];
            files[m[key]]=new Uint8Array(await f.arrayBuffer());
          }else if(!/^https?:\/\//i.test(val)){
            if(!/^[a-zA-Z0-9_.\-/]+$/.test(val)||val.includes('..'))throw Error('请检查素材路径 '+val);
            paths.add(val);
          }
        }
      }
      for(const path of paths)files[path]=await collect(path);
      files['content.js']=fflate.strToU8('window.CAPE = '+JSON.stringify(data,null,2)+';\n');
      const html=fflate.strFromU8(files['index.html'])
        .replace(/<title>.*?<\/title>/,()=>'<title>'+esc(data.title || (data.brand+' '+data.subtitle))+'</title>')
        .replace(/<meta name="description"[^>]*>/,()=>'<meta name="description" content="'+esc(data.sections.find(s=>s.id==='overview')?.text.split('\n')[0]||data.title)+'">');
      files['index.html']=fflate.strToU8(html);
      const archive=new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'});
      const link=el('a',panel);link.href=URL.createObjectURL(archive);link.download='CAPE-DiffLocomotion.zip';
      link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      dirty=false;message.textContent='已生成 ZIP。解压后打开 index.html 即可预览。';
    }catch(e){message.textContent='导出失败。'+e.message}
    finally{download.disabled=false}
  };
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
  show();
})();
