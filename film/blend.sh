cd /home/user/film
for j in "track ls" "end ls" "track vt" "end vt"; do for k in 1 2 3; do STEP=1 env/bin/python scenes.py $j range >> render.log 2>&1 && break; done; echo "FULL $j" >> render.log; done
