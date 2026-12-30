/** Shape scripts (components/scene/shapeKit.ts) for the places of North America. */
export const NAMERICA_SHAPES: Record<string, string> = {
  liberty: `ground slabs
    O 0 0 0 grey 6:0 5.9:1 4.6:1 4.5:1.2 seg=11 surf=block; B 0 1.2 0 4.6 0.6 4.6 pale cor=0.08; P 0 1.8 0 3.8 3.6 3.8 pale t=0.76; W 0 2.6 1.72 1.8 1.9 4 1 pale tall=0.9; B 0 5.4 0 3.3 0.35 3.3 pale cor=0.12
    E 0 5.7 0 8 copper; I 0.95 11.75 0 1.35 14.6 0.1 0.24 copper; I 1.35 14.6 0.1 1.4 15 0.1 0.3 copper; C 1.4 15 0.1 0.42 0.2 0.45 copper; t 1.4 15.45 0.1 0.44 0.05 copper; O 1.4 15.4 0.1 gold 0.24:0 0.34:0.3 0.2:0.7 0.02:1.1 seg=10
    B -1.15 10.3 0.65 0.75 1.25 0.16 copper rz=14 rx=-12; C 0 13.5 0.02 0.52 0.5 0.2 copper; R 7 0.3 o=0 I 0 13.6 0 0 13.6 0 0.05 copper
    I 0 13.6 0 0 14.7 -0.1 0.05 copper; X I 0.3 13.6 0 0.65 14.6 0 0.05 copper; X I 0.42 13.6 0 1.1 14.3 0 0.05 copper; X I 0.48 13.55 0 1.35 13.85 0 0.05 copper
    X I -0.35 11.9 0.45 -0.75 6.2 0.95 0.09 copper; I 0.2 11.9 0.5 0.15 6 1.05 0.09 copper; I -0.6 11.6 0.45 0.65 8.4 0.85 0.1 copper
    T -6 -3.6 0.8 broad; T 6 -3.6 0.8 broad; T -6.6 0.6 0.6 broad; T 6.6 0.6 0.6 broad`,
  chichen: `ground earth
    P 0 0 0 10.4 0.78 10.4 ashlar t=0.955; P 0 0.78 0 9.4 0.78 9.4 ashlar t=0.95; P 0 1.56 0 8.4 0.78 8.4 ashlar t=0.945; P 0 2.34 0 7.4 0.78 7.4 ashlar t=0.94; P 0 3.12 0 6.45 0.78 6.45 ashlar t=0.93; P 0 3.9 0 5.5 0.78 5.5 ashlar t=0.92; P 0 4.68 0 4.6 0.78 4.6 ashlar t=0.91; P 0 5.46 0 3.8 0.78 3.8 ashlar t=0.9; P 0 6.24 0 3.1 0.5 3.1 ashlar
    R 4 0 L 20 0 0.337 -0.195 B 0 0 5.6 1.9 0.337 0.4 pale
    R 4 0 X I -1.12 0.25 5.85 -1.12 6.9 1.95 0.19 pale seg=4; X s -1.12 0.35 6 0.32 pale sz=1.7
    B 0 6.7 0 2.4 1.8 2.4 ashlar cor=0.12; A 0 6.72 1.22 2.3 1.5 0.12 pale n=3 o=0.45 oh=1.15 sq=1; B 0 8.5 0 2.1 0.3 2.1 ashlar cor=0.06
    T -6.6 -3.6 0.9 broad; T 6.6 -3.6 0.9 broad`,
  goldengate: `ground none
    B 0 0 0 13 0.06 8 water; M -6 0 -2.6 2.4 2.6 redrock foot=lawn rough=0.7 seed=4; M 6 0 -2.6 2.4 2.2 redrock foot=lawn rough=0.7 seed=8
    X B -3.2 0 0 1.7 0.8 3.2 concrete; X B -3.2 0.8 0.9 0.72 8.2 0.5 orange; X B -3.2 0.8 -0.9 0.72 8.2 0.5 orange; X B -3.2 9 0.9 0.56 2.8 0.4 orange; X B -3.2 9 -0.9 0.56 2.8 0.4 orange
    X B -3.2 4.8 0 0.5 0.7 1.5 orange; X B -3.2 7.1 0 0.5 0.65 1.5 orange; X B -3.2 9.2 0 0.45 0.6 1.5 orange; X B -3.2 11.1 0 0.45 0.55 1.5 orange; X I -3.2 0.9 0.8 -3.2 2.9 -0.8 0.09 orange; X I -3.2 0.9 -0.8 -3.2 2.9 0.8 0.09 orange
    B 0 3 0 13 0.14 1.9 #4b4b4a surf=stone; B 0 2.65 0.9 13 0.42 0.1 orange; B 0 2.65 -0.9 13 0.42 0.1 orange; L 22 0.6 0 0 I -6.3 2.68 0.97 -6 3.05 0.97 0.03 orange; L 22 0.6 0 0 I -6 3.05 0.97 -5.7 2.68 0.97 0.03 orange
    J -3.2 11.8 0.9 3.2 11.8 0.9 7.4 0.09 orange hang=17 to=3.1; J -3.2 11.8 -0.9 3.2 11.8 -0.9 7.4 0.09 orange hang=17 to=3.1
    X J -3.2 11.8 0.9 -6.5 4 0.9 0.8 0.09 orange hang=8 to=3.1; X J -3.2 11.8 -0.9 -6.5 4 -0.9 0.8 0.09 orange hang=8 to=3.1
    s 0.8 0.2 2.8 0.32 white sx=3 sy=0.6; B 0.6 0.4 2.8 1.2 0.35 0.45 white; K -1.2 0.2 3 0.4 1.5 white seg=3; s -1.3 0.12 3 0.2 white sx=2.4 sy=0.6`,
  empirestate: `B 0 0 0 7 2 5 pale cor=0.12; Q 0 0.3 0 6.6 1.5 5 13 1 9 steel fill=0.6 tall=0.85; B 0 2 0 5.6 1.6 4.2 pale cor=0.08; Q 0 2.1 0 5.3 1.4 4.2 12 2 9 steel fill=0.5 tall=0.7
    B 0 3.6 0 4 9.4 3 pale cor=0.08; Q 0 3.7 0 3.8 9.2 3 9 16 7 steel fill=0.45 tall=0.62; B 0 3.6 0 2.6 10.6 3.3 pale cor=0.06; W 0 3.7 1.67 2.4 10.3 6 18 steel fill=0.45 tall=0.62; W 0 3.7 -1.67 2.4 10.3 6 18 steel fill=0.45 tall=0.62 ry=180
    B 0 14.2 0 2.2 0.7 2.4 pale cor=0.06; B 0 14.9 0 1.6 0.6 1.7 pale cor=0.05; C 0 15.5 0 0.55 0.62 2 steel; R 4 0.55 B 0 15.5 0 0.18 1.9 0.4 steel; R 8 0.6 W 0 15.6 0 0.25 1.6 1 4 steel; C 0 17.5 0 0.42 0.55 0.3 steel; D 0 17.8 0 0.42 steel; C 0 18.1 0 0.06 0.14 1.4 steel; C 0 19.5 0 0.025 0.05 1.2 steel
    N 0 0 2.52 1 1.6 steel sq=1
    B -4.6 0 -1.6 2 3.4 2.4 brick cor=0.08; Q -4.6 0.3 -1.6 1.8 2.8 2.4 4 5 5 pale; B 4.7 0 -1.4 2 4.4 2.6 ochre cor=0.08; Q 4.7 0.3 -1.4 1.8 3.8 2.6 4 6 5 pale`,
  hollywood: `ground none
    M 0 0 -1.4 7.2 5.2 #a08a5c surf=rock foot=#7d8048 rough=0.75 seed=12 sharp=0.8; M -4 0 -1.6 3.6 4 #a08a5c surf=rock foot=#7d8048 rough=0.7 seed=5; M 4.2 0 -1.6 3.4 3.7 #a08a5c surf=rock foot=#7d8048 rough=0.7 seed=8
    B -5.1 2.2 2 0.22 1.7 0.16 white; B -4.3 2.2 2 0.22 1.7 0.16 white; B -4.7 2.95 2 0.6 0.22 0.16 white
    t -3.35 3.05 2.1 0.55 0.12 white rx=0 sy=1.25; B -2.45 2.3 2.2 0.22 1.7 0.16 white; B -2.15 2.3 2.2 0.62 0.22 0.16 white; B -1.45 2.35 2.3 0.22 1.7 0.16 white; B -1.15 2.35 2.3 0.62 0.22 0.16 white
    I -0.65 4.1 2.4 -0.35 3.3 2.4 0.11 white; I -0.05 4.1 2.4 -0.35 3.3 2.4 0.11 white; I -0.35 3.3 2.4 -0.35 2.4 2.4 0.11 white
    I 0.3 4.1 2.4 0.5 2.4 2.4 0.1 white; I 0.5 2.4 2.4 0.75 3.6 2.4 0.1 white; I 0.75 3.6 2.4 1 2.4 2.4 0.1 white; I 1 2.4 2.4 1.2 4.1 2.4 0.1 white
    t 1.95 3.15 2.3 0.55 0.12 white rx=0 sy=1.25; t 3.25 3.1 2.2 0.55 0.12 white rx=0 sy=1.25; B 4.25 2.2 2.1 0.22 1.7 0.16 white; t 4.35 3.05 2.1 0.62 0.11 white rx=0 rz=-90 arc=180 sx=1.2
    L 11 0.95 0 0 I -4.9 1.4 1.5 -4.9 2.6 1.9 0.04 iron
    L 6 1.9 0 0.05 s -4.9 1 3 0.32 #6d7a3e surf=leaf; L 5 2 0 0 s -4 0.4 4.2 0.4 #6d7a3e surf=leaf; T -5.4 3.8 0.5 broad; T 5.4 3.8 0.5 palm; T 3.2 4.6 0.5 palm`,
  rushmore: `ground none
    M 0 0 -2.6 7 9 #a89f92 surf=rock rough=0.9 seed=7 flat=0.75 sz=0.5; M 0 0 0.6 6 3.2 #9a9184 surf=rock rough=1.1 seed=13 sharp=0.9 foot=#8b8478
    face -3.2 5.6 0.6 1.3 #b9b1a4 ry=4; face -0.95 6 0.4 1.25 #b9b1a4 ry=10; face 1.15 5.4 0 1.15 #b9b1a4 ry=12 brow=1; face 3.3 5.4 0.5 1.25 #b9b1a4 ry=-10 beard=1
    B -2 0 4.8 1 0.1 2.4 grey; X L 3 0 0 0.9 V -0.9 0 3.6 0.09 1.9 grey; X L 3 0 0 0.9 B -0.9 1.35 3.6 0.05 0.5 0.36 #8c3a3a surf=paint
    T -5.6 2.6 0.75 pine; T -4.2 4 0.6 pine; T 5.6 2.6 0.8 pine; T 4.2 4 0.6 pine; T -6.8 0 0.9 pine; T 6.8 0 0.9 pine; T 2.8 5 0.5 pine`,
  grandcanyon: `ground none
    M -4 0 -1.4 3.3 7 #b5613b surf=rock flat=1 rough=0.9 seed=5; M -5.2 0 1.8 2.2 4.6 #c27a4a surf=rock flat=1 rough=0.9 seed=8; M 4 0 -1.8 3.3 7.6 #b5613b surf=rock flat=1 rough=0.9 seed=11; M 5.2 0 1.6 2.1 4.2 #c27a4a surf=rock flat=1 rough=0.9 seed=14
    M -2.6 0 -0.4 2 3.4 #a4512f surf=rock flat=0.9 rough=1 seed=17; M 2.6 0 -0.6 2 3.8 #a4512f surf=rock flat=0.9 rough=1 seed=20; M 0 0 -4.4 3.6 6 #c78a5c surf=rock flat=1 rough=0.9 seed=23; M 0.2 0 -2.4 1.4 4.4 #b5613b surf=rock sharp=0.7 rough=0.9 seed=26
    C 0 0 0 6.6 6.7 0.08 #b5754c surf=rock; B 0 0.05 2.4 1.5 0.08 7 #3f8a84 surf=water ry=8; B -0.3 0.05 -0.8 1.2 0.08 3 #3f8a84 surf=water ry=-18
    L 6 0.4 0 0.8 s -1.6 0.1 1 0.24 redrock; T -3.4 4.4 0.4 acacia; T 3.4 4.6 0.45 acacia; T -4.6 4 0.35 pine`,
  spaceneedle: `C 0 0 0 2.4 2.5 0.6 concrete; R 3 0 I 2.2 0.4 0 0.62 7 0 0.22 white; R 3 0 I 0.62 7 0 1.5 14 0 0.2 white; C 0 0.5 0 0.5 0.5 13.4 white seg=6; R 3 0.52 L 1 0 0 0 B 0 0.5 0 0.5 13 0.1 glass; C 0 4 0 1.25 1.25 0.5 glass; C 0 4.5 0 1.4 1.3 0.12 white
    L 9 0 1.1 0 t 0 3 0 0.55 0.05 white
    O 0 13.6 0 white 0.9:0 2.3:0.7 3:0.95 3.05:1.1 2.9:1.15 seg=36; C 0 14.75 0 2.3 2.7 0.55 glass seg=36; O 0 15.25 0 white 2.95:0 2.7:0.2 1.6:0.55 0.9:0.9 0.5:1.3 0.3:2 seg=36; t 0 14.7 0 3.05 0.07 #d9a24a surf=metal; C 0 17.2 0 0.08 0.25 1.4 white; C 0 18.6 0 0.02 0.06 1.6 steel
    X B -4.2 0 -1.6 2 1.6 3 glassdark cor=0.08 trim=white; T -5.4 3 0.8 pine; T 5.4 3 0.7 autumn; T 3 5.2 0.5 pine; T -2.6 5.4 0.5 autumn`,
  cntower: `B 0 0 0 6 1.3 6 concrete cor=0.08; W 0 0.1 3.02 5.6 1 9 1 white fill=0.85; O 0 0 0 concrete 1.3:0 1:2 0.75:6 0.58:12 0.55:13 seg=6; R 3 0.62 B 0 0 0 0.55 9.6 1.5 concrete rx=3; R 3 0.75 o=60 B 0 1.3 0 0.3 11 0.1 glass
    O 0 12.6 0 white 0.7:0 1.7:0.35 1.95:0.7 1.8:1.05 seg=30; C 0 13.6 0 1.6 1.6 0.4 glassdark seg=30; C 0 14 0 1.75 1.75 0.14 white seg=30; C 0 14.14 0 1.4 1.5 0.5 glass seg=30; O 0 14.64 0 white 1.45:0 0.8:0.35 0.5:0.5 0.45:2 seg=24; C 0 16.5 0 0.75 0.75 0.4 glass; C 0 16.9 0 0.6 0.75 0.16 white; C 0 17 0 0.2 0.3 1.6 white; C 0 18.6 0 0.12 0.18 1.2 signal; C 0 19.8 0 0.04 0.1 1.8 white
    C 4.2 0 -2.4 2.2 2.3 1.5 concrete seg=26; D 4.2 1.5 -2.4 2.2 white sy=0.45; T -5.2 3.4 0.7 autumn; T 5.4 3 0.7 autumn; T -5.6 -2 0.8 pine`,
  niagara: `ground none
    C 0 0 0.6 6.5 6.6 0.1 #3b8f92 surf=water seg=40
    B 0 0 -4.4 12 4.7 3 rock; M -4.9 0 -1.6 2.6 5 rock foot=jungle flat=1 rough=0.8 seed=5; M 4.9 0 -1.6 2.6 5 rock foot=jungle flat=1 rough=0.8 seed=9; B 0 4.65 -4.2 7.4 0.14 3.2 #4a9c9c surf=water
    C 0 0.1 -5 4 4 4.7 rock open seg=40; bow 0 0 -5 4.1 4.75 200 falls; X B -3.1 0.1 -0.6 1.2 4.4 0.2 falls ry=-34
    L 9 0.85 0 0 s -3.4 0.2 -0.4 0.55 snow sy=0.7; L 7 0.9 0 0 s -2.7 0.3 0.1 0.4 snow sy=0.7
    s 0.3 0.35 2.9 0.45 white sx=2.7 sy=0.7; B 0.2 0.6 2.9 1.7 0.5 0.7 white; B 0.2 1.1 2.9 1.8 0.07 0.8 #2f6fb0 surf=paint; L 8 0.2 0 0 C -0.5 1.17 2.9 0.06 0.08 0.26 #2f6fb0
    T -5.4 -3.6 0.8 pine; T 5.4 -3.6 0.8 autumn; T -6 2 0.6 autumn; T 6 2 0.6 pine`,
  whitehouse: `ground none
    C 0 0 0 6.6 6.6 0.05 lawn; C 0 0.03 4 1.7 1.7 0.06 grey; C 0 0 4 1.1 1.2 0.3 white open; C 0 0.05 4 1.1 1.1 0.2 water; O 0 0.2 4 falls 0.1:0 0.16:0.6 0.05:1.2 seg=8
    B 0 0 -1.4 9.4 3.6 3.6 white cor=0.12; Q 0 0.4 -1.4 9 2.9 3.6 11 2 4 cream tall=0.68 fill=0.42; B 0 3.6 -1.4 9.2 0.45 3.4 white; L 22 0.42 0 0 C -4.4 3.65 0.4 0.05 0.05 0.36 white; P 0 3.9 -1.4 7.4 0.6 2.4 grey
    C 0 0 0.6 1.75 1.75 0.35 white seg=24; V -1.6 0.3 1 0.15 3.2 white; V 1.6 0.3 1 0.15 3.2 white; V -1.05 0.3 1.85 0.15 3.2 white; V 1.05 0.3 1.85 0.15 3.2 white; V -0.36 0.3 2.25 0.15 3.2 white; V 0.36 0.3 2.25 0.15 3.2 white; C 0 3.4 0.6 1.95 1.95 0.4 white seg=28; C 0 1.9 0.6 1.75 1.75 0.1 white seg=24; C 0 3.8 0.6 1.75 1.75 0.25 white seg=28
    C 0 4.4 -1.4 0.03 0.04 1.9 white; B 0.42 5.8 -1.4 0.8 0.45 0.03 #b5452f surf=paint; B 0.2 6 -1.4 0.34 0.25 0.05 #2f4a8a surf=paint
    X B -5.7 0 -1.6 2 1.6 2 white cor=0.08; X W -5.7 0.2 -0.58 1.8 1.2 4 1 cream arch=1; X L 5 0.6 0 0 s -4 0.25 0.9 0.28 jungle; T -5 2.4 0.7 broad; T 5 2.4 0.7 broad; T -6 -4 1 broad; T 6 -4 1 broad`,
  capitol: `B 0 0 -1 12 0.9 4.6 pale cor=0.1; B 0 0.9 -1 4 3.4 4 marble cor=0.12; X B -4 0.9 -1 2.8 2.6 3.2 marble cor=0.12; X B -2.4 0.9 -1.2 1 2.2 2.6 marble; X Q -4 1.2 -1 2.6 2.1 3.2 4 2 4 cream; W 0 1.2 1.02 3.6 2.6 5 2 cream
    L 8 0.55 0 0 V -1.92 0.9 1.6 0.14 2.8 marble; B 0 3.7 1.3 4.4 0.35 1 marble; P 0 4.05 1.3 4.4 0.8 1 marble r=0.1; X L 5 0.5 0 0 V -5 0.9 0.95 0.12 2.2 marble; X B -4 3.1 0.8 2.6 0.25 0.7 marble; X P -4 3.35 0.8 2.6 0.55 0.7 marble r=0.1
    L 7 0 0.15 -0.24 B 0 0 3.4 4.4 0.16 0.3 marble
    C 0 4.3 -1 2 2.1 0.7 marble seg=32; R 24 1.72 V 0 5 -1 0.08 1.7 marble; C 0 5 -1 1.45 1.45 1.7 marble seg=28; R 24 1.46 W 0 5.1 -1 0.3 1.4 1 1 marble arch=1; C 0 6.7 -1 1.85 1.85 0.2 marble seg=32; C 0 6.9 -1 1.5 1.55 0.8 marble seg=32; R 20 1.52 W 0 6.95 -1 0.36 0.65 1 1 marble arch=1
    O 0 7.7 -1 marble 1.55:0 1.5:0.5 1.3:1.2 0.95:1.8 0.5:2.2 0.42:2.3 seg=32; C 0 10 -1 0.36 0.4 0.8 marble; R 8 0.4 V 0 10 -1 0.04 0.7 marble; D 0 10.8 -1 0.36 marble; E 0 11.1 -1 0.9 bronze
    T -6 3 0.7 broad; T 6 3 0.7 broad; T -3.6 4.6 0.5 blossom; T 3.6 4.6 0.5 blossom`,
  gatewayarch: `ground none
    C 0 0 0 6.6 6.6 0.05 lawn; B 0 0.03 3.4 1.6 0.05 6 grey; X B -5 0 0 1.8 0.18 1.8 grey
    gateway 0 0 0 5 14.5 0.62 steel
    B 0 0 -3 5 0.4 1.4 concrete; W 0 0.03 -2.28 4.6 0.34 9 1 white; B 0 0 4.6 3.4 0.07 1.1 water
    T -3.4 3 0.6 broad; T 3.4 3 0.6 autumn; T -2.4 -4.6 0.8 broad; T 2.4 -4.8 0.8 autumn; T -6 -3.6 0.8 broad; T 6 -3.6 0.8 broad`,
  teotihuacan: `ground earth
    P 0 0 0 12 2 11 #a6815e surf=block t=0.86; P 0 2 0 9.8 1.9 9 #a6815e surf=block t=0.82; P 0 3.9 0 7.4 1.6 6.8 #a6815e surf=block t=0.78; P 0 5.5 0 5 1.3 4.6 #a6815e surf=block t=0.72; P 0 6.8 0 3 0.6 2.8 #a6815e surf=block t=0.7
    B 0 2 0 10.1 0.1 9.4 ashlar; B 0 3.9 0 7.8 0.1 7.2 ashlar; B 0 5.5 0 5.5 0.1 5 ashlar
    L 8 0 0.25 -0.13 B 0 0 5.9 2.2 0.26 0.4 ashlar; L 8 0 0.24 -0.12 B 0 2 4.7 2 0.25 0.4 ashlar; L 7 0 0.23 -0.13 B 0 3.9 3.5 1.8 0.24 0.4 ashlar; L 6 0 0.22 -0.13 B 0 5.5 2.4 1.5 0.23 0.4 ashlar
    X P -4.6 0 5 1.6 0.8 1.4 #a6815e surf=block t=0.7; X P -4.6 0.8 5 1 0.4 0.9 ashlar t=0.8; X R 1 0 tuft -6 0 3 0.9 #7f8a4a; T -6.4 -3 0.6 acacia; T 6.4 -3 0.6 acacia`,
  lincoln: `B 0 0 -1 11 0.5 7.4 pale cor=0.1; B 0 0.5 -1 10 0.4 6.4 pale; B 0 0.9 -1 9.4 0.35 5.8 marble
    L 9 0 0.14 -0.24 B 0 0 4.6 5 0.15 0.35 marble; X B -3 0 3.4 0.8 1.1 2.2 marble cor=0.08
    B 0 1.25 -1.4 6.6 4.2 3.4 marble; B 0 1.25 0.5 3 3.4 0.6 dark; E 0 1.6 0.95 2.4 statue; X B -0.75 1.4 0.95 0.35 1.3 1.1 statue; B 0 1.3 0.95 1.9 0.4 1.3 statue; B 0 2 0.6 1.5 1.9 0.25 statue
    L 10 0.92 0 0 V -4.14 1.25 1.4 0.27 3.9 marble; L 10 0.92 0 0 V -4.14 1.25 -3.5 0.27 3.9 marble; X L 5 0 0 -0.98 V -4.14 1.25 0.42 0.27 3.9 marble
    B 0 5.15 -1.05 9.3 0.8 5.7 marble cor=0.14; L 14 0.64 0 0 t -4.16 5.6 1.88 0.2 0.04 pale rx=0; B 0 5.95 -1.05 7.6 1.1 4.2 marble cor=0.12; L 12 0.58 0 0 t -3.2 6.5 1.08 0.17 0.035 pale rx=0
    B 0 0 6 2 0.06 1.2 water; T -5.6 3.4 0.7 broad; T 5.6 3.4 0.7 broad; T -6.4 -4 1 broad; T 6.4 -4 1 broad`,
  frontenac: `ground none
    M 0 0 0 7 1.8 rock foot=lawn flat=1 rough=0.8 seed=6
    B 0 1.6 -0.6 9 4.4 3 brick cor=0.12 trim=pale; Q 0 2 -0.6 8.6 3.6 3 12 4 4 pale; P 0 6 -0.6 9.3 1.7 3.3 greentile r=7.6; L 8 1.05 0 0 G -3.7 6 0.75 0.55 0.7 0.7 greentile ry=90; L 8 1.05 0 0 W -3.7 6 1.12 0.4 0.4 1 1 pale
    B 0.4 1.6 -0.6 3.2 9.4 3.4 brick cor=0.12 trim=pale; Q 0.4 5.6 -0.6 2.9 4.8 3.4 5 5 5 pale; P 0.4 11 -0.6 3.5 3 3.7 greentile r=1.6; G 0.4 11 1.1 0.9 1.1 0.9 greentile ry=90; K -0.5 13.6 -0.6 0.12 1.1 gold; K 1.3 13.6 -0.6 0.12 1.1 gold
    X C -4.4 1.4 0.9 1.05 1.1 5.6 brick; X t -4.4 6.9 0.9 1.12 0.08 pale; X K -4.4 7 0.9 1.25 2.6 greentile; X R 8 1.08 W -4.4 2.2 0.9 0.4 4.2 1 4 pale; C -1.5 1.6 1.1 0.55 0.6 8.6 brick; K -1.5 10.2 1.1 0.72 2 greentile; R 6 0.6 W -1.5 6 1.1 0.3 3.8 1 3 pale
    N 0.9 1.6 1.12 0.9 1.4 pale; B 0 1.65 3 8 0.12 0.5 wood; T -5.6 3.4 0.6 autumn; T 5.6 3.4 0.6 pine; T -2.4 4.6 0.5 autumn; T 2.6 4.6 0.5 autumn; T -6 -4 0.9 pine; T 6 -4 0.9 autumn`,
  oldfaithful: `ground none
    C 0 0 0 6.4 6.6 0.12 #cdbb98 surf=rock; M 0 0 -0.4 4.6 1.1 #d8cbb0 surf=rock flat=0.7 rough=0.6 seed=4; C 0 0.13 1.6 3.4 3.4 0.05 #c98f4a surf=rock sz=0.7; C 0 0.16 1.9 2.6 2.6 0.05 #d9b96a surf=rock sz=0.6; C 0 0.2 2.2 1.7 1.7 0.05 #4fb3b5 surf=water sz=0.5
    O 0 0.9 -0.4 falls 0.22:0 0.26:3 0.36:6 0.42:8 0.1:9 seg=12; O 0.15 0.9 -0.5 falls 0.12:0 0.2:3 0.3:6 0.05:7 seg=10 rz=-5; O -0.15 0.9 -0.3 falls 0.12:0 0.18:2.6 0.28:5 0.05:6 seg=10 rz=6; s 0 8.9 -0.4 0.8 snow sy=1.2; s 0.5 9.7 -0.5 0.75 snow; s 1 10.6 -0.7 0.85 snow sx=1.3; s 0.55 7.3 -0.5 0.55 snow sy=1.3; s -0.5 6.4 -0.3 0.5 snow sy=1.3; s 1.9 11.2 -0.9 0.7 snow sx=1.5
    L 5 0.7 0 0 s -1.4 0.95 -0.4 0.55 snow sy=0.6
    X B -3.6 0 4.3 2.6 0.45 0.3 wood; X B -3.6 0.45 4.3 2.8 0.08 0.5 wood; X s -4.6 0.25 0.4 0.4 rock sy=0.7
    T -5.4 -3 0.9 pine; T -4 -4.8 1 pine; T 4 -4.8 1 pine; T 5.6 -3 0.9 pine; T 1.4 -5.8 0.9 pine; T -6.4 0.4 0.7 pine; T 6.4 0.2 0.7 pine`,
};
