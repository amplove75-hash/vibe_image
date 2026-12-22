/* 107-1쪽: 작품 파일을 모아 포트폴리오 사이트 프롬프트를 써요 */
const PF_MAX=12,PF_PAGES=6;
const PF_RULE=`지킬 것:
- 외부 라이브러리 없이 HTML, CSS, JavaScript만 사용하고, index.html 파일 하나에 모두 넣어 줘.
- 이미지는 위에 적은 images 폴더의 파일 이름을 그대로 써 줘. 새로 그리거나 다른 그림으로 바꾸지 마.
- 이미지가 안 보이면 그 자리에 작품 이름이 나오게 해 줘.
- 모든 작품 아래에 'AI로 생성한 이미지를 편집해 완성'이라고 작게 적어 줘.
- 실명, 얼굴 사진, 연락처를 넣는 칸은 만들지 마.
- 코드를 중간에 줄이지 말고 처음부터 끝까지 다 써 줘. HTML, CSS, JavaScript 부분마다 쉬운 한국어 주석을 달아 줘.`;
/* {닉} {캐릭터} {목록}은 학생이 쓴 내용으로 바뀌고, [ ] 안은 학생이 직접 채워요 */
const PF_EX=[
['깔끔한 갤러리','작품을 한눈에 보여 주는 기본형',`HTML, CSS, JavaScript로 내 AI 아트 포트폴리오 웹사이트를 만들어 줘. 한 페이지로 된 사이트야.

사이트 이름: {닉}의 AI 아트 스튜디오
사용할 이미지:
{목록}

HTML (내용과 구조):
1. 위쪽 메뉴: 소개, 작품, 만든 과정, 배운 점
2. 첫 화면: 사이트 이름, 한 줄 소개 "[나를 소개하는 한 문장]", 대표작 1점을 크게
3. 작품 갤러리: 작품마다 이미지, 제목, 한 줄 설명
4. 만든 과정: 처음 프롬프트 "[처음 쓴 프롬프트]"와 고친 프롬프트 "[마지막에 쓴 프롬프트]" 비교
5. 배운 점: "[수업에서 배운 점 한 문장]"

CSS (디자인):
- 흰 배경, 남색 글자, 주황 포인트 색, 넓은 여백
- 작품은 컴퓨터에서 3칸, 휴대폰에서 1칸으로
- 작품에 마우스를 올리면 살짝 커지게

JavaScript (움직임과 기능):
- 메뉴를 누르면 그 위치로 부드럽게 이동
- 작품을 누르면 화면 가운데에 크게 보이고, 닫기 버튼이나 Esc 키로 닫기

`+PF_RULE],
['캐릭터 이야기','내 캐릭터가 안내하는 그림책형',`HTML, CSS, JavaScript로 내 캐릭터 '{캐릭터}'의 이야기를 보여 주는 포트폴리오 웹사이트를 만들어 줘. 아래로 내리면 그림책처럼 이야기가 이어지게 해 줘.

사이트 이름: {캐릭터}의 모험
사용할 이미지:
{목록}

HTML (내용과 구조):
1. 첫 화면: 사이트 이름과 '이야기 시작' 버튼
2. 등장: 캐릭터 소개와 성격 "[캐릭터 성격 한 문장]"
3. 여행: 장면 이미지를 한 장씩 크게 보여 주고, 장면마다 이야기 한 문장
4. 포스터: 완성한 포스터를 영화 포스터처럼 전시
5. 만든 사람: {닉}, "[만들면서 가장 재미있었던 점]"

CSS (디자인):
- 밤하늘 같은 남색 배경, 별빛 노랑 제목, 둥글고 귀여운 느낌
- 배경에 작은 별이 천천히 반짝이게
- 휴대폰에서도 글자와 이미지가 잘리지 않게

JavaScript (움직임과 기능):
- '이야기 시작'을 누르면 첫 장면으로 부드럽게 이동
- 화면을 내리면 장면이 하나씩 부드럽게 나타나기
- 캐릭터를 누르면 말풍선에 "[캐릭터가 할 말]"이 나오기

`+PF_RULE],
['온라인 전시관','어두운 미술관 분위기의 전시형',`HTML, CSS, JavaScript로 미술관 같은 온라인 전시관 웹사이트를 만들어 줘.

전시 제목: "[전시 제목]"
작가: {닉}
사용할 이미지:
{목록}

HTML (내용과 구조):
1. 입구: 전시 제목, 작가 이름, '관람 시작' 버튼
2. 전시실: 한 번에 작품 한 점과 작품 라벨(제목, 사용 도구, 설명)
3. 작가의 말: "[전시를 만든 이유 한두 문장]"
4. 출구: 관람해 주셔서 고맙다는 인사

CSS (디자인):
- 어두운 회색 벽, 작품 위에서 비추는 따뜻한 조명, 얇은 액자 테두리
- 글자는 작고 또렷하게, 작품이 가장 크게 보이게
- 휴대폰에서는 라벨이 작품 아래로 내려가게

JavaScript (움직임과 기능):
- '관람 시작'을 누르면 전시실이 서서히 밝아지기
- 이전·다음 버튼과 키보드 화살표로 작품 넘기기
- '3 / 8'처럼 지금 몇 번째 작품인지 보여 주기

`+PF_RULE]];
const PF_ADD=[['작품 목록','사용할 이미지:\n{목록}'],['HTML · 소개 글','HTML: 첫 화면에 소개 글 "[나를 소개하는 한 문장]"을 넣어 줘.'],['HTML · 작품 순서','HTML: 작품은 [가장 먼저 보여 줄 작품]부터 [마지막 작품] 순서로 놓아 줘.'],['CSS · 색과 분위기','CSS: [좋아하는 색] 배경에 [원하는 분위기] 느낌으로 꾸며 줘.'],['CSS · 휴대폰 화면','CSS: 휴대폰에서도 글자와 이미지가 잘리지 않게 해 줘.'],['JS · 크게 보기','JavaScript: 작품을 누르면 크게 보이고, 닫기 버튼으로 닫히게 해 줘.'],['JS · 밝게/어둡게','JavaScript: 밝은 화면과 어두운 화면을 바꾸는 버튼을 넣어 줘.'],['지킬 것',PF_RULE]];
/* 내려받는 파일 이름과 프롬프트에 적는 이름을 똑같이 맞춰요 */
const pfNames=L=>{const u=new Set;return L.map(f=>{const b=Sheet.clean(f.n).replace(/[#%&?'+]/g,'');let n=b||'작품',k=2;while(u.has(n.toLowerCase()))n=(b||'작품')+'_'+k++;u.add(n.toLowerCase());return n+'.jpg'})};
const pfList=L=>pfNames(L).map((n,i)=>`- images/${n} (${L[i].n})`).join('\n');
const pfFill=(t,x)=>t.replaceAll('{닉}',()=>x.nick).replaceAll('{캐릭터}',()=>x.hero||'[캐릭터 이름]').replaceAll('{목록}',()=>x.files.length?pfList(x.files):'- [images/파일이름.jpg (작품 이름)]');
/* PDF는 앞에서부터 몇 쪽을 그림으로 바꿔요 */
async function pdfPages(file,max){
  const at=p=>new URL('vendor/pdfjs/'+p,document.baseURI).href;let L;
  try{L=await import(at('pdf.min.mjs'))}catch(e){throw new Error('PDF를 여는 기능을 불러오지 못했어요. 새로고침한 뒤 다시 해 주세요.')}
  L.GlobalWorkerOptions.workerSrc=at('pdf.worker.min.mjs');
  const job=L.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,cMapUrl:at('cmaps/'),cMapPacked:true,standardFontDataUrl:at('standard_fonts/')});
  try{
    let d;try{d=await job.promise}catch(e){throw new Error(e.name==='PasswordException'?'암호가 걸린 PDF는 넣을 수 없어요.':'PDF를 읽을 수 없어요. 다른 파일로 해 주세요.')}
    const out=[];for(let i=1;i<=Math.min(d.numPages,max);i++){const g=await d.getPage(i),b=g.getViewport({scale:1}),v=g.getViewport({scale:1100/Math.max(b.width,b.height)}),c=document.createElement('canvas');c.width=Math.max(1,v.width);c.height=Math.max(1,v.height);await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;let q=.78,u;do{u=c.toDataURL('image/jpeg',q);q-=.15}while(u.length>680000&&q>.2);out.push(u)}
    return{total:d.numPages,out};
  }finally{job.destroy()}
}
