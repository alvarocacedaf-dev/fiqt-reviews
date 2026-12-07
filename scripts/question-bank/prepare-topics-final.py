"""Build reviewed BFI04 final crops. Coordinates refer to 700px-wide previews.
Run tmp/topics-final/render.py first with the catalog-matched local ZIP.
Each region explicitly names its source and page, including multi-file questions.
"""
import json,re,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
R=Path('tmp/topics-final'); S=json.loads((R/'sources.json').read_text(encoding='utf8'))
def r(s,p,x,y,x2,y2): return [s,p,x,y,x2,y2]
Q=[]
def add(s,n,*regions,context=None): Q.append((s,n,(context or [])+list(regions)))
c0=[r(0,1,38,235,660,312)]
add(0,1,r(0,1,30,394,342,495))
add(0,2,r(0,1,20,501,345,607),context=c0)
add(0,3,r(0,1,15,612,344,724),r(0,1,362,393,660,463),context=c0)
add(0,4,r(0,1,345,479,650,583),context=[r(0,1,37,322,666,387)])
add(0,5,r(0,1,347,596,650,724),context=c0)
add(0,6,r(0,1,14,731,494,787),r(0,1,22,789,534,878),context=c0)
c1=[r(1,1,76,261,575,313)]
add(1,1,r(1,1,76,323,611,387),context=c1)
add(1,2,r(1,1,76,400,608,499),context=c1)
add(1,3,r(1,1,76,509,611,559),r(1,1,77,557,366,588),context=c1)
add(1,4,r(1,1,78,598,402,678),r(1,1,402,562,543,702))
add(1,5,r(1,1,78,704,617,781))
c6=[r(6,1,101,258,588,313)]
add(6,1,r(6,1,96,320,608,463),context=c6)
add(6,2,r(6,1,94,488,606,703))
add(6,3,r(6,1,91,726,619,811),context=c6)
add(6,4,r(6,1,90,832,607,901),r(7,1,90,84,601,149))
add(7,5,r(7,1,90,174,326,272))
add(9,1,r(9,1,73,498,594,899))
for n,y,y2 in [(2,108,193),(3,207,293),(4,307,411),(5,423,461),(6,473,563)]: add(9,n,r(9,2,77,y,594,y2))
c11=[r(11,1,70,377,602,412)]
add(11,1,r(11,1,68,432,607,558),context=c11)
add(11,2,r(11,1,68,566,605,612),context=c11)
add(11,3,r(11,1,68,619,605,773),r(11,2,90,90,548,453))
add(11,4,r(11,2,66,460,610,554))
add(11,5,r(11,2,65,559,592,704))
add(11,6,r(11,2,65,717,593,930))
add(13,1,r(13,1,107,319,347,473))
add(13,2,r(13,1,106,478,349,763))
add(13,3,r(13,1,359,318,601,478))
add(13,4,r(13,1,363,484,603,559))
add(15,1,r(15,1,36,219,328,375))
add(15,2,r(15,1,31,380,332,613))
add(15,3,r(15,1,343,217,662,287))
add(15,4,r(15,1,341,302,667,423))
add(15,5,r(15,1,341,438,663,553))
add(16,1,r(16,1,74,5,435,38),r(16,1,79,57,343,298))
add(16,2,r(16,1,52,301,345,401))
add(19,1,r(19,1,103,325,385,461))
add(19,2,r(19,1,107,469,388,599))
add(19,3,r(19,1,107,610,390,848))
add(19,4,r(19,1,393,322,676,774))
add(20,6,r(20,1,46,218,638,484))
add(23,1,r(23,1,45,326,661,591),r(23,1,76,633,356,929),r(23,1,388,633,662,786))
add(23,2,r(23,1,362,831,668,921),r(23,2,62,66,351,293))
add(23,3,r(23,2,44,304,350,486))
add(23,4,r(23,2,43,498,352,719),r(23,2,391,66,670,113))
add(23,5,r(23,2,364,126,674,415))
add(23,6,r(23,2,364,431,674,719))
c25=[r(25,1,80,291,640,363)]
add(25,1,r(25,1,80,388,659,527),context=c25)
add(25,2,r(25,1,80,535,659,646),context=c25)
add(25,3,r(25,1,80,651,657,777),context=c25)
add(25,4,r(25,1,80,791,662,871),r(25,2,80,80,661,164))
add(25,5,r(25,2,80,170,661,324),context=c25)
add(25,6,r(25,2,80,331,661,470),context=c25)
add(27,1,r(27,1,105,302,390,757))
add(27,2,r(27,1,101,770,390,835),r(27,1,409,302,685,599))
add(27,4,r(27,2,88,349,379,601),r(27,2,409,63,679,225))
add(27,5,r(27,2,384,245,679,304))
add(27,6,r(27,2,379,318,677,603))
add(28,1,r(28,1,75,324,362,513))
add(28,2,r(28,1,76,523,363,715))
add(28,3,r(28,1,75,719,362,835))
add(28,4,r(28,1,371,323,665,433))
add(28,5,r(28,1,369,443,660,627))
add(28,6,r(28,1,371,639,658,692))
add(28,7,r(28,1,371,697,660,782))
# A different paper's complete Q4 is appended to the 2026-1 A/B file.
# Its preceding Q3 has no beginning and is excluded.
add(29,4,r(29,2,38,415,349,503),r(29,2,348,140,669,453))
notes={i:'Solucionario del examen ya representado; no añade preguntas ni respuestas.' for i in [2,3,4,5,8,10,12,14,17,18,24,26]}
notes.update({13:'P5/P6 repetidas de 2022-2 P5/P6.',16:'P3/P5 repetidas de 2022-2; P4/P6 se usan sin anotaciones de 2024-2. La página 2 corresponde al examen 2024-2 ya incorporado. P1 omite solo una anotación entre título e inciso a.',19:'P5 y continuación en parte 2: repetida de 2022-2 P6.',20:'P6 incluida; continuación P5 ya representada.',21:'Fotografía del mismo examen 2025-1 incorporado desde PDF.',22:'Fotografía del mismo examen 2025-1 incorporado desde PDF.',27:'P3 repite 2024-2 P4, se usa su figura impresa original.',29:'Página 1: copia de 2026-1. Página 2: otro examen fechado 20/07/2026; solo P4 tiene enunciado completo. Fragmento anterior excluido.'})
out=R/'questions';out.mkdir(exist_ok=True);questions=[]
for s,n,regions in Q:
 pieces=[]
 for si,p,x,y,x2,y2 in regions:
  im=Image.open(R/f'{si}_{p}.jpg').convert('RGB');scale=im.width/700;box=tuple(round(v*scale) for v in (x,y,x2,y2));assert box[2]<=im.width and box[3]<=im.height,(si,p,box,im.size);piece=im.crop(box);pieces.append(piece)
 width=max(im.width for im in pieces);height=sum(im.height for im in pieces)+12*(len(pieces)+1);canvas=Image.new('RGB',(width+24,height),'white');top=12
 for im in pieces:canvas.paste(im,(12,top));top+=im.height+12
 term=re.search(r'20\d\d-\d',S[s]['title'])[0];qid=f'bfi04-final-{term}-s{s}-q{n}';f=out/(qid+'.jpg');canvas.save(f,quality=95)
 used=list(dict.fromkeys(si for si,*_ in regions));sourcePages=sorted(set(p for si,p,*_ in regions if si==s))
 questions.append(dict(id=qid,duplicateKey=qid,originalNumber=n,sourceId=S[s]['id'],sourceTitle=' + '.join(S[i]['title'] for i in used),term=term,page=sourcePages[0],sourcePages=sourcePages,sourceIds=[S[i]['id'] for i in used],assetPath=f'question-bank/bfi04-final/v1/{qid}.jpg',status='reviewed',sha256=hashlib.sha256(f.read_bytes()).hexdigest(),width=canvas.width,height=canvas.height,printWidth=round(max(a[4]-a[2] for a in regions)/700*595.28,2),localSource=S[s]['file_name'],containsAnnotations=s in [0,1,6,13,15,16,28],rectangles=regions))
bank=dict(version=1,courseId=S[0]['course_id'],courseCode='BFI04',courseName='Tópicos Especiales en Física',examType='final',examCount=len(set(q['term'] for q in questions)),questions=questions,sources=[dict(id=s['id'],title=s['title'],fileName=s['file_name'],sha256=s['localSha256'],questionCount=sum(q['sourceId']==s['id'] for q in questions),notes=notes.get(i,'')) for i,s in enumerate(S)])
Path('data/question-banks/bfi04-final.json').write_text(json.dumps(bank,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for start in range(0,len(questions),8):
 sheet=Image.new('RGB',(1400,1100),'#ddd');d=ImageDraw.Draw(sheet)
 for j,q in enumerate(questions[start:start+8]):
  im=Image.open(out/(q['id']+'.jpg'));im.thumbnail((340,510));x=j%4*350;y=j//4*550;sheet.paste(im,(x,y+25));d.text((x,y+3),q['id'],fill='black')
 sheet.save(R/f'crops-{start//8}.jpg')
print(len(questions),'questions',bank['examCount'],'terms')


