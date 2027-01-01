cd /home/user/film
for j in "$@"; do set -- $j; n=0; until v/bin/python scenes.py $1 $2 range >> render.log 2>&1; do n=$((n+1)); [ $n -gt 3 ] && break; done; echo "DONE $j" >> render.log; done
