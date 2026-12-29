set -e
P=../.venv/Scripts/python
$P lm_geo_modern.py
for m in day night; do for g in V F A; do s=512; [ $g = V ] && s=384; $P bake_modern.py $g $m 2048 $s 2>&1 | grep -v HIP; done; done
for m in day night; do for g in V F A; do $P lm_convert_modern.py ${g}_$m; done; done
$P export_modern.py | tail -40
