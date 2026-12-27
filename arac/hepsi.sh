# Bütün örnek mekânları çeker, iki ızgara yapar
for g in "han orman kasaba liman kar lav" "magara col bataklik sehir kemik dag"; do A=(); F=(); for y in $g; do A+=(ekran/s_$y.png "/galeri/sahne.html?yer=$y$1"); F+=(ekran/s_$y.png); done; node arac/kare.mjs 1200x675 "${A[@]}" | grep -v '"fps"'; n=$((n+1)); py -3 arac/izgara.py ekran/iz$n.jpg 2 900 "${F[@]}"; done
