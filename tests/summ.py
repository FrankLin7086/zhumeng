import json,sys,glob,statistics as st
for f in sorted(glob.glob(sys.argv[1])):
    rs=[json.loads(l) for l in open(f) if l.startswith('{')]
    n=len(rs);mt=[r['maxTier'] for r in rs]
    def at(k):
        v=[r['tierAt'].get(str(k)) for r in rs if str(k) in r['tierAt']]
        return f"{len(v)}/{n} 中位 {int(st.median(v))}天" if v else f"0/{n}"
    print(f"{f}: 破產 {sum(r['busts'] for r in rs)}/{n}｜土包 {at(1)}｜丙 {at(2)}｜乙 {at(3)}｜甲 {at(4)}｜急診增資 {sum(r['erUsed'] for r in rs)}｜結束 {[r['end'] for r in rs]}｜持股 {[r['own'] for r in rs]}")
    errs=[e for r in rs for e in r['errs']]
    if errs:print('  errs',errs[:3])
