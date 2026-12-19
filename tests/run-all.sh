#!/bin/sh
# 每次改版都跑：按鈕與動作對應、介面回歸、核心流程
cd "$(dirname "$0")"
for t in tact tui t4 t10 tnb ttk tmode text tzj; do echo "== $t"; timeout 300 node $t.js 2>&1 | tail -3; done
