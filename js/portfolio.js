/* 107-1쪽: 작품 파일을 모아 포트폴리오 사이트 프롬프트를 써요 */
const PF_MAX=12,PF_PAGES=6;
const PF_RULE=`지킬 것:
- 첨부한 이미지는 다시 그리거나 바꾸지 말고 그대로 사용해 줘.
- 모든 작품 아래에 'AI로 생성한 이미지를 편집해 완성'이라고 작게 적어 줘.
- 실명, 얼굴 사진, 연락처를 넣는 칸은 만들지 마.
- 이미지를 바로 넣을 수 없으면 그 자리에 파일 이름을 적은 빈 상자를 만들어 줘.`;
/* {닉} {캐릭터} {목록}은 학생이 쓴 내용으로 바뀌고, [ ] 안은 학생이 직접 채워요 */
const PF_EX=[
['깔끔한 갤러리','작품을 한눈에 보여 주는 기본형',`첨부한 이미지와 PDF로 내 AI 아트 포트폴리오 웹사이트를 한 페이지로 만들어 줘.

사이트 이름: {닉}의 AI 아트 스튜디오
첨부한 작품:
{목록}

구성:
1. 첫 화면: 사이트 이름, 한 줄 소개 "[나를 소개하는 한 문장]", 대표작 1점을 크게
2. 작품 갤러리: 작품마다 이미지, 제목, 한 줄 설명
3. 만든 과정: 처음 프롬프트와 마지막 프롬프트 비교
4. 배운 점: "[수업에서 배운 점 한 문장]"

디자인: 흰 배경, 남색 글자, 주황 포인트 색, 여백이 넓고 깔끔하게
기능: 작품을 누르면 크게 보이고, 휴대폰에서도 보기 좋게

`+PF_RULE],
['캐릭터 이야기','내 캐릭터가 안내하는 그림책형',`첨부한 이미지와 PDF로 내 캐릭터 '{캐릭터}'이(가) 주인공인 포트폴리오 웹사이트를 만들어 줘. 아래로 내리면 그림책처럼 이야기가 이어지게 해 줘.

사이트 이름: {캐릭터}의 모험
첨부한 작품:
{목록}

이야기 순서:
1. 등장: 캐릭터 소개와 성격 "[캐릭터 성격 한 문장]"
2. 여행: 장면 이미지를 한 장씩 크게 보여 주고, 장면마다 이야기 한 문장
3. 포스터: 완성한 포스터를 영화 포스터처럼 전시
4. 만든 사람: {닉}, "[만들면서 가장 재미있었던 점]"

디자인: 밤하늘 같은 남색 배경, 별빛 노랑 글자, 둥글고 귀여운 느낌
기능: 화면을 내리면 장면이 부드럽게 나타나고, 휴대폰에서도 보기 좋게

`+PF_RULE],
['온라인 전시관','어두운 미술관 분위기의 전시형',`첨부한 이미지와 PDF로 미술관 같은 온라인 전시관 웹사이트를 만들어 줘.

전시 제목: "[전시 제목]"
작가: {닉}
첨부한 작품:
{목록}

구성:
1. 입구: 전시 제목, 작가 이름, '관람 시작' 버튼
2. 전시실: 작품을 액자에 걸린 것처럼 한 점씩 크게 보여 주고, 옆에 작품 라벨(제목, 도구, 프롬프트, 설명)
3. 작가의 말: "[전시를 만든 이유 한두 문장]"
4. 출구: 관람해 주셔서 고맙다는 인사

디자인: 어두운 회색 벽, 작품을 비추는 따뜻한 조명, 글자는 작고 또렷하게
기능: 이전·다음 버튼으로 작품을 넘기고, 휴대폰에서도 보기 좋게

`+PF_RULE]];
const PF_ADD=[['작품 목록','첨부한 작품:\n{목록}'],['소개 글','소개 글: "[나를 소개하는 한 문장]"'],['색과 분위기','디자인: [좋아하는 색] 배경에 [원하는 분위기] 느낌으로'],['작품 순서','작품 순서: [가장 먼저 보여 줄 작품]부터 [마지막 작품]까지'],['움직임 효과','효과: 화면을 내리면 작품이 부드럽게 나타나게'],['휴대폰 화면','휴대폰에서도 글자와 이미지가 잘리지 않게'],['지킬 것',PF_RULE]];
const pfFill=(t,x)=>t.replaceAll('{닉}',()=>x.nick).replaceAll('{캐릭터}',()=>x.hero||'[캐릭터 이름]').replaceAll('{목록}',()=>x.files.length?x.files.map(f=>'- '+f.n).join('\n'):'- [첨부할 파일 이름과 작품 설명]');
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
