const WIDTH = 1680, HEIGHT = 960;
function cardDimensions(mode){return {width:mode==='business'?1800:WIDTH,height:HEIGHT};}
const MODES = { brandRed: '品牌红', regular: '常规白', business: '商务黑' };
const SAMPLE = {name:'姓名', role:'职位', phone:'138 0000 0000', email:'name@example.com', affiliation:'可信数据空间发展联盟 新材料特设组组长'};
const EN_SAMPLE = {name:'Name', role:'Title', phone:SAMPLE.phone, email:SAMPLE.email, affiliation:'Chair of the New Materials Task Force, Trusted Data Space Development Alliance'};
const LANGUAGES = {zh:'中文', en:'英文'};
const BRAND = {
  company:'北京新材道数智科技有限公司',
  companyEn:'Beijing Matdao Digital Intelligence Technology Co., Ltd.',
  address:'北京市朝阳区酒仙桥电子城总部10号楼',
  addressEn:'Building 10, Headquarters, Jiuxianqiao Electronics City, Chaoyang District, Beijing',
  slogan:'',sloganEn:'',
};
const DEFAULT_LAYOUT = {
  logo:[50,9,40.48,7.92],
  name:[7,22,40,8.5],
  role:[7,35,56,4.7],
  affiliation:[7,44,56,3.8],
  phone:[7,35,56,4.7],
  company:[7,65,58,5.5],
  companyEn:[7,65,58,5.5],
  address:[7,74,58,3.6],
  addressEn:[7,74,58,3.25],
  email:[7,81.5,58,3.8],
  qr:[68.9,50,15.2,26.6],
  website:[62,79,28,3.6],
  slogan:[7,96,86,2.5],
};
const BUSINESS_WORDMARK = /*__BUSINESS_WORDMARK__*/ '';
const DEFAULT_SIDE_LOGO = /*__DEFAULT_SIDE_LOGO__*/ '';
const DEFAULT_LOGO = /*__DEFAULT_LOGO__*/ '';
const DEFAULT_REGULAR_LOGO = /*__DEFAULT_REGULAR_LOGO__*/ '';
const DEFAULT_QR = /*__DEFAULT_QR__*/ '';
const DEFAULTS = {
  business:{...BRAND,ink:'#e7be79',muted:'#e7be79',accent:'#e7be79',radius:0,background:'',logo:DEFAULT_LOGO,qr:DEFAULT_QR,layout:DEFAULT_LAYOUT},
  regular:{...BRAND,ink:'#242424',muted:'#575757',accent:'#404040',radius:0,background:'',logo:DEFAULT_REGULAR_LOGO,qr:DEFAULT_QR,layout:DEFAULT_LAYOUT}
};
const TEMPLATES = /*__TEMPLATES__*/ null;
// Keep backups containing only the original two styles compatible.
function withTemplateDefaults(source=DEFAULTS){
  const regular=source.regular??DEFAULTS.regular;
  return {...DEFAULTS,...source,brandRed:source.brandRed??{
    ...regular,ink:'#ffffff',muted:'#ffe3e8',accent:'#ffffff',radius:0,background:'',logo:DEFAULT_LOGO,
    layout:structuredClone(regular.layout)
  }};
}
const $ = (id) => document.getElementById(id);
const assets = new Map();
function getImage(src) {
  if (!src) return Promise.resolve(null);
  if (!assets.has(src)) {
    assets.set(src, new Promise((resolve) => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = () => resolve(null);
      picture.src = src;
    }));
  }
  return assets.get(src);
}
function round(ctx,x,y,w,h,r) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
}
function fitImage(ctx,img,x,y,w,h,cover=false) {
  ctx.imageSmoothingQuality='high';
  const factor=(cover?Math.max:Math.min)(w/img.width,h/img.height);
  const width=img.width*factor, height=img.height*factor;
  ctx.drawImage(img,x+(cover||h===w?(w-width)/2:0),y+(h-height)/2,width,height);
}
function fitBrandLogos(ctx,img,source,x,y,w,h){
  if(source!==DEFAULT_LOGO&&source!==DEFAULT_REGULAR_LOGO){
    fitImage(ctx,img,x,y,w,h);return;
  }
  ctx.imageSmoothingQuality='high';
  const factor=Math.min(w/img.width,h/img.height);
  const height=img.height*factor,top=y+(h-height)/2;
  const split=1360,thirdWidth=(img.width-split)*factor;
  // Preserve TDSA and CISRI exactly; reduce only Matdao around its center.
  ctx.save();ctx.beginPath();ctx.rect(x,top,(split-40)*factor,height);ctx.clip();
  fitImage(ctx,img,x,y,w,h);
  ctx.restore();
  const ratio=.95;
  ctx.drawImage(img,split,0,img.width-split,img.height,
    x+split*factor+thirdWidth*(1-ratio)/2,top+height*(1-ratio)/2,
    thirdWidth*ratio,height*ratio);
}
function demoBackground(ctx, mode, width=WIDTH) {
  if(mode!=='business'){
    ctx.fillStyle=mode==='brandRed'?'#e5222a':'#ffffff';
    ctx.fillRect(0,0,width,HEIGHT);return;
  }
  const base=ctx.createLinearGradient(0,0,width,HEIGHT*.7);
  base.addColorStop(0,'#2c2c2c');base.addColorStop(.28,'#252525');
  base.addColorStop(.62,'#292929');base.addColorStop(1,'#202020');
  ctx.fillStyle=base;ctx.fillRect(0,0,width,HEIGHT);
  const sheen=ctx.createLinearGradient(width*.05,0,width*.85,HEIGHT);
  sheen.addColorStop(0,'rgba(255,255,255,0)');
  sheen.addColorStop(.35,'rgba(255,255,255,0)');
  sheen.addColorStop(.55,'rgba(255,255,255,.025)');
  sheen.addColorStop(.78,'rgba(255,255,255,0)');
  sheen.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=sheen;ctx.fillRect(0,0,width,HEIGHT);
  ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.1)';
  ctx.beginPath();ctx.moveTo(.75,HEIGHT-.75);ctx.lineTo(.75,.75);ctx.lineTo(width-.75,.75);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.22)';
  ctx.beginPath();ctx.moveTo(width-.75,.75);ctx.lineTo(width-.75,HEIGHT-.75);ctx.lineTo(.75,HEIGHT-.75);ctx.stroke();
}
function setFont(ctx,weight,size){
  ctx.font=weight+' '+size+'px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
}
function writeLine(ctx,value,box,color,weight,after=null) {
  if(!value) return;
  const [x,y,width,height]=box;
  const size=HEIGHT*height/100, max=WIDTH*width/100;
  setFont(ctx,weight,size);
  const measured=ctx.measureText(value).width;
  if(measured>max) setFont(ctx,weight,Math.floor(size*max/measured));
  ctx.fillStyle=color;
  ctx.textBaseline='top';
  const metrics=ctx.measureText(value);
  const top=after?after.bottom+after.gap+metrics.actualBoundingBoxAscent:HEIGHT*y/100;
  ctx.fillText(value,WIDTH*x/100,top);
  return {top:top-metrics.actualBoundingBoxAscent,bottom:top+metrics.actualBoundingBoxDescent};
}
// Fit name and optional suffix together, retaining a smaller suffix and shared baseline.
function writeName(ctx,name,suffix,box,color,suffixHeight,suffixColor=color,gapRatio=.24){
  if(!suffix||!name){writeLine(ctx,name,box,color,'400');return;}
  const [x,y,width,height]=box;
  const size=HEIGHT*height/100,max=WIDTH*width/100;
  const suffixSize=Math.floor(HEIGHT*suffixHeight/100),gap=size*gapRatio;
  setFont(ctx,'400',size);
  const nameWidth=ctx.measureText(name).width;
  setFont(ctx,'400',suffixSize);
  const suffixWidth=ctx.measureText(suffix).width;
  const scale=Math.min(1,max/(nameWidth+gap+suffixWidth));
  ctx.save();ctx.fillStyle=color;ctx.textBaseline='alphabetic';
  setFont(ctx,'400',size*scale);
  const metrics=ctx.measureText(name);
  const baseline=HEIGHT*y/100+(metrics.actualBoundingBoxAscent||size*scale*.8);
  ctx.fillText(name,WIDTH*x/100,baseline);
  setFont(ctx,'400',suffixSize*scale);
  ctx.fillStyle=suffixColor;
  ctx.fillText(suffix,WIDTH*x/100+(nameWidth+gap)*scale,baseline);
  ctx.restore();
}
const wordSegmenter=new Intl.Segmenter('en',{granularity:'word'});
function wrapLines(ctx,paragraph,maxWidth){
  const segments=/[\p{Script=Han}]/u.test(paragraph)
    ?Array.from(wordSegmenter.segment(paragraph),part=>part.segment)
    :paragraph.match(/\S+|\s+/g)??[];
  const lines=[];
  let line='';
  for(const segment of segments){
    if(ctx.measureText(line+segment).width<=maxWidth){
      line+=segment;
      continue;
    }
    if(line.trim()) lines.push(line.trimEnd());
    line='';
    for(const character of segment.trimStart()){
      if(line&&ctx.measureText(line+character).width>maxWidth){
        lines.push(line);
        line='';
      }
      line+=character;
    }
  }
  if(line.trim()) lines.push(line.trimEnd());
  return lines;
}
function writeParagraphs(ctx,value,box,color,weight,availablePercent){
  if(!value) return;
  const [x,y,width,height]=box;
  const maxWidth=WIDTH*width/100;
  const maxHeight=HEIGHT*Math.min(availablePercent,100-y)/100;
  const paragraphs=value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(!paragraphs.length||maxHeight<=0) return;
  let size=Math.floor(HEIGHT*height/100);
  let groups, lineHeight, gap;
  do{
    setFont(ctx,weight,size);
    groups=paragraphs.map(paragraph=>wrapLines(ctx,paragraph,maxWidth));
    lineHeight=size*1.28;
    gap=size*.38;
    const total=groups.reduce((sum,lines)=>sum+lines.length*lineHeight,0)+(groups.length-1)*gap;
    if(total<=maxHeight||size<=1) break;
    size-=1;
  }while(true);
  ctx.fillStyle=color;
  ctx.textBaseline='top';
  let top=HEIGHT*y/100;
  for(const lines of groups){
    for(const line of lines){
      ctx.fillText(line,WIDTH*x/100,top);
      top+=lineHeight;
    }
    top+=gap;
  }
}
async function renderCard(ctx, mode, template, data, language='zh') {
  const company=language==='en'?template.companyEn:template.company;
  const address=language==='en'?template.addressEn:template.address;
  const slogan=language==='en'?template.sloganEn:template.slogan;
  const [background,logo,qr,sideLogo]=await Promise.all([getImage(template.background),getImage(template.logo),getImage(template.qr),getImage(DEFAULT_SIDE_LOGO)]);
  const size=cardDimensions(mode);
  ctx.clearRect(0,0,size.width,size.height);
  ctx.save();
  round(ctx,0,0,size.width,size.height,template.radius);
  ctx.clip();
  demoBackground(ctx,mode,size.width);
  if(background) fitImage(ctx,background,0,0,size.width,size.height,true);
  ctx.translate((size.width-WIDTH)/2,0);
  if(sideLogo){
    // Preserve the supplied logo contours and alpha while tinting only the artwork.
    const mark=document.createElement('canvas');mark.width=330;mark.height=370;
    const markCtx=mark.getContext('2d');
    markCtx.drawImage(sideLogo,98,63,330,370,0,0,330,370);
    markCtx.globalCompositeOperation='source-in';
    markCtx.fillStyle=mode==='business'?'#8b754b':mode==='brandRed'?'#ffffff':'#fbe8eb';markCtx.fillRect(0,0,mark.width,mark.height);
    const sideHeight=HEIGHT*.94,sideWidth=sideHeight*mark.width/mark.height;
    ctx.save();ctx.imageSmoothingQuality='high';
    if(mode==='brandRed') ctx.globalAlpha=.12;
    ctx.drawImage(mark,WIDTH*.88-sideWidth/2,(HEIGHT-sideHeight)/2,sideWidth,sideHeight);ctx.restore();
  }
  const l=template.layout;
  const box = ([x,y,w,h]) => [WIDTH*x/100,HEIGHT*y/100,WIDTH*w/100,HEIGHT*h/100];
  if(logo){
    if(mode==='business'||mode==='brandRed'){
      const [x,y,width,height]=box(l.logo);
      const layer=document.createElement('canvas');
      const scale=3;
      layer.width=Math.ceil(width*scale);
      layer.height=Math.ceil(height*scale);
      const logoContext=layer.getContext('2d');
      logoContext.scale(scale,scale);
      fitBrandLogos(logoContext,logo,template.logo,0,0,width,height);
      logoContext.globalCompositeOperation='source-in';
      logoContext.fillStyle=template.accent;
      logoContext.fillRect(0,0,layer.width,layer.height);
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(layer,x,y,width,height);
    }else{
      fitBrandLogos(ctx,logo,template.logo,...box(l.logo));
    }
  }
  else if(company){
    const [x,y,w,h]=box(l.logo);
    const s=h*.68;
    ctx.fillStyle=template.accent;
    round(ctx,x,y+h*.1,s,s,s*.22);
    ctx.fill();
    ctx.strokeStyle=mode==='business'?'#262626':'#fff';
    ctx.lineWidth=s*.075;
    ctx.beginPath();
    ctx.moveTo(x+s*.22,y+h*.1+s*.63);
    ctx.lineTo(x+s*.43,y+h*.1+s*.31);
    ctx.lineTo(x+s*.56,y+h*.1+s*.53);
    ctx.lineTo(x+s*.75,y+h*.1+s*.27);
    ctx.stroke();
    writeLine(ctx,language==='en'?'MATDAO':'新材道',[(x+s*1.32)/WIDTH*100,y/HEIGHT*100+h/HEIGHT*22,(w-s*1.32)/WIDTH*100,l.logo[3]*.42],template.ink,'400');
  }
  writeName(ctx,data.name,data.nameTitle,l.name,template.ink,l.role[3]);
  writeName(ctx,data.role,data.phone,l.role,template.accent,l.role[3],template.ink,.8);
  const companyBox=language==='en'?(l.companyEn??l.company):l.company;
  const companyBounds=writeLine(ctx,company,companyBox,template.ink,'400');
  writeParagraphs(ctx,data.affiliation,l.affiliation,template.accent,'400',Math.max(1,companyBox[1]-l.affiliation[1]-1.5));
  const emailLabel=data.email?(language==='en'?'Email: ':'邮箱：')+data.email.replace(/^(?:邮箱[：:]\s*|Email:\s*)/i,''):'';
  const contactGap=HEIGHT*.024;
  const addressBounds=writeLine(ctx,(language==='en'?'Address: ':'地址：')+address.replace(/\s*\r?\n\s*/g,' ').replace(/^(?:地址[：:]\s*|Address:\s*)/i,''),language==='en'?(l.addressEn??l.address):l.address,template.muted,'400',companyBounds?{bottom:companyBounds.bottom,gap:contactGap}:null);
  const emailBounds=writeLine(ctx,emailLabel,[l.email[0],l.email[1],l.email[2],l.affiliation[3]],template.muted,'400',addressBounds?{bottom:addressBounds.bottom,gap:contactGap}:null);
  writeLine(ctx,slogan,l.slogan,template.muted,'400');
  const [qrBoxX,qrBoxY,qrWidth,qrHeight]=box(l.qr);
  const qrSize=Math.min(qrWidth,qrHeight);
  const qrX=qrBoxX,qrY=qrBoxY;
  const qrPaper=mode==='business'?'#f3f0e9':'#ffffff';
  ctx.fillStyle=qrPaper;
  ctx.fillRect(qrX,qrY,qrSize,qrSize);
  // This fixed QR has 29 modules. Reserve a four-module quiet zone per side.
  const inset=template.qr===DEFAULT_QR?qrSize*4/37:Math.max(10,qrSize*.07);
  ctx.fillStyle=qrPaper;
  ctx.fillRect(qrX+inset,qrY+inset,qrSize-2*inset,qrSize-2*inset);
  if(qr){
    ctx.imageSmoothingEnabled=false;
    let qrArtwork=qr;
    if(mode==='business'){
      const softenedQr=document.createElement('canvas');softenedQr.width=qr.width;softenedQr.height=qr.height;
      const softenedCtx=softenedQr.getContext('2d');softenedCtx.drawImage(qr,0,0);
      softenedCtx.globalCompositeOperation='multiply';softenedCtx.fillStyle=qrPaper;
      softenedCtx.fillRect(0,0,softenedQr.width,softenedQr.height);qrArtwork=softenedQr;
    }
    fitImage(ctx,qrArtwork,qrX+inset,qrY+inset,qrSize-2*inset,qrSize-2*inset);
    ctx.imageSmoothingEnabled=true;
  }else{
    ctx.save();
    ctx.fillStyle=mode==='business'?'#766346':'#6b6b6b';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    setFont(ctx,'400',qrSize*.12);
    ctx.fillText(language==='en'?'QR CODE':'二维码占位',qrX+qrSize/2,qrY+qrSize*.46);
    setFont(ctx,'400',qrSize*.073);
    ctx.fillText(language==='en'?'PLACEHOLDER':'待上传',qrX+qrSize/2,qrY+qrSize*.64);
    ctx.restore();
  }
  const websiteBox=l.website??DEFAULT_LAYOUT.website;
  ctx.save();ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=template.muted;
  setFont(ctx,'400',HEIGHT*websiteBox[3]/100);
  ctx.fillText('www.matdao.com',qrX+qrSize/2,HEIGHT*websiteBox[1]/100,WIDTH*websiteBox[2]/100);ctx.restore();
  ctx.restore();
}
function makeRenderer(canvas){
  let sequence=0;
  return async (mode,template,data,language)=>{
    const revision=++sequence;
    const frame=document.createElement('canvas');
    frame.width=cardDimensions(mode).width;
    frame.height=HEIGHT;
    await renderCard(frame.getContext('2d'),mode,template,data,language);
    if(revision===sequence){
      canvas.width=frame.width;canvas.height=frame.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(frame,0,0);
    }
  };
}
function downloadFile(blob,filename) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function bindSwitch(onChange) {
  const buttons=[...document.querySelectorAll('[data-mode]')];
  buttons.forEach(button=>button.addEventListener('click',()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    onChange(button.dataset.mode);
  }));
}
