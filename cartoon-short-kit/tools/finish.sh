#!/usr/bin/env bash
# Encode frames + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
#   GRADE=warm bash finish.sh "Title"   = one global grade (contrast up, saturation x1.3, warm, shadows without blue; from the Ricks-style numbers in docs/STYLE_NUMBERS.md).
#   Judge a graded still against the ungraded one first: ffmpeg -i frames/f0300.jpg -vf "$GRADE_VF" /tmp/g.jpg
GRADE_VF="eq=contrast=1.08:saturation=1.3:gamma=0.97,colorbalance=rs=0.03:bs=-0.05:rm=0.03:bm=-0.04"
VF=(); [ "${GRADE:-}" = warm ] && VF=(-vf "$GRADE_VF")
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"
ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 2 mix.wav
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v:0 -map 1:a:0 "${VF[@]}" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F"); ffmpeg -v error -y -i "$F" -vf "fps=40/$D,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg   # 40 tiles spread over the WHOLE video
echo "$F"
