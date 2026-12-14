import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const levels = ['provinces', 'cities', 'counties'];
const exportsByLevel = {};
const areasByLevel = {};
for (const level of levels) {
  const source = JSON.parse(await readFile(new URL(`${level}.json`, root), 'utf8'));
  exportsByLevel[level] = source;
  areasByLevel[level] = new Map(source.features
    .filter((feature) => feature.properties.gb)
    .map((feature) => [feature.properties.gb.slice(3), feature]));
}

const { provinces, cities, counties } = areasByLevel;
const provinceCode = (code) => `${code.slice(0, 2)}0000`;
const provincialCities = new Set(['110000', '120000', '310000', '500000', '810000']);
const citiesByProvince = new Map([...provinces.keys()].map((code) => [code, []]));
const countiesByProvince = new Map([...provinces.keys()].map((code) => [code, []]));
const countiesByCity = new Map([...cities.keys()].map((code) => [code, []]));
const index = { provinces: [], cities: [], counties: [] };

for (const [code, feature] of provinces) {
  index.provinces.push({ code, name: feature.properties.name });
}
for (const [code, feature] of cities) {
  const province = provinceCode(code);
  citiesByProvince.get(province).push(feature);
  index.cities.push({ code, name: feature.properties.name, provinceCode: province });
}
for (const [code, feature] of counties) {
  const province = provinceCode(code);
  countiesByProvince.get(province).push(feature);

  const prefecture = `${code.slice(0, 4)}00`;
  let city = prefecture;
  if (!cities.has(prefecture) && provincialCities.has(province)) city = province;

  // Some source records appear at both levels and are not their own children.
  const entry = { code, name: feature.properties.name, provinceCode: province };
  if (city !== code && cities.has(city)) {
    countiesByCity.get(city).push(feature);
    entry.cityCode = city;
  }
  index.counties.push(entry);
}

const writeJson = (path, value) => writeFile(new URL(path, root), JSON.stringify(value));
const writeCollection = (path, level, features) => writeJson(path, {
  ...exportsByLevel[level],
  features,
});

for (const level of levels) {
  const directory = new URL(`${level}/`, root);
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory);
  for (const [code, feature] of areasByLevel[level]) {
    await writeCollection(`${level}/${code}.json`, level, [feature]);
  }
  index[level].sort((a, b) => a.code.localeCompare(b.code));
}

for (const code of provinces.keys()) {
  await mkdir(new URL(`provinces/${code}/`, root));
  await writeCollection(`provinces/${code}/cities.json`, 'cities', citiesByProvince.get(code));
  await writeCollection(`provinces/${code}/counties.json`, 'counties', countiesByProvince.get(code));
}
for (const [code, features] of countiesByCity) {
  await mkdir(new URL(`cities/${code}/`, root));
  await writeCollection(`cities/${code}/counties.json`, 'counties', features);
}
await writeJson('index.json', index);
