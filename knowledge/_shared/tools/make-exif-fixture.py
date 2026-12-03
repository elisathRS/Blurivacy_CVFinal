"""Writes knowledge/_shared/fixtures/exif-rotated.jpg: stored 64x32 (left half red, right half blue),
EXIF Orientation=6 (display rotated 90 deg clockwise -> 32x64, red on top), plus Make/Model and a GPS position,
so examples can prove orientation handling and metadata stripping. Run: python3 make-exif-fixture.py"""
from pathlib import Path
from PIL import Image
out = Path(__file__).resolve().parents[1] / 'fixtures' / 'exif-rotated.jpg'
img = Image.new('RGB', (64, 32), (220, 0, 0))
img.paste((0, 0, 220), (32, 0, 64, 32))
exif = Image.Exif()
exif[0x0112] = 6                      # Orientation: rotate 90 CW
exif[0x010F] = 'ExampleCam'           # Make
exif[0x0110] = 'Model X'              # Model
gps = {1: 'N', 2: (48.0, 51.0, 24.0), 3: 'E', 4: (2.0, 21.0, 3.0)}   # GPSLatitudeRef, GPSLatitude, ...
exif[0x8825] = gps
img.save(out, 'JPEG', quality=95, exif=exif.tobytes())
print('wrote', out, out.stat().st_size, 'bytes')
