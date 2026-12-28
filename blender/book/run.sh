cd .
python3 froth.py ./frames/froth.png 2 1.06 16
for b in "1 2" "3 4" "5 6" "7 8" "9 10" "11 12" "13 14" "15 16" "17 18" "19"; do python3 book.py ./frames/m_ .72 14 1 $b; done
python3 book.py ./frames/blind_ 1.4 12 0 0
python3 book.py ./frames/still_ 1.4 12 1 0
python3 book.py ./frames/still_ 1.4 12 1 20
echo DONE
