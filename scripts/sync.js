const fs = require('fs');
const GooglePhotosAlbum = require('google-photos-album-image-url-fetch');

async function main() {
  const albumUrl = process.env.ALBUM_URL;
  if (!albumUrl) {
    throw new Error(
      'Missing ALBUM_URL. Add it under Settings > Secrets and variables > Actions > Variables.'
    );
  }

  console.log('Fetching photos from Google Photos album...');
  const items = await GooglePhotosAlbum.fetchImageUrls(albumUrl);

  if (!items || items.length === 0) {
    throw new Error('No photos found. Check that your album link is public and has photos.');
  }

  // Strip any default size suffix so the frontend can request thumbnails & full-res cleanly
  const photos = items
    .map((item) => ({
      id: item.uid,
      url: item.url.split('=')[0],
      width: item.width,
      height: item.height,
      date: item.imageUpdateDate || item.albumAddDate,
    }))
    .sort((a, b) => b.date - a.date); // Newest shots first

  fs.writeFileSync('photos.json', JSON.stringify(photos, null, 2) + '\n');
  console.log(`Saved ${photos.length} photos to photos.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
