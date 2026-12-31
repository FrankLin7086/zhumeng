#!/bin/sh
# 每次改版都跑。任何一支測試失敗、找不到檔案、或沒有印出通過訊息，整批回報失敗（結束碼 1）。
cd "$(dirname "$0")"
fail=0
check(){ name="$1"; shift
  if [ ! -f "$name.js" ]; then echo "❌ $name：找不到測試檔"; fail=1; return; fi
  out=$(timeout 400 env "$@" node "$name.js" 2>&1); code=$?
  if [ $code -ne 0 ] || echo "$out" | grep -q "❌\|TypeError\|ReferenceError\|SyntaxError" || ! echo "$out" | grep -q "errs \[\]\|errs 0\|通過 "; then
    echo "❌ $name $*（結束碼 $code）"; echo "$out" | grep "❌\|Error\|errs" | head -8; fail=1
  else echo "✅ $name $*"; fi; }
check tact
for s in 1 2 3 4 5 6 7 8 9 10; do check tui SEED=$s; done
for t in t4 t10 t23 t24 tnb ter tstory tret tauto tprep ttk tmode text tzj tdonate tbal tsave tqc tfc tname tdev tres tguard timg tarch tch1 tfu4 tstaff thaggle tpri tpay tseg trival tcrisis tread tmt tcloud trank tstat; do check $t; done
if [ $fail -ne 0 ]; then echo "== 有測試失敗"; exit 1; fi
echo "== 全部通過"
