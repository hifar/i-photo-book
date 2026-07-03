import fs from "fs/promises";
import exifr from "exifr";
import type { MediaMetadata } from "@/types";

export async function extractImageMetadata(
  filePath: string
): Promise<Partial<MediaMetadata>> {
  try {
    const buffer = await fs.readFile(filePath);
    const exif = await exifr.parse(buffer, {
      tiff: true,
      exif: true,
      gps: true,
      iptc: true,
      icc: false,
      translateKeys: true,
      translateValues: true,
      reviveValues: true,
    });

    if (!exif) return {};

    const metadata: Partial<MediaMetadata> = {};

    if (exif.ImageWidth && exif.ImageHeight) {
      metadata.width = exif.ImageWidth;
      metadata.height = exif.ImageHeight;
    } else if (exif.ExifImageWidth && exif.ExifImageHeight) {
      metadata.width = exif.ExifImageWidth;
      metadata.height = exif.ExifImageHeight;
    }

    if (exif.DateTimeOriginal || exif.CreateDate || exif.ModifyDate) {
      const date = exif.DateTimeOriginal || exif.CreateDate || exif.ModifyDate;
      metadata.dateTaken = date instanceof Date ? date.toISOString() : String(date);
    }

    if (exif.Make) metadata.make = String(exif.Make).trim();
    if (exif.Model) metadata.model = String(exif.Model).trim();
    if (exif.LensModel || exif.Lens) {
      metadata.lens = String(exif.LensModel || exif.Lens).trim();
    }
    if (exif.FNumber) metadata.fNumber = `f/${exif.FNumber}`;
    if (exif.ExposureTime) {
      metadata.exposureTime =
        exif.ExposureTime < 1
          ? `1/${Math.round(1 / exif.ExposureTime)}s`
          : `${exif.ExposureTime}s`;
    }
    if (exif.ISO || exif.PhotographicSensitivity) {
      metadata.iso = exif.ISO || exif.PhotographicSensitivity;
    }
    if (exif.FocalLength) {
      metadata.focalLength = `${exif.FocalLength}mm`;
    }

    if (exif.latitude && exif.longitude) {
      metadata.gps = {
        latitude: exif.latitude,
        longitude: exif.longitude,
        altitude: exif.altitude,
      };
    }

    // IPTC location info
    const iptc = exif as Record<string, unknown>;
    if (
      iptc.CountryName ||
      iptc.City ||
      iptc.ProvinceState ||
      iptc.SubLocation
    ) {
      metadata.location = {
        country: iptc.CountryName ? String(iptc.CountryName) : undefined,
        city: iptc.City ? String(iptc.City) : undefined,
        state: iptc.ProvinceState ? String(iptc.ProvinceState) : undefined,
        sublocation: iptc.SubLocation ? String(iptc.SubLocation) : undefined,
      };
    }

    return metadata;
  } catch (error) {
    console.error("Failed to extract image metadata:", error);
    return {};
  }
}
