import { parse } from 'exifr';

export interface EXIFData {
  capturedAt?: Date;
}

export async function parseEXIF(file: File): Promise<EXIFData> {
  try {
    const exif = await parse(file, {
      ifd0: true,
      exif: true,
      gps: true,
      mergeOutput: false,
    });

    const result: EXIFData = {};

    // Extract capture date
    if (exif?.DateTimeOriginal) {
      result.capturedAt = exif.DateTimeOriginal;
    } else if (exif?.DateTime) {
      result.capturedAt = exif.DateTime;
    } else if (exif?.CreateDate) {
      result.capturedAt = exif.CreateDate;
    }

    return result;
  } catch (error) {
    console.warn('Failed to parse EXIF data:', error);
    return {};
  }
}
