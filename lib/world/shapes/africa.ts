/** Shape scripts (components/scene/shapeKit.ts) for the places of Africa. */
export const AFRICA_SHAPES: Record<string, string> = {
  pyramid: `ground sand
    K 0.4 0 -1 7.2 7.8 #c9a468 seg=4 py=45 surf=block; P 0.4 6.2 -1 2.12 1.62 2.12 #ddc391 surf=plaster; N 0.4 1.1 3.25 0.5 0.7 ashlar sq=1
    K -4.6 0 2 2.6 2.9 #c9a468 seg=4 py=45 surf=block; K 5 0 2.6 1.8 1.9 #c9a468 seg=4 py=45 surf=block
    L 5 0.62 0 0.1 B -2.8 0 4.6 0.45 0.35 0.4 sandstone; B 2.2 0 4.7 1 0.3 0.6 sandstone ry=20
    camel 1.2 0 5.4 1; T -5.8 4 0.55 palm; T -6.4 2.6 0.7 palm; T 6.4 0.4 0.7 palm; T 5.8 -4 0.8 palm`,
  baobab: `ground earth
    baobab -4.2 0 0.6 7.6; baobab -2.4 0 -3 8.6; baobab 2.7 0 -2.8 8.2; baobab 4.4 0 0.8 7.4; baobab -5.4 0 -4 6.4; baobab 5.4 0 -4.4 6.6
    B 0 0 0 2.6 0.06 12 #b5683c surf=rock; X L 7 0 0 1.5 tuft -1.9 0 -4.4 0.52 #a89a50
    B 0.2 0.35 2.6 1 0.25 1.8 wood; C -0.35 0.4 2.1 0.4 0.4 0.08 wood rz=90; C 0.8 0.4 2.1 0.4 0.4 0.08 wood rz=90; s 0.2 0.75 2.6 0.5 #b99f5a surf=leaf sz=1.4`,
  sphinx: `ground sand
    sphinx 0 0 0 1 sandstone
    X B -3.6 0 1 0.9 1.2 8 sandstone; B 0 0 -4.6 8 1.4 0.9 sandstone; K -4 0 -5.4 2.4 2.8 #c9a468 seg=4 py=45 surf=block; K 4.6 0 -5.2 2 2.2 #c9a468 seg=4 py=45 surf=block
    X L 3 0 0 1.5 B -5 0 2 0.7 0.35 0.6 sandstone; T -5.8 4 0.65 palm; T 5.8 4 0.65 palm; T 6.4 -1 0.7 palm`,
  abusimbel: `ground sand
    M 0 0 -3.4 7 8.2 #bd8a55 surf=rock flat=0.6 rough=0.5 seed=5 sz=0.7 sharp=0.6; P 0 0 -0.6 10.6 7.2 4 #c99a62 surf=block t=0.86; B 0 7 -0.7 9.6 0.5 3.6 #c99a62 surf=block cor=0.12; L 17 0.54 0 0 s -4.32 7.8 1 0.2 #c99a62 surf=stone sy=1.4
    pharaoh -3.7 0.5 1.4 5.4 #cf9f66; pharaoh -1.65 0.5 1.4 5.4 #cf9f66; pharaoh 1.65 0.5 1.4 5.4 #cf9f66; pharaoh 3.7 0.5 1.4 5.4 #cf9f66
    B 0 0 1.6 10.2 0.5 3 #c99a62 surf=block; N 0 0.5 1.55 0.9 2.4 #cf9f66 sq=1; N 0 3.6 1.42 0.8 1.4 #cf9f66 sq=1 in=#9c6d3f; E 0 3.7 1.55 1.2 #cf9f66; L 4 0 0.13 -0.25 B 0 0 3.9 1.4 0.14 0.3 sandstone
    X E -3.7 0.5 2.5 1.2 #cf9f66; X E -1.65 0.5 2.5 1.2 #cf9f66; X s -4.8 0.2 4 0.35 redrock sy=0.6`,
  kilimanjaro: `ground none
    M 0 0 -2.6 6.2 9.6 #6d6358 surf=rock snow=0.38 foot=#7d8a45 rough=0.35 seed=6 sharp=1.1 crop=0.8; C 0 0 0.6 6.5 6.6 0.05 #b39c52 surf=leaf
    elephant -1.6 0 4.4 1; elephant 0.7 0 4.9 0.6; giraffe 3.4 0 3.9 1
    X L 5 0.7 0 0.1 tuft -5 0 4.2 0.52 #a89a50; T -4.8 3 0.7 acacia; T 5.4 2.6 0.75 acacia; T 1.8 3.4 0.45 acacia`,
  tablemountain: `ground none
    M 0 0 -1.6 6.8 6.4 #857a6d surf=rock foot=jungle flat=1 rough=0.5 seed=8 sz=0.6; M -5 0 -0.4 2.2 5 #857a6d surf=rock foot=jungle rough=0.6 seed=12 sharp=0.8; M 5.2 0 -0.6 2.1 5.4 #857a6d surf=rock foot=jungle rough=0.6 seed=15 sharp=0.6; M 0 0 0 6.6 1.8 rock foot=jungle rough=0.5 seed=18
    L 9 1.1 0 0 s -4.4 6.35 -0.9 0.62 snow sy=0.35 sx=1.6; J -2.4 1.4 2.6 0.4 6.4 0.4 0.3 0.03 black; B -0.9 3.6 1.45 0.6 0.4 0.4 #c5402b surf=metal
    L 6 1.6 0 0 B -4.4 0.3 3.6 1 0.75 0.8 white; L 6 1.6 0 0 G -4.4 1.05 3.6 1.1 0.5 1 redtile; L 6 1.6 0 0 W -4.4 0.4 4.02 0.9 0.5 2 1 cream; L 5 1.6 0 0 B -3.6 0.1 4.5 0.9 0.8 0.7 ochre; L 5 1.6 0 0 P -3.6 0.9 4.5 1 0.4 0.8 redtile
    B 0 0 5.6 10 0.06 1.3 water; T -5.8 3 0.45 pine; T 5.6 3 0.45 pine; T 0.2 3 0.4 broad`,
  victoriafalls: `ground none
    B 0 0 -3.6 12.6 6 3.6 basalt; B 0 5.95 -3.7 11.6 0.14 3.5 #4f8a84 surf=water; M -5.4 0 0.8 2 5.4 basalt foot=jungle flat=1 rough=0.8 seed=5; M 5.4 0 0.8 2 5.4 basalt foot=jungle flat=1 rough=0.8 seed=9
    B -3.9 0 -1.7 2.6 6.1 0.2 falls; B -0.9 0 -1.7 2.9 6.1 0.2 falls; B 1.9 0 -1.7 2.1 6.1 0.2 falls; B 4.2 0 -1.7 1.6 6.1 0.2 falls; L 5 2.6 0 0 s -5.3 6 -1.9 0.4 jungle
    C 0 0 1 6.4 6.5 0.1 #4f8a84 surf=water seg=40; L 13 0.8 0 0 s -4.8 0.25 -1.1 0.6 snow sy=0.65; L 9 0.9 0 0 s -3.6 0.2 -0.4 0.45 snow sy=0.6
    U 0 0 3.6 8.4 2.6 0.5 steel deck=3; B 0 3 3.6 10.4 0.16 0.8 steel; B 0 3.4 3.98 10.4 0.05 0.04 steel; L 12 0.9 0 0 C -4.95 3.1 3.98 0.02 0.02 0.35 steel
    T -5.6 -3 0.8 palm; T 5.6 -3 0.8 acacia; T -5.8 3.4 0.6 broad; T 5.8 3.4 0.6 palm`,
  djenne: `ground earth
    P 0 0 0 11.6 1 8 mud t=0.95; P 0 1 -0.4 10 3.6 5.6 mud t=0.96; L 15 0.68 0 0 K -4.76 4.5 2.2 0.2 0.7 mud seg=8; X L 7 0 0 -0.8 K -4.8 4.5 1.6 0.2 0.7 mud seg=8
    P 0 1 2.4 1.9 7 1.6 mud t=0.6; X P -3 1 2.4 1.7 6 1.5 mud t=0.6; X K -3 6.9 2.4 0.4 1.1 mud seg=8; K 0 7.9 2.4 0.45 1.3 mud seg=8; X s -3 8.05 2.4 0.13 white; s 0 9.3 2.4 0.15 white
    L 10 1.02 0 0 P -4.6 1 2.35 0.36 4.3 0.5 mud t=0.6; X P -4.8 1 2.2 0.8 5 0.9 mud t=0.55
    L 4 0 1 0 L 3 0.45 0 0 I -0.45 3.2 2.9 -0.45 3.2 3.5 0.05 darkwood; X L 3 0 1 0 L 3 0.4 0 0 I -3.4 3 2.9 -3.4 3 3.45 0.05 darkwood; L 3 0 1.05 0 L 6 1.7 0 0 I -4.25 2 2.5 -4.25 2 3 0.05 darkwood
    N -1.5 1 2.42 0.7 1.6 mud; N 1.5 1 2.42 0.7 1.6 mud; L 5 0 0.2 -0.25 B 0 0 5.1 3 0.2 0.3 mud; T -5.8 4 0.7 palm; T 6 3.6 0.65 acacia`,
  hassan2: `ground none
    B 0 0 -0.4 12 0.6 9 marble cor=0.1; B 0 0 4.8 12.4 0.08 2.6 water
    B 0.8 0.6 -0.6 8.8 4 5 #e2d3b4 surf=block cor=0.14; W 0.8 1 1.92 8.2 3 8 1 marble arch=1 tall=0.85 pane=#3f7a68; W 5.22 1 -0.6 4.6 3 4 1 marble arch=1 ry=90 tall=0.85 pane=#3f7a68; B 0.8 4.6 -0.6 7 0.7 3.6 #e2d3b4 surf=block cor=0.08; P 0.8 5.3 -0.6 7.6 1.4 4.2 greentile r=4.6; L 15 0.6 0 0 P -3.4 4.7 1.8 0.3 0.35 0.2 marble t=0.4
    B -4 0.6 -1.4 2.4 12.6 2.4 #e2d3b4 surf=block cor=0.1; Q -4 1.4 -1.4 1.7 3 2.4 1 1 1 marble arch=1 tall=0.9 fill=0.7 pane=#3f7a68; Q -4 5 -1.4 1.9 6 2.4 3 3 3 #3f7a68 arch=1 tall=0.8 pane=#8fb0a0; B -4 11.6 -1.4 2.55 1.3 2.55 #3f7a68 surf=block; B -4 13.2 -1.4 2.6 0.2 2.6 marble; R 14 1.25 P -4 13.4 -1.4 0.3 0.4 0.2 marble t=0.4
    B -4 13.3 -1.4 1.1 2 1.1 #e2d3b4 surf=block cor=0.06; Q -4 13.5 -1.4 0.9 1.5 1.1 1 1 1 #3f7a68 arch=1; P -4 15.3 -1.4 1.2 0.8 1.2 greentile; C -4 16 -1.4 0.03 0.05 1.8 gold; s -4 16.4 -1.4 0.24 gold; s -4 17 -1.4 0.17 gold; s -4 17.4 -1.4 0.12 gold
    A 0.8 0.6 2.6 5.6 2.6 0.35 marble n=5 o=0.8 oh=2; T 5.6 3 0.5 palm; T -5.6 2.4 0.5 palm`,
  lalibela: `ground none
    pit 0 0 0 6.6 3.6 3.2 #b0623f; B 0 0 0 7.2 0.1 7.2 #9c5636 surf=rock
    B 0 0 0 1.9 6 5.2 #b56a46 surf=block cor=0.12; B 0 0 0 5.2 6 1.9 #b56a46 surf=block cor=0.12; B 0 0 0 2.7 0.5 6 #a55d3b surf=block; B 0 0 0 6 0.5 2.7 #a55d3b surf=block
    B 0 6 0 1.2 0.08 4.4 #9c5636 surf=stone; B 0 6 0 4.4 0.08 1.2 #9c5636 surf=stone; B 0 6.05 0 0.7 0.1 3.4 #c98663 surf=stone; B 0 6.05 0 3.4 0.1 0.7 #c98663 surf=stone; B 0 6.1 0 0.35 0.12 2.4 #9c5636 surf=stone; B 0 6.1 0 2.4 0.12 0.35 #9c5636 surf=stone
    N 0 0.5 2.62 0.8 1.7 #c98663 sq=1; W 0 3.4 2.62 1.6 1.2 2 1 #c98663 point=1; W 0 3.4 0.97 4.8 1.2 4 1 #c98663 point=1; W 2.62 3.4 0 1.6 1.2 2 1 #c98663 point=1 ry=90; W -2.62 3.4 0 1.6 1.2 2 1 #c98663 point=1 ry=-90; X N -2 0.5 0.97 0.6 1.3 #c98663 sq=1
    E 1.6 0.1 4.4 1 white; E 0.8 0.1 4.9 0.95 white; T -6.4 -3 0.6 acacia; T 6.4 -3 0.6 acacia`,
  chefchaouen: `ground none
    M 0 0 -3.6 6.8 5.4 #8f866f surf=rock foot=jungle rough=0.6 seed=5; C 0 0 0.6 6 6.2 0.12 #7fa9cc surf=stone
    B -3.6 0 0.2 2.8 3.2 2.8 #6f9fcf surf=plaster cor=0.05; B -3.6 3.2 0.2 2.4 1.3 2.4 #a9c8e4 surf=plaster cor=0.05; B 3.6 0 0.2 2.8 3.4 2.8 #5b8fc6 surf=plaster cor=0.05; B 3.4 3.4 0 2.2 1.4 2.2 #8fb8dd surf=plaster cor=0.05; B 0 0 -2.6 3.8 4.4 2.4 #8fb8dd surf=plaster cor=0.05; B 0.4 4.4 -2.6 2.4 1.5 2 #6f9fcf surf=plaster cor=0.05
    B -2.9 0 -2.6 2 2.6 2.2 #5b8fc6 surf=plaster cor=0.05; B 2.9 0 -2.6 2 2.9 2.2 #a9c8e4 surf=plaster cor=0.05; P 0.4 5.9 -2.6 2.6 0.7 2.2 redtile; P 3.4 4.8 0 2.5 0.7 2.5 redtile
    L 9 0 0.2 -0.35 B 0 0.1 3.6 2 0.2 0.4 #9dc0e2 surf=plaster; A 0 1.6 0.6 2.4 2.4 0.4 #6f9fcf surf=plaster o=1.3 oh=1.9
    N -3.6 0.1 1.62 0.7 1.5 #dfeaf4 in=#2f5f9e; N 3.6 0.1 1.62 0.7 1.5 #dfeaf4 in=#2f5f9e; W -3.6 1.9 1.62 2.4 1 3 1 #dfeaf4 arch=1 pane=#2f5f9e; W 3.6 2 1.62 2.4 1 3 1 #dfeaf4 arch=1 pane=#2f5f9e; W -3.6 3.4 1.42 2 0.9 2 1 #dfeaf4 arch=1 pane=#2f5f9e; W 3.4 3.6 1.12 2 0.9 2 1 #dfeaf4 arch=1 pane=#2f5f9e; W 0 3 -1.38 3 1.1 4 1 #dfeaf4 arch=1 pane=#2f5f9e
    X L 5 0 0.18 -0.34 C -1.2 0.1 3.7 0.16 0.12 0.24 redtile surf=stone; X L 5 0 0.18 -0.34 s -1.2 0.45 3.7 0.2 jungle; X L 3 0.5 0 0 C -4.4 0.1 2.4 0.17 0.12 0.26 #c9743f surf=stone; X L 3 0.5 0 0 s -4.4 0.48 2.4 0.2 #c9708a
    E -2.2 0.1 3.4 0.9 cream; T 5.6 3 0.5 broad; T -5.8 3 0.5 broad`,
  karnak: `ground sand
    X P -3.6 0 -2.6 4.4 7 2.4 sandstone t=0.86; X B -3.6 7 -2.6 4 0.45 2.2 sandstone cor=0.12; A 0 0 -2.6 2.8 5 2 sandstone o=1.7 oh=4.2 sq=1; B 0 5 -2.6 3 0.4 2.3 sandstone cor=0.1
    X L 2 1.6 0 0 B -4.4 0.4 -1.32 0.3 5.4 0.14 ashlar rx=-4; X E -2 0 -0.9 2.6 #cf9f66; X E -3.6 0.8 -1.2 2.2 #cf9f66
    X L 4 0 0 1.5 O -1.9 0 0.2 sandstone 0.55:0 0.5:0.3 0.42:0.5 0.4:3.2 0.62:4 0.66:4.2 0.4:4.3 seg=14; X L 3 0 0 1.5 O -3.7 0 0.2 sandstone 0.5:0 0.45:0.3 0.38:0.5 0.36:2.8 0.55:3.4 0.35:3.5 seg=14; X B -1.9 4.3 2.4 0.7 0.5 5.4 sandstone; X B -3.7 3.5 1.7 0.6 0.45 3.8 sandstone; X L 4 0 0 1.5 t -1.9 3.1 0.2 0.44 0.05 #b5734a
    P 5.3 0 1.8 0.8 7.4 0.8 #c98a68 surf=stone t=0.6; P 5.3 7.4 1.8 0.48 0.5 0.48 gold; ram -4.9 0 4.2 0.8; ram -4.9 0 2.6 0.8; T 6.2 -4 0.8 palm; T -6.4 -4 0.8 palm; T 3.6 5.2 0.55 palm`,
  sahara: `ground none
    C 0 0 0 6.6 6.8 0.06 sand; dune -2.6 0 -2.2 4.8 3.8 sand; dune 2.8 0 -3 4.6 4.6 sand seed=2; dune 1.2 0 0.4 4 1.9 sand seed=3; dune -4 0 1.4 3 1.4 sand seed=4
    C -1.8 0.02 3.8 1.5 1.6 0.08 #4a9aa2 surf=water sz=0.6; L 7 0.4 0 0.05 tuft -3.2 0 3 0.6 jungle
    camel 1 0 4.2 1; camel 2.7 0 3.9 1; camel 4.3 0 3.4 0.95; K 4.4 0 0.9 1.3 1.6 cream seg=6; N 4.4 0 2 0.6 1 cream point=1; B 3.2 0 1.8 0.9 0.04 0.7 #a8452f surf=plaster
    T -3.6 3.6 0.6 palm; T -2.8 4.6 0.55 palm; T -0.4 4.6 0.5 palm; T -4.4 4.4 0.5 palm`,
  greatzimbabwe: `ground earth
    C 0 0 -0.4 5.4 5.7 3.4 granite open seg=48 surf=block; C 0 0 -0.4 4.7 4.7 3.4 granite open seg=48 surf=block; t 0 3.4 -0.4 5.05 0.35 granite seg=48 sy=0.35 surf=block; t 0 2.9 -0.4 5.48 0.09 darkstone seg=48; t 0 2.6 -0.4 5.5 0.09 darkstone seg=48
    B 0 0 4.95 2 3.8 1.5 #a08c62 surf=dark; N 0 0 5.72 1.4 2.8 granite sq=1; X C -1.25 0 5 0.75 0.85 3.8 granite surf=block
    O -1.8 0 -1.6 granite 1.4:0 1.25:2.4 1.05:4.8 0.8:6.4 0.7:6.6 seg=24 surf=block; C 1.8 0 -0.6 1.6 1.65 2 granite open surf=block; O 2 0 -2.8 mud 1:0 0.95:1.6 seg=16; K 2 1.5 -2.8 1.5 1.5 thatch seg=14
    X s -5.6 0.4 3 0.8 granite surf=rock sy=0.8; s 4.6 0.3 4.4 0.5 granite surf=rock; T -6 -4 0.8 acacia; T 6 -3.6 0.8 broad; T 0.6 -1.8 0.9 broad; T 5.8 0.8 0.6 acacia`,
  serengeti: `ground none
    C 0 0 0 6.6 6.7 0.05 #b39c52 surf=leaf; s -3.4 0.6 -3 1.5 rock sy=0.8; s -4.6 0.4 -2.2 1 rock sy=0.7; s -2.4 0.4 -2.4 0.9 rock sy=0.7; s -3.3 1.7 -3.1 0.8 rock sy=0.7
    elephant 1.2 0 0.4 1.25; elephant 3.2 0 -0.6 0.8; giraffe -1.6 0 -0.6 1.25; giraffe -3.6 0 0.8 1.05; zebra 0.4 0 3.6 1; zebra 2.2 0 3 1; zebra 3.4 0 4 0.9; wildebeest -2.2 0 3.4 1; wildebeest -3.8 0 3 1; wildebeest -3 0 4.6 0.9
    C 4.2 0.02 2 1.5 1.6 0.06 #6d8f8a surf=water sz=0.6; X L 6 0.8 0 0.1 tuft -5.4 0 4.6 0.68 #a89a50; L 8 0.9 0 0 tuft -3 0 1.6 0.6 #a89a50
    T -5.6 -0.6 1.1 acacia; T 5 -3 1.4 acacia; T 0.6 -4.4 1.6 acacia; T 5.8 0.8 0.8 acacia`,
};
