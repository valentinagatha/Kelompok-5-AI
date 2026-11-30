const fs = require('fs');

const files = [
  'index.html',
  'app.html',
  'layanan.html',
  'pindah-data-android-ke-iphone.html',
  'pindah-data-iphone-ke-android.html',
  'pindah-data-tanpa-upload.html',
  'pindah-data-konter-hp.html',
  'pindah-kontak-vcf.html'
];

function visibleText(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/style="[^"]*"/g, '');
}

let failures = 0;
for (const file of files) {
  const current = fs.readFileSync(file, 'utf8');
  const dashes = visibleText(current).match(/[—–]|--/g) || [];
  const ldBlocks = current.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
  let jsonOk = true;
  for (const block of ldBlocks) {
    const body = block.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
    try { JSON.parse(body); } catch (error) { jsonOk = false; }
  }
  const ok = dashes.length === 0 && jsonOk;
  if (!ok) failures += 1;
  console.log((ok ? 'OK   ' : 'FAIL ') + file +
    ' dashes=' + dashes.length +
    ' jsonld=' + jsonOk);
}
console.log(failures ? 'FAILURES: ' + failures : 'ALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
