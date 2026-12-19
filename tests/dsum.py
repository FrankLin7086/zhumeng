import json,sys,statistics as st
for f in sys.argv[1:]:
    rs=[json.loads(l) for l in open(f) if l.startswith('{')];n=len(rs)
    b=[r for r in rs if r['bustT'] is not None]
    print(f"== {f.split('/')[-1][:-4]} n={n} 破產 {len(b)} ({100*len(b)/n:.0f}%) 破產等級 {sorted(r['bustT'] for r in b)}")
    for t in ['0','1','2']:
        d=[r['dg'][t] for r in rs if t in r['dg']]
        if not d:continue
        S=lambda k:sum(x[k] for x in d);h=[r['h'][int(t)] for r in rs]
        rev=sum(x['rev'] for x in h);pf=sum(x['pf'] for x in h);nj=sum(x['n'] for x in h)
        print(f"   等級{t}: 平均停留 {S('days')/len(d):.0f} 天｜工班使用率 {100*S('jobs')/max(1,S('crews')):.0f}%｜沒工地的天數 {100*S('idle')/S('days'):.0f}%｜有案卻因緩衝不接 {100*S('noFit')/S('days'):.0f}%｜得標率 {100*S('win')/max(1,S('bid')):.0f}%｜平均工班 {S('crews')/S('days'):.1f}｜每年完工 {nj/S('days')*360:.1f} 件、營收 {rev/S('days')*360:.0f} 萬、工程毛利 {pf/S('days')*360:.0f} 萬（{100*pf/max(1,rev):.1f}%）｜每年管銷 {S('ohSum')/S('days')*360/1e4:.0f} 萬")
