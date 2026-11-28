#!/bin/bash
# compose.sh <a|b|c> <desktop|phone> : version 3 on the left, the version 4 direction on the right, with a label above each.
set -e
D=$1; K=$2; R=/home/claude/mm/rec/$D-$K; OUT=/home/claude/mm/out; mkdir -p $OUT
F=/home/claude/mm/tk/InterDisplay-Regular.ttf
case $D in a) N="A. The slider";; b) N="B. The crane";; c) N="C. The edit";; esac
if [ $K = desktop ]; then S=1200x750; FS=22; else S=586x1266; FS=20; fi
LBL="color=c=0x0B0B0C:s=${S%x*}x52"
ffmpeg -v error -y -framerate 24 -i $R/v3/%05d.jpg -framerate 24 -i $R/v4/%05d.jpg -filter_complex "
[0]scale=$S:flags=lanczos,setsar=1,pad=iw:ih+52:0:52:0x0B0B0C,drawtext=fontfile=$F:text='Version 3':x=24:y=16:fontsize=$FS:fontcolor=0xFFFFFF@0.72[l];
[1]scale=$S:flags=lanczos,setsar=1,pad=iw:ih+52:0:52:0x0B0B0C,drawtext=fontfile=$F:text='Version 4, direction $N':x=24:y=16:fontsize=$FS:fontcolor=0xFFFFFF[r];
[l]pad=iw+8:ih:0:0:0x0B0B0C[l2];[l2][r]hstack=inputs=2,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -crf 24 -movflags +faststart $OUT/v4-concept-$D-$K.mp4
# the version 4 recording on its own, full size
ffmpeg -v error -y -framerate 24 -i $R/v4/%05d.jpg -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" -c:v libx264 -preset slow -crf 26 -movflags +faststart $OUT/v4-concept-$D-$K-alone.mp4
ls -la $OUT/v4-concept-$D-$K*.mp4
