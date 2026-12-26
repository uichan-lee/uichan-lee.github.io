#!/usr/bin/env bash
set -euo pipefail

# Optimize Google Flow / Imagen visual assets into web-ready formats under public/assets/.
# Usage:
#   ./scripts/optimize-media.sh hero <input-video.mp4>
#   ./scripts/optimize-media.sh cover <input-image.png|jpg|webp> [output-basename]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSETS_DIR="${ROOT_DIR}/public/assets"

usage() {
  cat <<'EOF'
Usage:
  ./scripts/optimize-media.sh hero <input-video.mp4|.mov>
  ./scripts/optimize-media.sh cover <input-image.png|.jpg|.webp> [output-name-without-ext]

Examples:
  ./scripts/optimize-media.sh hero ~/Downloads/flow-hero.mp4
  ./scripts/optimize-media.sh cover ~/Downloads/flow-cover.png cover-calibrating-regime-signals
EOF
  exit 1
}

[[ $# -lt 2 ]] && usage

MODE="$1"
INPUT="$2"

if [[ ! -f "${INPUT}" ]]; then
  echo "Error: input file not found: ${INPUT}" >&2
  exit 1
fi

command -v cwebp >/dev/null 2>&1 || { echo "Error: cwebp is required." >&2; exit 1; }

resolve_ffmpeg() {
  if [[ -n "${FFMPEG_BIN:-}" && -x "${FFMPEG_BIN}" ]]; then
    echo "${FFMPEG_BIN}"
    return
  fi
  if command -v ffmpeg >/dev/null 2>&1 && ffmpeg -version >/dev/null 2>&1; then
    command -v ffmpeg
    return
  fi
  if command -v uv >/dev/null 2>&1; then
    uv run --with imageio-ffmpeg python3 -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
    return
  fi
  echo "Error: working ffmpeg (or uv + imageio-ffmpeg) is required." >&2
  exit 1
}

mkdir -p "${ASSETS_DIR}"

if [[ "${MODE}" == "hero" ]]; then
  FFMPEG="$(resolve_ffmpeg)"
  WEBM_OUT="${ASSETS_DIR}/hero-ambient.webm"
  MP4_OUT="${ASSETS_DIR}/hero-ambient.mp4"
  POSTER_TMP="$(mktemp /tmp/hero-poster-XXXXXX.png)"
  POSTER_OUT="${ASSETS_DIR}/hero-ambient-poster.webp"

  # Center-crop any aspect ratio (e.g. 16:9 from Google Flow) cleanly to 5:3 (960x576),
  # trim to at most 4 seconds, and build a seamless forward+reverse (boomerang) loop
  # so <video loop> transitions with zero visual seam.
  VF_BASE="trim=duration=4,setpts=PTS-STARTPTS,scale=960:576:force_original_aspect_ratio=increase,crop=960:576,fps=24"
  FILTER_COMPLEX="[0:v]${VF_BASE},split[fwd][rev_in];[rev_in]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[rev];[fwd][rev]concat=n=2:v=1:a=0[v]"

  echo "[1/3] Encoding seamless VP9 WebM -> ${WEBM_OUT}"
  "${FFMPEG}" -y -i "${INPUT}" \
    -an -filter_complex "${FILTER_COMPLEX}" -map "[v]" \
    -c:v libvpx-vp9 -b:v 0 -crf 36 -deadline good -cpu-used 2 -row-mt 1 \
    "${WEBM_OUT}" -loglevel error

  echo "[2/3] Encoding seamless H.264 MP4 -> ${MP4_OUT}"
  "${FFMPEG}" -y -i "${INPUT}" \
    -an -filter_complex "${FILTER_COMPLEX}" -map "[v]" \
    -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart \
    "${MP4_OUT}" -loglevel error

  echo "[3/3] Extracting WebP poster -> ${POSTER_OUT}"
  "${FFMPEG}" -y -i "${INPUT}" -vf "scale=960:576:force_original_aspect_ratio=increase,crop=960:576" -frames:v 1 "${POSTER_TMP}" -loglevel error
  cwebp -q 82 -m 6 -quiet "${POSTER_TMP}" -o "${POSTER_OUT}"
  rm -f "${POSTER_TMP}"

  echo "Done! Hero assets:"
  ls -lh "${WEBM_OUT}" "${MP4_OUT}" "${POSTER_OUT}"

elif [[ "${MODE}" == "cover" ]]; then
  BASENAME="${3:-cover-calibrating-regime-signals}"
  TMP_PNG="$(mktemp /tmp/cover-XXXXXX.png)"
  WEBP_OUT="${ASSETS_DIR}/${BASENAME}.webp"

  echo "[1/2] Scaling/cropping cover to 1600x900 (16:9)..."
  if command -v magick >/dev/null 2>&1; then
    magick "${INPUT}" -resize 1600x900^ -gravity center -extent 1600x900 -strip "${TMP_PNG}"
  else
    FFMPEG="$(resolve_ffmpeg)"
    "${FFMPEG}" -y -i "${INPUT}" \
      -vf "scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900" \
      -frames:v 1 "${TMP_PNG}" -loglevel error
  fi

  echo "[2/2] Compressing WebP -> ${WEBP_OUT}"
  cwebp -q 78 -m 6 -quiet "${TMP_PNG}" -o "${WEBP_OUT}"
  rm -f "${TMP_PNG}"

  echo "Done! Cover asset:"
  ls -lh "${WEBP_OUT}"

else
  echo "Error: unknown mode '${MODE}'. Expected 'hero' or 'cover'." >&2
  usage
fi
