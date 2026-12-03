const queries = ["Toyota RAV4", "Mercedes-Benz GLE 450", "Lamborghini Huracan"];
for (const q of queries) {
  const url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=30"
    + "&gsrsearch=" + encodeURIComponent(q + " filetype:bitmap")
    + "&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400";
  const res = await fetch(url, { headers: { "User-Agent": "MDCarsDemo/1.0 (demo build)" } });
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  const good = pages.map(p => p.imageinfo?.[0]).filter(i => i && i.mime === "image/jpeg" && i.width >= 1600 && i.width > i.height);
  console.log(`\n${q}: ${pages.length} results, ${good.length} usable`);
  for (const i of good.slice(0, 4)) {
    console.log(`  ${i.width}x${i.height}  ${i.extmetadata?.LicenseShortName?.value || "?"}  ${i.thumburl}`);
  }
}
