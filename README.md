# 四弦小岛 · ukulele-study

下载整个仓库并解压，双击 `index.html` 即可离线练习。无需安装依赖或启动服务器。请保留目录结构。

## 添加练习或歌曲

1. 在 `exercises/` 或 `songs/` 复制一份同类文件，换一个文件名。
2. 修改新文件的标题、难度（1 入门、2 初级、3 进阶）、速度（35–130 BPM）和练习内容。
3. 在 `index.html` 对应分组增加一行 `<script src="songs/my-song.js"></script>`，放在应用脚本之前。菜单按加载顺序排列。

| 示例 | 数据含义 |
| --- | --- |
| [单弦爬格子](exercises/single-string.js) | picking 列出弦号和品位，0 品为空弦 |
| [分解和弦](exercises/c-arpeggio.js) | holdChord 指定左手保持的和弦 |
| [换和弦](exercises/c-am.js) | chords 决定顺序，beats 是每步拍数 |
| [弹唱](songs/passing-wind.js) | lines 每段一个和弦，四字四拍，notes 为可选简谱，firstBeatOnly 表示只在第一拍扫弦 |

## 通用代码

- `js/catalog.js` 初始化两个练习列表。
- `js/fretboard.js` 定义和弦与指法，按 4 到 1 弦排列，并绘制指板。
- `js/player.js` 控制节拍声、计时和循环。
- `js/app.js` 连接菜单、练习步骤和指法提示。
- `styles/main.css` 管理页面和移动端布局。
