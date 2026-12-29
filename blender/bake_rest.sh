set -e
P=../.venv/Scripts/python
for g in F A; do [ -f bkm/${g}_night.npy ] || $P bake_modern.py $g night 2048 512; done
for m in day night; do for g in V F A; do $P lm_convert_modern.py ${g}_$m; done; done
$P export_modern.py
