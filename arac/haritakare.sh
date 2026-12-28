# Harita tablasının karelerini çeker: bash arac/haritakare.sh
export MSYS_NO_PATHCONV=1; PORT=${PORT:-4879} DND_KAYIT=$(cygpath -m "$(mktemp -d)") node sunucu.mjs > /dev/null 2>&1 & S=$!; export PORT=${PORT:-4879}; sleep 1.5
node arac/kare.mjs 1366x768 ekran/h_bas.png "/galeri/harita.html?veri=bas" ekran/h_yol.png "/galeri/harita.html?veri=yol&sec=20" &
node arac/kare.mjs 390x800 ekran/h_mob.png "/galeri/harita.html?veri=yol&sec=5" & wait %2 %3; kill $S
