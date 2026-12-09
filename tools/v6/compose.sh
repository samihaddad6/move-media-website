#!/bin/bash
# compose.sh <a|b> <desktop|phone> : version 4 on the left, the version 6 concept on the right, scrolled at the same
# ordinary pace (0.75 screens a second); each side says when it reached the contact form. Frames from record.py.
set -e
D=$1; K=$2; R=/home/claude/rec; OUT=$R/out; mkdir -p $OUT
F=$R/font/InterDisplay-Regular.ttf; FB=$R/font/InterDisplay-Bold.ttf
case $D in a) N="concept A, One shot";; b) N="concept B, The window";; esac
FPS=$(python3 -c "import json;print(json.load(open('$R/$D-$K/plan.json'))['fps'])")
C4=$(python3 -c "import json;print(round(json.load(open('$R/v4-$K/plan.json'))['contact_at'],1))")
C6=$(python3 -c "import json;print(round(json.load(open('$R/$D-$K/plan.json'))['contact_at'],1))")
if [ $K = desktop ]; then S=960x600; FS=20; else S=390x844; FS=15; fi
ffmpeg -v error -y -framerate $FPS -i $R/v4-$K/%05d.jpg -framerate $FPS -i $R/$D-$K/%05d.jpg -filter_complex "
[0]scale=$S:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop=-1,pad=iw:ih+70:0:70:0x0B0B0C,drawtext=fontfile=$FB:text='Version 4':x=16:y=12:fontsize=$FS:fontcolor=0xFFFFFF@0.8,drawtext=fontfile=$F:text='Contact form reached after $C4 s':x=16:y=$((12+FS+10)):fontsize=$FS:fontcolor=0xFF5A1F:enable='gte(t,$C4)'[l];
[1]scale=$S:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop=-1,pad=iw:ih+70:0:70:0x0B0B0C,drawtext=fontfile=$FB:text='Version 6, $N':x=16:y=12:fontsize=$FS:fontcolor=0xFFFFFF,drawtext=fontfile=$F:text='Contact form reached after $C6 s':x=16:y=$((12+FS+10)):fontsize=$FS:fontcolor=0xFF5A1F:enable='gte(t,$C6)'[r];
[l]pad=iw+8:ih:0:0:0x0B0B0C[l2];[l2][r]hstack=inputs=2:shortest=0,format=yuv420p[v]" -map "[v]" -r $FPS -t $(python3 -c "import json;print(max(json.load(open('$R/v4-$K/plan.json'))['T'],json.load(open('$R/$D-$K/plan.json'))['T']))") -c:v libx264 -preset medium -crf 25 -movflags +faststart "$OUT/v6-concept-$D-$K-next-to-v4.mp4"
ls -la "$OUT/v6-concept-$D-$K-next-to-v4.mp4"
