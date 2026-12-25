"""Trajetórias eleitorais por pessoa, 2004 a 2024, a partir de consulta_cand do TSE (D94).

Uso: python3 tools/dados/trajetorias_tse.py PASTA
PASTA (fora do repositório) deve conter consulta_cand_AAAA.zip, renomeados para AAAA.zip, de
https://cdn.tse.jus.br/estatistica/sead/odsele/consulta_cand/consulta_cand_AAAA.zip
Liga candidaturas pelo título eleitoral, em memória, e imprime só agregados.
Nunca gravar no repositório o dado bruto nem o intermediário por pessoa.
Limites: a janela começa em 2004 (percentuais de "já foi eleito" são mínimos) e a situação de
vice-prefeitos de 2008 está incompleta na base.
"""
import csv, io, sys, zipfile
import collections as K
import statistics as S

C={"VEREADOR":"VER","PREFEITO":"PREF","VICE-PREFEITO":"VPREF","DEPUTADO ESTADUAL":"EST","DEPUTADO DISTRITAL":"EST","DEPUTADO FEDERAL":"FED","SENADOR":"SEN","GOVERNADOR":"GOV","VICE-GOVERNADOR":"VGOV","PRESIDENTE":"PRES","VICE-PRESIDENTE":"VPRES"}


def ler(pasta, y):
    z = zipfile.ZipFile(f"{pasta}/{y}.zip"); d = {}
    for n in z.namelist():
        if not n.endswith(".csv") or "BRASIL" in n: continue
        for r in csv.DictReader(io.TextIOWrapper(z.open(n),"latin1"),delimiter=";"):
            c=C.get(r["DS_CARGO"].upper())
            if not c or "ORDIN" not in r["NM_TIPO_ELEICAO"].upper() or "EXTRA" in r["NM_TIPO_ELEICAO"].upper() or "SUPLEM" in r["DS_ELEICAO"].upper(): continue
            t=r["NR_TITULO_ELEITORAL_CANDIDATO"].strip().zfill(12)
            if not t.isdigit() or int(t)<1000: continue
            s=r["DS_SIT_TOT_TURNO"].upper();el=s.startswith("ELEITO") or s=="MÉDIA"
            if s.startswith("#") : 
                if t in d: continue
            o=d.get(t)
            nas=r["DT_NASCIMENTO"][-4:]
            d[t]=(c,el or bool(o and o[1]),r["SG_PARTIDO"],r["SG_UF"],r["SG_UE"],int(nas) if nas.isdigit() else 0,r["DS_OCUPACAO"])
    return d


if len(sys.argv) < 2:
    sys.exit(__doc__)
Y=list(range(2004,2025,2));D = {y: ler(sys.argv[1], y) for y in Y}
P=lambda a,b:f"{a}/{b}={100*a/max(b,1):.1f}%"
ld=lambda t:t
ORD=["VER","VPREF","PREF","EST","FED","SEN","VGOV","GOV"]
print("== Reeleição: eleitos em Y que disputam o MESMO cargo 4 anos depois e vencem; disputa outra coisa em Y+2/Y+4")
for c in ORD:
    n=same=win=0;o2=K.Counter();w2=K.Counter();o4=K.Counter();w4=K.Counter()
    for y in Y:
        if y+4>2024: continue
        for t,r in D[y].items():
            if r[0]!=c or not r[1]: continue
            n+=1
            a=D[y+4].get(t)
            if a:
                if a[0]==c: same+=1;win+=a[1]
                else: o4[a[0]]+=1;w4[a[0]]+=a[1]
            b=D[y+2].get(t)
            if b:o2[b[0]]+=1;w2[b[0]]+=b[1]
    print(c,n,"tenta reel",P(same,n),"vence",P(win,same),"| Y+2",{k:(v,P(w2[k],v)) for k,v in o2.most_common(5)},"| Y+4",{k:(v,P(w4[k],v)) for k,v in o4.most_common(5)})
print("== Primeira candidatura (coorte sem candidatura anterior desde 2004, a partir de 2012): taxa de vitoria e idade mediana")
seen=set()
for y in Y:
    if y>=2012:
        g=K.defaultdict(list)
        for t,r in D[y].items():
            if t not in seen: g[r[0]].append((r[1],y-r[5] if r[5] else None))
        if y in(2020,2022,2024,2018):print(y,{c:(len(v),P(sum(x[0] for x in v),len(v)),S.median([x[1] for x in v if x[1]])) for c,v in g.items()})
    seen|=set(D[y])
print("== Passado dos eleitos (2018-2024): já eleito antes p/ ..., primeira candidatura, derrotas antes da 1a vitória naquele cargo")
for c in ORD:
    n=0;prev=K.Counter();lost=0;first=0;mud=0;nl=K.Counter()
    ids=set()
    for y in (2018,2020,2022,2024):
        for t,r in D[y].items():
            if r[0]==c and r[1] and t not in ids:
                ids.add(t);n+=1;h=[(yy,D[yy][t]) for yy in Y if yy<y and t in D[yy]]
                if not h: first+=1
                w={x[0] for _,x in h if x[1]};
                for k in w: prev[k]+=1
                l=sum(1 for _,x in h if not x[1]);lost+=l>0;nl[min(l,4)]+=1
    print(c,n,"estreante",P(first,n),"com derrota antes",P(lost,n),"derrotas",dict(nl),"ja eleito",{k:P(v,n) for k,v in prev.most_common(6)})
print("== troca de sigla entre candidaturas consecutivas (sem fusao evidente)")
FUS={"PFL":"UNIAO","DEM":"UNIAO","UNIÃO":"UNIAO","PSL":"UNIAO","PMDB":"MDB","PMDB":"MDB","PTB":"PRD","PATRIOTA":"PRD","PATRI":"PRD","PEN":"PRD","PRP":"PRD","PPS":"CIDADANIA","PR":"PL","PRONA":"PL","PT do B":"AVANTE","PTN":"PODE","PSC":"PODE","PHS":"PODE","PODE":"PODE","PSDC":"DC","PRB":"REP","REPUBLICANOS":"REP","PC do B":"PCDOB","PPL":"PCDOB","PTC":"AGIR","PMN":"MOB","MOBILIZA":"MOB","PROS":"SD","SOLIDARIEDADE":"SD","SD":"SD","PRP":"PRD"}
f=lambda s:FUS.get(s,s)
for el in (0,1):
    n=m=0
    for i,y in enumerate(Y):
        if y<2010: continue
        for t,r in D[y].items():
            for yy in (y-2,y-4):
                q=D[yy].get(t) if yy in D else None
                if q:
                    if q[1]==bool(el): n+=1;m+=f(q[2])!=f(r[2])
                    break
    print("eleito antes" if el else "derrotado antes",P(m,n))
print("== n de candidaturas e carreira longa");c=K.Counter()
for y in Y:
    for t in D[y]:c[t]+=1
print("pessoas",len(c),"uma so",P(sum(v==1 for v in c.values()),len(c)),"5+",P(sum(v>=5 for v in c.values()),len(c)))
print("persistentes: 3+ derrotas seguidas e depois eleitas")
n=k=0
for t,v in c.items():
    if v<4: continue
    h=[D[y][t][1] for y in Y if t in D[y]]
    if not any(h[:3]): n+=1;k+=any(h[3:])
print(P(k,n))
oc=K.Counter()
for y in (2020,2024):
    for r in D[y].values():
        if r[0]=="PREF" and r[1]:oc[r[6]]+=1
print("ocup prefeitos",oc.most_common(12));oc=K.Counter()
for r in D[2024].values():
    if r[0]=="VER" and r[1]:oc[r[6]]+=1
print("ocup vereadores",oc.most_common(14))
def coorte(c,y0):
    ids=[t for t,r in D[y0].items() if r[0]==c and r[1]];g=K.Counter();ult=K.Counter()
    for t in ids:
        w={D[y][t][0] for y in Y if y>y0 and t in D[y] and D[y][t][1]}
        for k in w:g[k]+=1
        if not w: ult["nunca mais eleito"]+=1
        n=[y for y in Y if y>y0 and t in D[y]]
        if not n: ult["nunca mais disputou"]+=1
    return len(ids),{k:round(100*v/len(ids),2) for k,v in (g+ult).items()}
for c,y in(("VER",2004),("VER",2008),("PREF",2008),("VPREF",2008),("EST",2010),("FED",2010),("GOV",2010),("GOV",2014)):print(c,y,coorte(c,y))
# volta apos derrota: quem perdeu a prefeitura e depois foi eleito a algo; intervalo fora
n=k=0
for y in Y[:-2]:
    for t,r in D[y].items():
        if r[0]=="PREF" and not r[1]:
            n+=1;k+=any(t in D[z] and D[z][t][1] for z in Y if z>y)
print("derrota prefeito -> eleito depois",n,round(100*k/n,1))
# mudou de municipio
n=m=0
for y in range(2008,2025,4):
    for t,r in D[y].items():
        q=D[y-4].get(t)
        if q and r[1]: n+=1;m+=q[4]!=r[4]
print("eleitos que mudaram de municipio",n,round(100*m/n,2))
