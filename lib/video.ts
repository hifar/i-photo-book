import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";
import type { MediaMetadata } from "@/types";

ffmpeg.setFfmpegPath(ffmpegInstaller.path);
ffmpeg.setFfprobePath(ffprobeInstaller.path);

export async function extractVideoMetadata(
  filePath: string
): Promise<Partial<MediaMetadata>> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, data) => {
      if (err) {
        reject(err);
        return;
      }

      const metadata: Partial<MediaMetadata> = {};
      const videoStream = data.streams.find((s) => s.codec_type === "video");

      if (videoStream) {
        metadata.width = videoStream.width;
        metadata.height = videoStream.height;
        metadata.codec = videoStream.codec_name;
        if (videoStream.r_frame_rate) {
          const [num, den] = videoStream.r_frame_rate.split("/").map(Number);
          metadata.frameRate = den ? num / den : num;
        }
      }

      if (data.format) {
        metadata.duration = data.format.duration;
        metadata.bitrate = data.format.bit_rate;
      }

      // Try to extract creation_time from format tags
      const tags = data.format?.tags || {};
      if (tags.creation_time) {
        metadata.dateTaken = new Date(tags.creation_time).toISOString();
      } else if (tags.date) {
        metadata.dateTaken = String(tags.date);
      }

      resolve(metadata);
    });
  });
}
