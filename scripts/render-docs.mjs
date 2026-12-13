import fs from 'node:fs';import MarkdownIt from 'markdown-it';
const md=new MarkdownIt({html:false,linkify:true,typographer:false});
const mapping={'docs/EMBEDDING.md':'guide.html','THIRD_PARTY_NOTICES.md':'credits.html','PRIVACY.md':'privacy.html','docs/LICENSING.md':'licensing.html'};
const origin='https://mazkosoft.github.io/Milkdrop-Player/',root='https://github.com/mazkosoft/Milkdrop-Player/blob/main/';
const renderLink=md.renderer.rules.link_open||((tokens,i,o,e,self)=>self.renderToken(tokens,i,o));
md.renderer.rules.link_open=(tokens,i,o,e,self)=>{const href=tokens[i].attrGet('href');if(href&&!/^(https?:|mailto:|#)/i.test(href)){const path=new URL(href,origin+e.source).pathname.replace('/Milkdrop-Player/','');tokens[i].attrSet('href',mapping[path]||root+path);}return renderLink(tokens,i,o,e,self)};
for(const [source,file] of Object.entries(mapping)){
 const title={'guide.html':'Embedding guide / 嵌入指南','credits.html':'Third-party notices / 鸣谢与许可','privacy.html':'Privacy / 隐私说明','licensing.html':'Licensing review / 授权核对'}[file];
 const html=md.render(fs.readFileSync(source,'utf8'),{source});
 fs.writeFileSync(file,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · MilkDrop Player</title><link rel="icon" href="logo.svg"><link rel="stylesheet" href="docs.css"></head><body><header><a class="brand" href="index.html"><img src="logo.svg" alt="">MilkDrop Player</a><nav><a href="examples.html">Components</a><a href="guide.html">Guide</a><a href="credits.html">Credits</a><a href="privacy.html">Privacy</a></nav></header><main><div class="window"><div class="titlebar">'+title+'</div><article>'+html+'</article></div><footer><a href="examples.html">← Back to components / 返回组件展示</a> · <a href="https://github.com/mazkosoft/Milkdrop-Player">GitHub</a></footer></main></body></html>');
}
console.log('Rendered four Markdown documents to HTML.');
