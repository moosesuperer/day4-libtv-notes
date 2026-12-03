const modules = [
  ['认识视频','a','w','从一张图到一段时间','把动画停在一帧，再让它继续播放。观察画面之间发生了什么。','#adbf67','img/frames/ai01.jpg'],
  ['生成原理','s','t','让同一个人，走过每一帧','用主体、一致性和镜头读懂画面，再回到模型怎样把这些画面连起来。','#f4a7ce','img/yu/char_3v.jpg'],
  ['模型与工具','l','m','先算帧数，再选工具','把时长换成帧数，然后决定哪些镜头要拆开、交给哪个工具。','#98d0b5','img/libtv/1790167476909.jpg'],
  ['从脚本到成片','d','e','跟着一块玉，走完制作流程','把故事拆成可制作的镜头，再用三个案例对照角色、画面和声音怎样合作。','#ffda60','case2/ch4.jpg']
];
const lessons = {
 a:['快速翻动的画面','连续播放一组静止画面，人眼就能感到运动。先观察单帧，再比较一秒内展示不同数量画面的效果。',[[3,'单帧','组成视频的静止图像'],[4,'动画张数','观察一秒动画用了多少张画'],[5,'帧率','每秒播放的帧数']]],
 w:['用同一个动作观察进步','观察吃面这件事：先看五官和手，再看动作是否连贯，最后看表情、声音和镜头是否配合。',[[6,'形体','手和脸是否完整'],[6,'动作','面条与嘴的动作是否连续'],[6,'表演','声音、眼神和运镜是否一致']]],
 s:['先问三个问题','画面里是谁？换一个镜头，还是同一个人吗？观众从哪里看？分别对应主体、一致性和镜头。',[[7,'观察','先独立拆解一段视频'],[8,'归纳','主体、一致性、镜头'],[9,'对应','为三个问题找到生成手段']]],
 t:['从噪声推到画面','扩散模型学习如何去噪。做视频还要参考前后帧，让人物和场景连续，并让运镜和声音服从创作意图。',[[11,'去噪','从随机噪声逐步恢复结构'],[15,'联系前后帧','比较局部观察和全片信息'],[18,'控制镜头','明确写出拍摄方向和运动']]],
 l:['长片先拆成短镜头','按每秒 24 帧计算，一分钟包含 1,440 帧。镜头越长，需要维持的动作和人物关系也越多。',[[22,'时长','长镜头需要持续维持连贯'],[23,'帧数','秒数乘以帧率'],[22,'剪接','将短镜头剪成完整叙事']]],
 m:['按任务选择工具','先确定任务和预算，再选择模型。进入 LibTV 画布前，准备好主体、参考图、运镜和分段计划。',[[24,'算力','本机运行或使用云端服务'],[27,'画布','把脚本、分镜和成片连接起来'],[29,'生成前','检查角色、提示词、运镜和时长']]],
 d:['七步做完一条片','先用故事和分镜定方向，再制作角色与画面。剪辑阶段统一节奏、音量和字幕。',[[32,'前期','写故事、定角色、画分镜'],[35,'制作','出图，再让图动起来'],[37,'后期','配声音，剪成片']]],
 e:['从成片倒推制作选择','在国风神话中看美术，在玉的故事中看词义怎样变成镜头，在小屋专访中看对白与反转。',[[41,'国风神话','观察统一的视觉设定'],[46,'藏在玉里的词语','从成片定位到具体词与镜头'],[49,'大冰的小屋专访','听对白、看剪辑怎样安排反转']]]
};
const params=new URLSearchParams(location.search);
const index=Math.trunc(Math.max(0,Math.min(3,(Number(params.get('module'))||1)-1)));
const [title,first,second,headline,intro,color,cover]=modules[index];
const asset='https://irwinberg.github.io/aigc-video-generation/assets/';
const study=document.querySelector('#study');
const dialog=document.querySelector('#reader');
document.title=title+' · 我的学习笔记';
document.documentElement.style.setProperty('--accent',color);
const plain=value=>{const t=document.createElement('template');t.innerHTML=value;return t.content.textContent};
const chapterName=id=>PARTS.find(x=>x.id===id).name;
const pageLink=(n,label)=>'<a class="openpage" href="https://irwinberg.github.io/aigc-video-generation/index.html#p'+n+'" data-page="'+n+'">'+label+'</a>';
function media(id){
 if(id==='w')return '<figure><video controls playsinline preload="none" poster="'+asset+'img/evo/3.jpg" src="'+asset+'media/evo.mp4"></video><figcaption>同一个吃面动作，观察不同年份的表现。</figcaption></figure>';
 if(id==='s')return '<figure><img loading="lazy" src="'+asset+'img/yu/char_3v.jpg" alt="同一角色的三视图"><figcaption>角色三视图让不同机位共享同一套造型依据。</figcaption></figure>';
 if(id==='l')return '<div class="calc"><label>镜头时长 <input id="seconds" type="range" min="1" max="60" value="10"></label><output id="frames">10 秒 × 24 帧/秒 = 240 帧</output></div>';
 if(id==='m')return '<figure><img loading="lazy" src="'+asset+'img/libtv/1790167476909.jpg" alt="课堂所用的 LibTV 画布"><figcaption>LibTV 课堂画布</figcaption></figure>';
 if(id==='d')return '<div class="steps">'+PIPE.map((s,i)=>pageLink(32+i,s.t)).join('')+'</div>';
 if(id==='e'){const example=PAGES[45].opts;return '<figure><video id="film" controls playsinline preload="metadata" poster="'+'https://irwinberg.github.io/aigc-video-generation/'+example.poster+'" src="'+'https://irwinberg.github.io/aigc-video-generation/'+example.video+'"></video><figcaption>《藏在玉里的词语》 · 131 秒 / 13 个镜头</figcaption></figure><div class="shots">'+example.shots.map(s=>'<button data-time="'+s.t+'"><img loading="lazy" alt="" src="'+'https://irwinberg.github.io/aigc-video-generation/'+s.img+'"><span>'+s.name+' · '+Math.floor(s.t)+'s</span></button>').join('')+'</div>'}
 return '';
}
function chapter(id){
 const [heading,summary,branches]=lessons[id];
 const pages=PAGES.map((p,i)=>({p,n:i+1})).filter(x=>x.p.part===id);
 return '<section id="chapter-'+id+'"><div class="chapterhead"><small>第 '+pages[0].n+'–'+pages.at(-1).n+' 页</small><h2>'+chapterName(id)+'</h2></div><div class="bodygrid"><div><h3>'+heading+'</h3><p>'+summary+'</p>'+media(id)+'</div><aside><h3>章节思维导图</h3><div class="root">'+chapterName(id)+'</div><div class="branches">'+branches.map(([n,t,d])=>pageLink(n,'<b>'+t+'</b><span>'+d+'</span>')).join('')+'</div></aside></div><details open><summary>逐页阅读 <small>'+pages.length+' 页</small></summary><div class="pages">'+pages.map(({p,n})=>pageLink(n,'<small>P'+String(n).padStart(2,'0')+'</small><b>'+plain(p.title)+'</b><span>'+p.sec+'</span>')).join('')+'</div></details></section>';
}
study.innerHTML='<nav aria-label="学习顺序">'+modules.map((m,i)=>'<a '+(i===index?'aria-current="page" ':'')+'href="?module='+(i+1)+'">'+(i+1)+' · '+m[0]+'</a>').join('')+'</nav><div class="hero"><div><small>模块 0'+(index+1)+' / 04</small><h1>'+title+'</h1><h2>'+headline+'</h2><p>'+intro+'</p><div class="jump">'+[first,second].map(k=>'<a href="#chapter-'+k+'">'+chapterName(k)+'</a>').join('')+'</div></div><img alt="" src="'+asset+cover+'"></div>'+chapter(first)+chapter(second)+'<footer><a href="../">返回圆塔</a><a href="'+(index<3?'?module='+(index+2):'study.html?module=1')+'">'+(index<3?'下一模块 · '+modules[index+1][0]:'返回笔记总览')+'</a></footer>';
study.addEventListener('click',e=>{
 const link=e.target.closest('[data-page]');if(link) return;
 const shot=e.target.closest('[data-time]');if(shot){const film=document.querySelector('#film');film.currentTime=Number(shot.dataset.time);film.play().catch(()=>{});film.scrollIntoView({block:'center'});}
});
document.querySelector('#close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>dialog.querySelector('iframe').src='about:blank');
const seconds=document.querySelector('#seconds');if(seconds)seconds.oninput=()=>document.querySelector('#frames').textContent=seconds.value+' 秒 × 24 帧/秒 = '+(seconds.value*24)+' 帧';
if(location.hash.startsWith('#chapter-')) requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
