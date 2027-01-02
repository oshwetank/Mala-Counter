# sh build.sh W H name : draws every picture, then joins them with mix.wav (made first: tl.py, mix.py, subs.py)
cd /home/user/film
for k in 0 1 2; do node shoot.mjs $1 $2 range f$3 30 $k 3 & done; wait
ffmpeg -v error -y -framerate 30 -i f$3/%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart out/mala-counter-film-$3.mp4
