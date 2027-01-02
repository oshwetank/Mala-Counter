# bash fin.sh <film> <out name> : render in parts, join, add sound
cd /home/user/film; f=$1; D=/tmp/claude-0/s/435574292696/scratchpad/videos; rm -f out/$f-[0-9]*.mp4
seq 0 11 | xargs -P 4 -I{} v/bin/python film.py $f part {} 12 || exit 1
for i in $(seq -w 0 11); do echo "file '$PWD/out/$f-$i.mp4'"; done > out/$f.txt
v/bin/python mix.py $f && ffmpeg -v error -y -f concat -safe 0 -i out/$f.txt -i out/$f.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $D/$2.mp4 && ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration,size -of compact $D/$2.mp4
