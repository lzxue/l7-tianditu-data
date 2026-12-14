# 天地图行政区划数据

数据来自天地图行政区域可视化服务，坐标参考系沿用原始导出的 CGCS2000（EPSG:4490）。几何、名称和 `properties.gb` 均保留原始值。文件路径和索引用六位行政区划码，例如原始 `gb` 为 `156330100` 的杭州市对应 `330100`。

| 获取范围 | 包内路径 |
| --- | --- |
| 全国所有省级、市级或县级要素 | `provinces.json`、`cities.json`、`counties.json` |
| 某个省、市或县的单个边界 | `provinces/330000.json`、`cities/330100.json`、`counties/330106.json` |
| 浙江省内的市级要素 | `provinces/330000/cities.json` |
| 浙江省内的县级要素 | `provinces/330000/counties.json` |
| 杭州市内的县级要素 | `cities/330100/counties.json` |
| 通过名称、编码或父级查找 | `index.json` |

除索引外，每个文件都是 GeoJSON `FeatureCollection`，单区划文件也使用相同结构。索引包含 `provinces`、`cities`、`counties` 三组，记录 `code`、`name` 和适用的 `provinceCode`、`cityCode`。

全国文件保留原始导出，包括无行政区划码的境界线。单区划文件和分组文件只包含带编码的面要素。县级要素全部归入所在省份；市级分组使用源数据编码匹配，直辖市及香港的下级要素归到同编码的市级条目，省直辖县级单位保留在省级分组。市县两级都有同一编码时，区划不会被列为自己的子级。没有下级要素的分组返回空集合。

运行 `npm run build` 生成索引和拆分文件。运行 `npm pack` 会自动生成这些文件并打入包中。

数据来源：[天地图行政区域可视化](https://cloudcenter.tianditu.gov.cn/administrativeDivision/)
