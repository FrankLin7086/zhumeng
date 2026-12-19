import json,glob,statistics as st
med=lambda v:int(st.median(v)) if v else None
T=0
for f in sorted(glob.glob((__import__('os').environ.get('OUT','/tmp/zt/r116')+'/*.txt'))):
    rs=[json.loads(l) for l in open(f) if l.startswith('{')];n=len(rs);T+=n
    bad=[l[:150] for l in open(f) if not l.startswith('{')]
    at=lambda k:[r['tierAt'][str(k)] for r in rs if str(k) in r['tierAt']]
    bt={};[bt.__setitem__(r['log'].split(':t')[-1],bt.get(r['log'].split(':t')[-1],0)+1) for r in rs if r['busts']]
    S=lambda key,fld:sum(r[key][fld] for r in rs)
    m=lambda key:(f"{S(key,'n')}件 毛利{100*S(key,'pf')/S(key,'rev'):.1f}%" if S(key,'rev') else '0件')
    ends=[r['endAt'] for r in rs if r['endAt'] is not None];et={}
    for r in rs:
        if r['endType']:et[r['endType']]=et.get(r['endType'],0)+1
    print(f"== {rs[0]['strat']} n={n} 破產{sum(r['busts'] for r in rs)} {bt}｜土包{len(at(1))}({med(at(1))}) 丙{len(at(2))}({med(at(2))}) 乙{len(at(3))}({med(at(3))}) 甲{len(at(4))}({med(at(4))}) 終章{len(ends)}({med(ends)})")
    print(f"   結局{et}｜手動/30天 {st.median([r['manual30'] for r in rs])}｜急診增資{sum(r['erUsed'] for r in rs)}｜卡住工地{sum(r['stuck'] for r in rs)}｜持股中位{st.median([r['own'] for r in rs])}｜期末現金中位{med([r['cash'] for r in rs])}萬 資本中位{med([r['cap'] for r in rs])}萬 信譽中位{med([r['rep'] for r in rs])}")
    print(f"   統包 投{sum(r['tkBid'] for r in rs)} 得{sum(r['tkWon'] for r in rs)} 完工{m('tk')}｜甲等一般公共 {m('pubBig')}｜甲等民間分包 {m('pri4')}｜甲等平均品質 {st.mean([r['t4all']['q'] for r in rs if r['t4all']['n']] or [0]):.0f}")
    ip=[r['ipo'] for r in rs]
    if any(ip):
        g=lambda k:[r['ipoAt'][k] for r in rs if k in r['ipoAt']]
        pls=[x for r in rs if r['ipo']>=2 for x in r['pl']]
        print(f"   興櫃{len(g('1'))}({med(g('1'))}) 上櫃{len(g('2'))}({med(g('2'))}) 上市{len(g('3'))}({med(g('3'))})｜上櫃後年獲利/資本 中位{st.median(pls) if pls else None}% <3%占{100*sum(x<3 for x in pls)/max(1,len(pls)):.0f}% ≥6%占{100*sum(x>=6 for x in pls)/max(1,len(pls)):.0f}%")
    rec=[r['ipoRec'] for r in rs if r.get('ipoRec')]
    if rec:print(f"   股東會 達標{sum(x['hit'] for x in rec)} 未達標{sum(x['miss'] for x in rec)}")
    print(f"   甲等億元以上案平均品質 {st.mean([r['q4'] for r in rs if r['q4']] or [0]):.0f}｜近5年年均淨利中位 {med([r['net5'] for r in rs])}萬")
    m4=[r for r in rs if r.get('min4') is not None]
    if m4:print(f"   甲等後：單一事件最大損失 中位{med([r['maxEv'] for r in m4])}萬 最大{max(r['maxEv'] for r in m4)}萬（占當時現金 中位{med([r['maxEvCash'] for r in m4])}% 最大{max(r['maxEvCash'] for r in m4)}%）｜現金最低點 中位{med([r['min4'] for r in m4])}萬 最低{min(r['min4'] for r in m4)}萬｜現金曾為負 {sum(r['min4']<0 for r in m4)}/{len(m4)}｜虧損年度合計 {sum(r['lossY'] for r in m4)}")
    errs=[e for r in rs for e in r['errs']]
    if errs or bad:print('   ERR',errs[:3],bad[:2])
print('總局數',T)
