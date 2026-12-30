/** Shape scripts (components/scene/shapeKit.ts) for the places of Europe. */
export const EUROPE_SHAPES: Record<string, string> = {
  eiffel: `Y B 3.9 0 3.9 2 0.9 2 pale cor=0.1
    Z 0 0.9 0 3.9 2.15 5 2 0.2 iron curve=1.2 legs
    t 0 2.4 3.3 2.7 0.1 iron rx=0 arc=180
    t 0 2.4 -3.3 2.7 0.1 iron rx=0 arc=180
    t 3.3 2.4 0 2.7 0.1 iron rx=0 ry=90 arc=180
    t -3.3 2.4 0 2.7 0.1 iron rx=0 ry=90 arc=180
    B 0 5.8 0 4.9 0.55 4.9 iron cor=0.12
    Q 0 5.95 0 4.95 0.4 4.95 14 1 14 iron fill=0.7
    Z 0 6.3 0 2 1.1 4.4 3 0.15 iron curve=1.3
    B 0 10.6 0 2.7 0.45 2.7 iron cor=0.1
    Z 0 11 0 1.05 0.2 8.6 9 0.1 iron curve=1.5
    B 0 19.5 0 1 0.6 1 iron cor=0.08
    D 0 20.1 0 0.4 iron
    C 0 20.4 0 0.03 0.08 1.8 steel
    T -7.2 -3.4 1 broad; T 7.2 -3 0.95 broad; T -5.6 -6.6 0.9 broad; T 5.8 -6.4 1 broad`,
  bigben: `B 0 0 0 3.6 1 3.6 ashlar cor=0.12
    B 0 1 0 3 9 3 ashlar
    Y B 1.42 1 1.42 0.42 10.6 0.42 ashlar
    Q 0 1.6 0 2.5 8 3 4 5 4 ashlar point=1 tall=0.8 fill=0.42
    L 4 0 2 0 B 0 2.9 0 3.12 0.14 3.12 ashlar
    B 0 10 0 3.4 2.8 3.4 ashlar cor=0.16
    R 4 1.74 C 0 11.4 0 1.12 1.12 0.1 gold rx=90
    R 4 1.8 C 0 11.4 0 1.02 1.02 0.1 white rx=90
    R 4 1.88 B 0 11.35 0 0.07 0.8 0.04 black
    R 4 1.88 B 0.22 11.36 0 0.55 0.08 0.04 black
    R 4 1.9 C 0 11.4 0 0.09 0.09 0.05 gold rx=90
    P 0 12.8 0 3.4 1.5 3.4 slate t=0.6
    B 0 14.3 0 1.9 1.1 1.9 ashlar cor=0.08
    Q 0 14.4 0 1.9 0.9 1.9 5 1 5 gold point=1
    P 0 15.4 0 2.1 2.7 2.1 slate
    Y K 1.5 12.8 1.5 0.24 1.5 ashlar seg=8
    C 0 18 0 0.03 0.05 0.9 gold; s 0 18.4 0 0.12 gold
    B -3.3 0 -0.8 3.4 4.2 2.6 ashlar cor=0.12; W -3.3 0.8 0.52 3 3 4 2 ashlar point=1 tall=0.8
    P -3.3 4.2 -0.8 3.5 1.5 2.7 slate
    L 4 0.95 0 0 K -4.7 4.2 0.45 0.12 0.9 ashlar seg=6`,
  colosseum: `ground slabs
    R 28 5.6 A 0 0 0 1.27 1.75 0.7 ashlar o=0.78 oh=1.35
    C 0 1.75 0 5.98 5.98 0.16 ashlar open
    t 0 1.8 0 5.72 0.14 ashlar
    R 28 5.55 A 0 1.9 0 1.26 1.6 0.6 ashlar o=0.74 oh=1.2
    t 0 3.55 0 5.66 0.13 ashlar
    R 28 5.5 o=6.4 A 0 3.65 0 1.25 1.5 0.5 ashlar o=0.7 oh=1.1
    t 0 5.2 0 5.6 0.12 ashlar
    R 28 5.98 V 0 0 0 0.1 1.7 ashlar
    C 0 5.2 0 5.62 5.62 1.5 ashlar open
    C 0 5.2 0 5.2 5.2 1.5 ashlar open
    t 0 6.72 0 5.42 0.2 ashlar
    R 28 5.62 W 0 5.4 0 0.5 0.9 1 1 ashlar
    C 0 0.1 0 5.1 2.9 3.4 grey open seg=36
    C 0 0.1 0 4.1 2.6 1.9 ashlar open seg=36
    C 0 0.05 0 2.9 2.9 0.1 sand
    L 5 0 0 0.9 B 0 0.1 -1.8 4.2 0.5 0.25 brick`,
  pisa: `C 0 0 0 3 3.1 0.3 marble
    C 0 0.3 0 1.75 1.85 2 marble rz=-4
    R 15 1.84 N 0 0.35 0 0.36 1.6 marble
    L 6 0.115 1.6 0 C 0.12 2.3 0 1.35 1.35 1.6 marble rz=-4
    L 6 0.115 1.6 0 R 18 1.72 V 0.12 2.35 0 0.075 1.35 marble
    L 7 0.115 1.6 0 C 0.1 2.2 0 1.92 1.92 0.14 marble rz=-4
    C 0.8 11.9 0 1.2 1.2 1.7 marble rz=-4
    R 8 1.22 N 0.8 12.1 0 0.45 1.1 marble
    C 0.92 13.6 0 1.38 1.38 0.16 marble rz=-4
    B -5 0 -3.4 2.8 3 4 marble cor=0.12; G -5 3 -3.4 4 1.3 3 redtile ry=90
    W -5 0.4 -1.38 2.4 2.2 3 1 marble arch=1`,
  sagrada: `B 0 0 0 7.4 4.6 4.4 ashlar cor=0.14
    G 0 4.6 0 4.6 2.6 5 ashlar ry=90
    N -2.1 0 2.3 1.2 3 ashlar point=1; N 0 0 2.3 1.6 4 ashlar point=1; N 2.1 0 2.3 1.2 3 ashlar point=1
    t 0 5.4 2.45 0.55 0.1 ashlar rx=0; C 0 5.4 2.3 0.5 0.5 0.1 pane rx=90
    X O -2.7 0 1.7 ashlar 0.85:0 0.82:5 0.72:9 0.5:12 0.22:13.8 0.1:14.4 seg=14
    X O -0.98 0 2 ashlar 0.85:0 0.82:6 0.72:10.5 0.5:14 0.22:16 0.1:16.6 seg=14
    X L 7 0 0.95 0 R 8 0.8 N -2.7 5 1.7 0.2 0.7 ashlar point=1
    X L 8 0 0.95 0 R 8 0.8 N -0.98 5.8 2 0.2 0.7 ashlar point=1
    X s -2.7 14.7 1.7 0.32 gold; X s -0.98 16.9 2 0.32 gold
    X K -2.7 14.8 1.7 0.12 0.8 cream; X K -0.98 17 2 0.12 0.8 cream
    O 0 4 -0.6 ashlar 1.5:0 1.45:5 1.2:9 0.8:13 0.35:16 0.12:17.6 seg=16
    L 8 0 1.2 0 R 10 1.38 N 0 5 -0.6 0.26 0.85 ashlar point=1
    s 0 21.7 -0.6 0.36 gold; B 0 21.8 -0.6 0.14 0.9 0.14 white; B 0 22.2 -0.6 0.6 0.14 0.14 white
    Q 0 0.9 -0.3 7.4 3 3.8 0 1 4 ashlar point=1`,
  neuschwanstein: `ground none
    M 0 0 0 7 4.2 rock foot=jungle flat=0.6 rough=0.6 seed=3
    B 0 3.6 0 5.2 4.4 2.5 white cor=0.1; G 0 8 0 5.4 2 2.7 slate
    W 0 4.4 1.26 4.8 3.4 7 3 grey arch=1
    B -2.6 3.4 1.4 2.4 3 2 white cor=0.08; G -2.6 6.4 1.4 2.2 1.4 2.5 slate ry=90; W -2.6 3.9 2.42 2 2.2 3 2 grey arch=1
    C 2.9 3.4 0.9 0.85 0.95 7.6 white; C 2.9 10.6 0.9 1.05 0.9 0.6 white; K 2.9 11.2 0.9 1.15 2.8 slate
    R 10 0.92 W 2.9 6 0.9 0.4 4.4 1 3 grey arch=1
    C -0.4 5 -1.3 0.6 0.6 9 white; C -0.4 13.4 -1.3 0.76 0.6 0.5 white; K -0.4 13.9 -1.3 0.85 2.6 slate
    C 1 8 1.2 0.32 0.32 2.8 white; K 1 10.8 1.2 0.44 1.3 slate; C -3.8 3.2 0.2 0.5 0.5 5 white; K -3.8 8.2 0.2 0.65 1.9 slate
    B 3.6 3 2.4 2 1.7 1.4 brick cor=0.08; N 3.6 3 3.12 0.7 1.1 pale
    T -5.6 2.6 0.7 pine; T 5.8 1.2 0.7 pine; T -5 -3.6 0.9 pine; T 4.6 -4.4 0.9 pine; T 0.6 6 0.5 pine`,
  brandenburg: `B 0 0 0 11.6 0.25 4.6 pale; B 0 0.25 0 11.2 0.2 4.2 pale
    L 6 2 0 0 V -5 0.45 1.5 0.44 5 pale; L 6 2 0 0 V -5 0.45 -1.5 0.44 5 pale
    L 6 2 0 0 B -5 0.45 0 0.5 5 2.3 pale
    B 0 5.45 0 11.4 1.1 4 pale cor=0.16; L 12 0.96 0 0 B -5.28 5.7 2.02 0.42 0.5 0.1 cream
    B 0 6.55 0 6.6 1.3 3.2 pale cor=0.16; B 0 7.85 0 4.4 0.3 2.6 pale
    L 4 0.62 0 0 B -0.93 8.65 0.9 0.26 0.5 1 bronze surf=stone; L 4 0.62 0 0 s -0.93 9.35 1.5 0.17 copper sz=1.7
    L 4 0.62 0 0 I -0.93 8.9 1.2 -0.93 9.4 1.5 0.12 copper; L 4 0.62 0 0 B -0.93 8.65 0.9 0.28 0.5 1.05 copper
    L 4 0.62 0 0 X I -0.83 8.15 1.3 -0.8 8.7 1.2 0.05 copper
    B 0 8.2 -0.4 1.1 0.8 0.9 copper; t 0 8.6 0 0.4 0.05 copper rx=0 ry=90; E 0 8.8 -0.5 1.9 copper
    I 0.4 9.8 -0.3 0.4 11.2 -0.3 0.04 copper; t 0.4 11.2 -0.3 0.22 0.05 copper rx=0
    X B -7 0 -0.4 2 3.2 2.6 pale cor=0.12; X G -7 3.2 -0.4 2.8 0.9 2.2 pale ry=90 surf=stone`,
  arc: `B 0 0 0 8.4 0.3 4.6 pale
    A 0 0.3 0 7.6 7.2 3.8 ashlar o=2.7 oh=5.6
    X N -3.82 0.3 0 1.4 3.6 ashlar ry=-90
    X B -2.6 1 2 1.7 2.9 0.5 pale cor=0.06; X E -3 1.2 2.35 2 statue; X E -2.3 1.2 2.35 1.7 statue
    X B -2.6 5.1 1.95 1.9 0.9 0.12 cream; B 0 6.2 0 7.9 0.5 4.1 ashlar cor=0.12
    B 0 7.5 0 7.9 1.7 4.1 ashlar cor=0.18; L 14 0.54 0 0 B -3.5 8 2.06 0.32 0.6 0.08 cream
    B 0 9.2 0 7.2 0.35 3.5 ashlar; t 0 5.4 1.96 1.42 0.12 cream rx=0 arc=180
    L 4 2.2 0 0 C -3.3 0 3.6 0.06 0.09 1 black
    T -7 -4 0.8 broad; T 7 -4 0.8 broad`,
  louvre: `ground slabs
    P 0 0.2 1.4 6.2 4.3 6.2 glassdark; Y I 3.1 0.2 4.5 0 4.5 1.4 0.05 steel
    I 3.1 0.2 4.5 0 4.5 1.4 0.05 steel; I -3.1 0.2 4.5 0 4.5 1.4 0.05 steel; I 3.1 0.2 -1.7 0 4.5 1.4 0.05 steel; I -3.1 0.2 -1.7 0 4.5 1.4 0.05 steel
    B 0 0 1.4 6.8 0.2 6.8 granite; X P -4.7 0.1 3.4 1.5 1 1.5 glassdark
    X B -4.7 0 0.6 1.6 0.12 2.4 water
    B 0 0 -4.4 12 4.4 2.4 ashlar cor=0.16; W 0 0.4 -3.18 11.4 3.6 13 2 pale arch=1 tall=0.72
    L 14 0.88 0 0 V -5.72 0.3 -3.1 0.11 3.8 pale
    P 0 4.4 -4.4 12.2 1.5 2.6 slate t=0.8; L 7 1.7 0 0 N -5.1 4.5 -3.2 0.5 0.8 pale
    B 0 0 -4.2 2.8 5.6 2.7 ashlar cor=0.16; P 0 5.6 -4.2 3 1.9 2.9 slate t=0.5; N 0 0 -2.82 1 2 pale; W 0 2.6 -2.83 2.4 2.2 3 1 pale arch=1`,
  notredame: `X B -2.35 0 1.4 2.5 9.4 2.7 ashlar cor=0.14; B 0 0 1.3 2.4 6.3 2.5 ashlar cor=0.1
    N -2.35 0 2.78 1.3 2.3 pale point=1; N 0 0 2.6 1.5 2.7 pale point=1; N 2.35 0 2.78 1.3 2.3 pale point=1
    B 0 2.95 2.6 7.3 0.55 0.4 ashlar; L 17 0.42 0 0 E -3.4 3 2.86 0.55 statue
    t 0 4.75 2.62 0.98 0.13 pale rx=0; C 0 4.75 2.5 0.95 0.95 0.12 pane rx=90; R 1 0 t 0 4.75 2.66 0.45 0.05 pale rx=0
    X W -2.35 3.8 2.77 1.7 1.9 2 1 pale point=1; L 13 0.56 0 0 V -3.4 6 2.75 0.06 0.75 pale; B 0 6.7 1.5 7.4 0.2 2.8 ashlar
    X Q -2.35 7 1.4 2.2 2 2.4 2 1 2 pale point=1 tall=0.9 fill=0.5 pane=dark
    B 0 0 -2.6 3.4 5.4 5.8 ashlar cor=0.1; G 0 5.4 -2.6 6 2.2 3.6 slate ry=90
    X B -2.5 0 -2.6 1.6 3 5.6 ashlar; X L 5 0 0 -1.15 I -3.6 3.6 -0.4 -1.7 5 -0.4 0.1 pale; X L 5 0 0 -1.15 B -3.6 0 -0.4 0.3 4.4 0.4 ashlar
    X L 5 0 0 -1.15 K -3.6 4.4 -0.4 0.2 0.8 ashlar seg=4
    C 0 7 -2.4 0.32 0.4 1 slate seg=8; K 0 8 -2.4 0.3 4.6 slate seg=8`,
  montsaintmichel: `ground sand
    M 0 0 0 6.4 5.4 rock foot=jungle rough=0.5 seed=8 sharp=0.9
    C 0 0 0 5.7 5.9 1.2 grey open seg=24; R 7 5.6 C 0 0 0 0.6 0.65 2 grey; R 7 5.6 K 0 2 0 0.75 0.9 slate
    R 11 4.6 o=8 B 0 0.8 0 1.1 1.7 0.9 ashlar; R 11 4.6 o=8 G 0 2.5 0 1.2 0.7 1 slate; R 11 5.08 o=8 W 0 1.1 0 1 1.2 2 2 pale
    R 8 3.4 B 0 1.7 0 1.2 1.9 0.9 ashlar; R 8 3.4 G 0 3.6 0 1.3 0.7 1 slate; R 8 3.88 W 0 2.2 0 1 1.2 2 2 pale
    B 0 3.6 0 4 3.2 3.2 ashlar cor=0.12; Q 0 4.2 0 3.7 2.2 3.2 5 1 4 pale point=1 tall=0.8
    B 0 6.8 0 1.8 1.9 3 ashlar; G 0 8.7 0 3.1 1.1 1.9 slate ry=90; W 0 7.1 1.52 1.5 1.4 2 1 pale point=1
    B 0 6.8 -0.2 1.3 4 1.3 ashlar cor=0.08; Q 0 9 -0.2 1.2 1.4 1.3 2 1 2 pale point=1; P 0 10.8 -0.2 1.4 3.4 1.4 slate; E 0 14.1 -0.2 0.9 gold`,
  towerbridge: `ground none
    B 0 0 0 13 0.05 7.6 water; X B -3 0 0 2.8 1.3 4.2 grey cor=0.1; X C -3 0 2.1 1.4 1.4 1.3 grey; X C -3 0 -2.1 1.4 1.4 1.3 grey
    X B -3 1.3 0 2 7 2 ashlar cor=0.1; X Q -3 2.8 0 1.7 5 2 2 3 2 pale point=1 tall=0.75; X A -3 1.3 1.02 1.9 2.2 0.1 pale o=1.1 oh=1.8
    X P -3 8.3 0 2.1 2.4 2.1 slate; X K -3 10.6 0 0.06 0.8 gold
    X C -3.95 1.3 0.95 0.3 0.3 7.6 ashlar seg=8; X C -2.05 1.3 0.95 0.3 0.3 7.6 ashlar seg=8; X C -3.95 1.3 -0.95 0.3 0.3 7.6 ashlar seg=8; X C -2.05 1.3 -0.95 0.3 0.3 7.6 ashlar seg=8
    X K -3.95 8.9 0.95 0.36 1.2 slate seg=8; X K -2.05 8.9 0.95 0.36 1.2 slate seg=8; X K -3.95 8.9 -0.95 0.36 1.2 slate seg=8; X K -2.05 8.9 -0.95 0.36 1.2 slate seg=8
    B 0 2.3 0 12.8 0.28 1.6 grey; X B 0 2.55 0.78 12.8 0.35 0.06 #4d7f9e surf=metal; B 0 2.55 -0.78 12.8 0.35 0.06 #4d7f9e surf=metal
    B 0 6.5 0.55 4 0.6 0.35 #4d7f9e surf=metal; B 0 6.5 -0.55 4 0.6 0.35 #4d7f9e surf=metal; W 0 6.5 0.74 4 0.6 8 1 white
    X J -4 6.6 0.7 -6.3 2.6 0.7 0.5 0.1 #4d7f9e hang=6 to=2.5; X J -4 6.6 -0.7 -6.3 2.6 -0.7 0.5 0.1 #4d7f9e hang=6 to=2.5
    X B -6.3 0 0 0.7 3.6 1.9 ashlar cor=0.08; X P -6.3 3.6 0 0.8 0.8 2 slate`,
  stonehenge: `ground none
    C 0 0 0 6.4 6.5 0.06 lawn
    R 12 4.7 B 0 0 0 0.95 3 0.6 rock surf=rock; R 12 4.7 o=15 B 0 3 0 2.25 0.5 0.66 rock ry=0
    R 5 2.5 o=50 X B -0.65 0 0 0.75 3.9 0.6 rock; R 5 2.5 o=50 B 0 3.9 0 2.3 0.55 0.75 rock
    R 9 3.6 o=9 B 0 0 0 0.45 1.3 0.35 basalt ry=20
    B 1.2 0 3 2.2 0.5 0.8 rock ry=40; B -5.6 0 1.8 1.9 0.5 0.8 rock ry=70; B 0 0 -0.4 1.7 0.35 0.7 rock`,
  londoneye: `ground slabs
    B 0 0 1.2 13 0.06 3 water
    t 0 8 0.2 6.4 0.11 white rx=0 seg=48; t 0 8 -0.2 6.4 0.11 white rx=0 seg=48; t 0 8 0 5.9 0.07 white rx=0 seg=48
    I 0 8 -1.2 0 8 0.7 0.32 steel
    R 1 0 X I 0 8 0 6.4 8 0 0.02 steel
    I 0 8 0 0 14.4 0 0.02 steel; I 0 8 0 0 1.6 0 0.02 steel
    X I 0 8 0 4.52 12.52 0 0.02 steel; X I 0 8 0 4.52 3.48 0 0.02 steel; X I 0 8 0 2.45 13.9 0 0.02 steel; X I 0 8 0 2.45 2.1 0 0.02 steel; X I 0 8 0 5.9 10.45 0 0.02 steel; X I 0 8 0 5.9 5.55 0 0.02 steel
    s 0 14.9 0 0.42 glass sx=1.3; s 0 1.1 0 0.42 glass sx=1.3
    X s 6.9 8 0 0.42 glass sx=1.3; X s 4.88 12.88 0 0.42 glass sx=1.3; X s 4.88 3.12 0 0.42 glass sx=1.3
    X s 2.65 14.4 0 0.42 glass sx=1.3; X s 2.65 1.6 0 0.42 glass sx=1.3; X s 6.4 10.65 0 0.42 glass sx=1.3; X s 6.4 5.35 0 0.42 glass sx=1.3
    X I 3.2 0 -3.4 0 8 -1.1 0.2 white; J 0 8 -1.2 0 0 -6 0.3 0.06 steel
    B 0 0 -1 5 0.9 1.6 white cor=0.08; W 0 0.1 -0.18 4.6 0.7 8 1 white`,
  parthenon: `ground earth
    M 0 0 0 7.2 1.5 limestone foot=lawn flat=1 rough=0.6 seed=4
    B 0 1.3 0 10.4 0.22 5.8 marble; B 0 1.52 0 10 0.22 5.4 marble; B 0 1.74 0 9.6 0.22 5 marble
    L 8 1.26 0 0 V -4.41 1.96 2.1 0.36 4 marble; L 8 1.26 0 0 V -4.41 1.96 -2.1 0.36 4 marble
    X L 2 0 0 1.4 V -4.41 1.96 -0.7 0.36 4 marble
    B 0 1.96 0 6.6 3.7 2.4 pale; N 0 1.96 1.22 1.1 2.4 marble sq=1
    B 0 5.96 0 9.7 0.45 5.1 marble; B 0 6.4 0 9.6 0.5 5 cream; L 17 0.57 0 0 B -4.56 6.44 2.5 0.2 0.42 0.08 marble; B 0 6.9 0 10.1 0.18 5.5 marble
    X B -4.7 7.05 0 0.6 0.01 5.5 marble; X P -3.4 7.05 0 3 0.7 5.2 marble r=0.1; P 0 7.05 -0.6 5 0.95 3 marble r=1
    B 4.4 1.3 4 0.8 0.5 0.6 marble ry=20; C -4.8 1.3 3.9 0.35 0.35 0.7 marble; C -5.5 1.2 3.2 0.35 0.35 1 marble rz=80`,
  santorini: `ground none
    M 0 0 -1.2 7 3.5 redrock rough=0.6 flat=0.92 seed=6 foot=limestone; M 0 0 1.2 6.4 1.7 redrock rough=0.6 flat=1 seed=9 foot=limestone; B 0 0 5.6 12.6 0.05 2.2 lagoon
    B -3 1.4 2.6 2.4 1.9 2 white cor=0.05; B 0 0.9 3.6 2.2 1.8 1.8 white; B 2.9 1.4 2.6 2.4 1.7 2 white; B -1.2 2.7 1.4 2.4 2 1.9 white; B 1.7 2.8 1.2 2.2 1.8 1.8 white
    B -4.2 3.2 0 2 1.7 1.8 white; B 4 3.4 -0.2 2 1.6 1.8 white; B 0.2 4.1 -0.8 3 2.3 2.4 white cor=0.06
    C 0.2 6.4 -0.8 1.1 1.1 0.5 white; D 0.2 6.9 -0.8 1.12 #2f5f9e sy=0.95 surf=plaster; C 0.2 7.9 -0.8 0.1 0.1 0.35 white; B 0.2 8.2 -0.8 0.07 0.5 0.07 white; B 0.2 8.4 -0.8 0.3 0.07 0.07 white
    D -3 3.3 2.6 0.85 #2f5f9e surf=plaster; D 4 5 -0.2 0.72 #2f5f9e surf=plaster
    A -1.6 4.7 0.5 1.6 2.1 0.3 white n=2 o=0.45 oh=0.9 oy=0.9
    N -3 1.4 3.62 0.5 1.1 white in=#2f5f9e; N 0 0.9 4.52 0.5 1.1 white in=#2f5f9e; N 2.9 1.4 3.62 0.5 1.1 white in=#2f5f9e; N 1.7 2.8 2.12 0.45 1 white in=#2f5f9e; N 0.2 4.1 0.42 0.6 1.4 white in=#2f5f9e
    W -1.2 3.2 2.37 2 0.9 3 1 white arch=1; W 0 1.6 4.52 1.9 0.6 3 1 white
    L 8 0.28 0.24 -0.28 B -5.2 0.3 4.6 0.9 0.24 0.5 white`,
  stbasil: `C 0 0 0 5.4 5.5 0.9 white seg=8; C 0 0.9 0 5 5 0.25 brick seg=8
    R 16 4.7 A 0 0.1 0 1.7 1.7 0.3 brick o=0.9 oh=1.2
    B 0 1.1 0 3.6 4.4 3.6 brick cor=0.14; Q 0 1.8 0 3 3 3.6 3 2 3 white arch=1
    C 0 5.5 0 1.3 1.5 1.7 brick seg=8; R 8 1.4 N 0 5.7 0 0.4 1 white
    K 0 7.2 0 1.45 4.8 brick seg=8; O 0 11.8 0 gold 0.3:0 0.62:0.5 0.6:0.8 0.28:1.35 0.05:2 seg=14; B 0 13.8 0 0.07 0.9 0.07 gold; B 0 14.3 0 0.4 0.07 0.07 gold
    R 4 3.4 o=45 C 0 1 0 0.95 1.05 4.2 brick seg=8; R 4 3.4 o=45 C 0 5.1 0 1.1 0.95 0.3 white seg=8
    R 4 4.36 o=45 N 0 2.6 0 0.4 1.6 white
    R 4 3 C 0 1 0 0.8 0.9 5.4 brick seg=8; R 4 3 C 0 6.3 0 0.95 0.8 0.3 white seg=8
    O 2.4 5.4 2.4 #3f7a58 0.6:0 1.2:0.8 1.18:1.2 0.6:2 0.06:3 seg=18; O -2.4 5.4 2.4 #b5452f 0.6:0 1.2:0.8 1.18:1.2 0.6:2 0.06:3 seg=18; O 2.4 5.4 -2.4 #d8a436 0.6:0 1.2:0.8 1.18:1.2 0.6:2 0.06:3 seg=18; O -2.4 5.4 -2.4 #3e63a0 0.6:0 1.2:0.8 1.18:1.2 0.6:2 0.06:3 seg=18
    O 3 6.6 0 #3e63a0 0.5:0 1:0.7 0.98:1 0.5:1.7 0.05:2.6 seg=18; O -3 6.6 0 #d3b25a 0.5:0 1:0.7 0.98:1 0.5:1.7 0.05:2.6 seg=18; O 0 6.6 3 #4a8a63 0.5:0 1:0.7 0.98:1 0.5:1.7 0.05:2.6 seg=18; O 0 6.6 -3 #b5452f 0.5:0 1:0.7 0.98:1 0.5:1.7 0.05:2.6 seg=18
    Y B 2.4 8.3 2.4 0.06 0.7 0.06 gold; X B 3 9.1 0 0.06 0.7 0.06 gold; B 0 9.1 3 0.06 0.7 0.06 gold
    t 2.4 6.4 2.4 1.2 0.07 white; t -2.4 6.4 2.4 1.2 0.07 white; t 0 7.45 3 1 0.07 white; X t 3 7.45 0 1 0.07 white`,
  hagiasophia: `B 0 0 0 9 3.6 8 #c08a72 cor=0.16; Q 0 0.5 0 8.6 2.8 8 7 2 6 pale arch=1
    B 0 3.6 0 6.6 2.6 6 #c08a72 cor=0.14; X D 0 3.4 3 2.4 grey; D 0 3.4 -3 2.4 grey
    X B -3.6 0 3.2 1.5 5.2 2.4 #b57d66 cor=0.1; X B -3.6 0 -3.2 1.5 5.2 2.4 #b57d66
    W 0 4.1 3.02 5.6 1.8 5 2 pale arch=1
    C 0 6.2 0 2.75 2.85 0.9 cream seg=32; R 20 2.82 N 0 6.3 0 0.34 0.7 pale; D 0 7.1 0 2.75 grey sy=0.72; C 0 9 0 0.05 0.12 0.9 gold; t 0 9.9 0 0.14 0.04 gold rx=0
    Y C 5.4 0 4.6 0.42 0.55 9 cream; Y C 5.4 7.6 4.6 0.66 0.44 0.4 cream; Y C 5.4 9 4.6 0.3 0.34 1.4 cream; Y K 5.4 10.4 4.6 0.4 2.4 slate; Y s 5.4 12.9 4.6 0.09 gold
    Y t 5.4 8.05 4.6 0.62 0.05 cream`,
  atomium: `C 0 0 0 3 3.1 0.4 concrete; C 0 0.3 0 1.4 1.5 0.7 glass
    I 0 1 0 0 14 0 0.3 steel
    s 0 1.9 0 1.25 steel; s 0 8 0 1.35 steel; s 0 14.4 0 1.25 steel
    R 3 3.7 s 0 5.9 0 1.2 steel; R 3 3.7 o=60 s 0 10.2 0 1.2 steel
    I 0 1.9 0 3.7 5.9 0 0.2 steel; I 0 1.9 0 -1.85 5.9 3.2 0.2 steel; I 0 1.9 0 -1.85 5.9 -3.2 0.2 steel
    I 0 14.4 0 -3.7 10.2 0 0.2 steel; I 0 14.4 0 1.85 10.2 3.2 0.2 steel; I 0 14.4 0 1.85 10.2 -3.2 0.2 steel
    I 3.7 5.9 0 1.85 10.2 3.2 0.2 steel; I 3.7 5.9 0 1.85 10.2 -3.2 0.2 steel; I -1.85 5.9 3.2 1.85 10.2 3.2 0.2 steel; I -1.85 5.9 3.2 -3.7 10.2 0 0.2 steel; I -1.85 5.9 -3.2 1.85 10.2 -3.2 0.2 steel; I -1.85 5.9 -3.2 -3.7 10.2 0 0.2 steel
    t 0 8 0 1.36 0.04 black; t 0 14.4 0 1.26 0.05 glass; t 0 1.9 0 1.26 0.04 black
    R 3 4.4 o=20 I 0 0 0 0 5 -0.7 0.12 steel`,
  kinderdijk: `ground none
    C 0 0 0 6.4 6.4 0.05 lawn; B 0 0 4.4 12.4 0.09 1.7 water; X B 0 0 3.4 12.4 0.16 0.2 #6d7a3a surf=leaf
    O -2.6 0 0 brick 1.75:0 1.55:1.6 1.45:2.2 seg=8; O -2.6 2.2 0 thatch 1.5:0 1.05:3.6 1:3.9 seg=8; t -2.6 2.25 0 1.75 0.1 white
    D -2.6 6 0 1.05 thatch sy=1; I -2.6 6.5 0 -2.6 6.5 1.6 0.13 darkwood
    N -2.6 0 1.68 0.7 1.4 white in=#3f6b4c; W -2.6 2.7 1.4 1.4 1.2 2 1 white
    sails -2.6 6.5 1.6 3.7 rz=40
    O 3.4 0 -2.4 brick 1.3:0 1.15:1.4 1.1:1.8 seg=8; O 3.4 1.8 -2.4 thatch 1.12:0 0.8:2.8 seg=8; D 3.4 4.6 -2.4 0.8 thatch
    I 3.4 5 -2.4 3.4 5 -1.1 0.1 darkwood; sails 3.4 5 -1.05 2.6 rz=12
    B 1.2 0 -0.6 1.8 1.2 1.3 brick; G 1.2 1.2 -0.6 2 1 1.6 redtile; W 1.2 0.3 0.08 1.6 0.7 3 1 white
    L 14 0.9 0 0 K -5.8 0 3.3 0.05 0.6 #8a9348 seg=4`,
  trevi: `B 0 0 -3.6 11.4 7 2.2 pale cor=0.18; W 0 1 -2.48 10.8 5.6 9 3 marble tall=0.55
    X V -1.7 1.2 -2.2 0.28 4.6 marble; X V -3.2 1.2 -2.2 0.28 4.6 marble; B 0 5.8 -2.2 7.2 0.5 0.9 marble cor=0.1; B 0 6.9 -2.8 4.4 1.3 1.2 marble cor=0.14
    A 0 1 -2.2 3 4.7 0.8 marble o=1.9 oh=4; N 0 1.2 -2.44 1.8 3.6 marble in=grey; E 0 1.5 -1.6 2.7 statue
    X N -2.45 2 -2.4 0.8 2 marble in=grey; X E -2.45 2 -2.1 1.7 statue; L 4 1.3 0 0 E -1.95 8.2 -2.7 1.2 statue
    M 0 0 -0.9 4.6 1.7 limestone rough=0.9 seed=5 sharp=0.7
    X B -1.6 1 0.4 0.4 0.7 1.1 statue; X s -1.6 1.9 0.9 0.24 statue sz=1.6; X I -1.6 1.4 0.7 -1.6 1.9 0.9 0.16 statue; X E -2.6 0.8 0.1 1.5 statue
    C 0 0 1.4 4.7 4.8 0.55 marble open seg=32; t 0 0.55 1.4 4.75 0.16 marble; C 0 0.1 1.4 4.6 4.6 0.3 lagoon
    B 0 0.7 0.3 2.4 0.9 0.1 falls rx=-20; X B -2.4 0.4 0.9 1 0.6 0.1 falls rx=-20; C 0 0 1.4 5.4 5.5 0.14 marble`,
  stpeters: `B 0 0 -1.4 9.6 4.2 5 pale cor=0.18; L 8 1.22 0 0 V -4.27 0.5 1.2 0.3 3.4 marble; W 0 0.6 1.12 8.6 3 7 2 marble
    B 0 4 -0.2 9.9 0.55 3 marble cor=0.12; L 13 0.77 0 0 E -4.62 5.1 1.2 0.95 statue; P 0 4.55 0.5 4 0.9 1.6 marble r=0.1
    C 0 4.2 -1.8 2.3 2.4 2 pale seg=32; R 16 2.4 V 0 4.4 -1.8 0.12 1.6 marble; R 16 2.38 o=11 N 0 4.6 -1.8 0.34 1.1 marble; C 0 6.1 -1.8 2.55 2.55 0.25 marble seg=32
    D 0 6.35 -1.8 2.3 grey sy=1.15; R 16 0.02 t 0 6.35 -1.8 2.31 0.06 cream rx=0 arc=180 sy=1.15
    C 0 8.9 -1.8 0.5 0.6 0.8 marble; K 0 9.7 -1.8 0.55 0.7 grey; s 0 10.5 -1.8 0.16 gold; B 0 10.6 -1.8 0.06 0.6 0.06 gold; B 0 10.9 -1.8 0.3 0.06 0.06 gold
    X D -3.2 4.5 -1.6 0.9 grey
    X L 6 -0.25 0 0.75 V -5.1 0 1.6 0.18 2 marble; X L 6 -0.25 0 0.75 V -5.7 0 1.6 0.18 2 marble; X B -6 2 3.4 0.95 0.35 4.6 marble ry=-18; X L 5 -0.25 0 0.9 E -5.5 2.35 1.7 0.7 statue
    B 0 0 3.6 0.8 0.8 0.8 pale cor=0.08; P 0 0.8 3.6 0.5 4 0.5 redstone t=0.6; P 0 4.8 3.6 0.3 0.4 0.3 gold`,
  rialto: `ground none
    B 0 0 0 5.6 0.06 12.6 water
    A 0 0 0.1 12 3.6 2.7 marble o=6.2 oh=2.9; X P -4.6 0 0.1 3 3.6 3 marble r=0.3
    X L 6 0.52 0.33 0 B -4.6 1.9 1.5 0.5 1.3 0.16 marble; X L 6 0.52 0.33 0 B -4.6 1.9 -1.3 0.5 1.3 0.16 marble
    X B -2.55 2.7 0.1 4.9 1.6 1.9 marble rz=30; X B -2.55 3.95 0.1 5 0.2 2.3 grey rz=30 surf=roof
    X L 5 0.92 0.55 0 N -4.3 2 1.08 0.55 1 pale
    A 0 4.2 0.1 1.7 2.1 2.3 marble o=1 oh=1.6; G 0 6.3 0.1 2.6 0.8 2 marble ry=90 surf=stone
    X B -5.2 0 -4.4 2 4.6 3.4 #b8694c cor=0.1; X W -4.18 0.8 -4.4 3 3.4 3 3 white arch=1 ry=90; X P -5.2 4.6 -4.4 2.2 0.8 3.6 redtile
    X B -5.2 0 4.6 2 3.6 2.6 #d1a063 cor=0.1; X W -4.18 0.6 4.6 2.4 2.7 3 2 white arch=1 ry=90; X P -5.2 3.6 4.6 2.2 0.7 2.8 redtile
    s -0.8 0.2 3.8 0.3 black sz=5 sy=0.7; I -0.8 0.3 5 -0.8 0.9 5.4 0.05 black; s 1.1 0.2 -3 0.3 black sz=5 sy=0.7
    X L 3 0.3 0 0.9 C -3.4 0 3.2 0.06 0.07 1.7 #b5452f`,
  cologne: `X B -1.9 0 1.6 2.6 8 2.6 grey cor=0.12; X Q -1.9 1 1.6 2.3 6.6 2.6 2 3 2 pale point=1 tall=0.85; X C -1.9 8 1.6 1 1.2 3 grey seg=8
    X R 8 1.12 N -1.9 8.4 1.6 0.4 2.2 pale point=1; X K -1.9 11 1.6 1.05 6.6 grey seg=8; X L 5 0 0.8 0 R 8 0.55 s -1.9 12 1.6 0.1 pale; X s -1.9 17.7 1.6 0.18 pale
    X R 4 1.65 o=45 B -1.9 0 1.6 0.5 8.6 0.5 darkstone; X R 4 1.65 o=45 K -1.9 8.6 1.6 0.32 2.2 grey seg=4
    B 0 0 1.5 1.5 7 2 grey; N 0 0 2.55 1.1 2.6 pale point=1; X N -1.9 0 2.95 0.9 2 pale point=1; N 0 3.2 2.53 1 3 pale point=1 in=pane; G 0 7 1.5 2.1 1.6 1.6 grey ry=90
    B 0 0 -3 2.8 7.4 7 grey cor=0.1; G 0 7.4 -3 7.2 2.2 3 slate ry=90; X W 1.42 3.2 -3 6.4 3.6 6 1 pale point=1 ry=90 tall=0.9
    X B -2.4 0 -3 1.8 3.4 6.8 grey; X L 6 0 0 -1.15 B -3.5 0 -0.1 0.35 4.8 0.45 darkstone; X L 6 0 0 -1.15 K -3.5 4.8 -0.1 0.24 1 grey seg=4; X L 6 0 0 -1.15 I -3.4 4.4 -0.1 -1.4 6.4 -0.1 0.09 grey
    K 0 9.2 -3 0.3 3.8 slate seg=8`,
  edinburgh: `ground none
    M 0 0 0 7.2 5.4 basalt foot=lawn flat=0.8 rough=1.1 seed=11
    C 0 4.7 0.4 4.7 4.8 0.9 grey open seg=14; R 28 4.72 B 0 5.6 0.4 0.55 0.3 0.24 grey
    B -1.2 4.8 -1.2 4.6 3.4 2.4 ashlar cor=0.1; G -1.2 8.2 -1.2 4.8 1.4 2.6 slate; W -1.2 5.4 0.02 4.2 2.4 6 3 pale
    B 2.2 4.8 -0.6 2.4 4.4 2.6 ashlar cor=0.1; Q 2.2 5.4 -0.6 2.1 3.2 2.6 3 3 3 pale; L 5 0.55 0 0 B 1.1 9.2 0.6 0.3 0.35 0.2 ashlar; P 2.2 9.2 -0.6 1.6 0.9 1.8 slate
    B -3.4 4.8 0.6 1.6 5.2 1.6 ashlar cor=0.08; Q -3.4 6.6 0.6 1.3 2.6 1.6 1 2 1 pale; P -3.4 10 0.6 1.7 1.2 1.7 slate
    C 0.6 4.8 2.8 1.6 1.7 2.2 grey seg=20; R 12 1.55 B 0.6 7 2.8 0.4 0.3 0.24 grey; N 0.6 4.8 4.42 0.8 1.4 pale
    C 2.2 9.8 -0.6 0.03 0.04 2 steel; B 2.7 11.2 -0.6 0.95 0.6 0.03 #2f5fa0 surf=paint`,
  matterhorn: `ground none
    M 0 0 -0.3 6.9 12.6 rock snow=0.62 foot=lawn rough=0.85 seed=21 sharp=1.55
    B -4.6 0 4.6 1.5 0.9 1.2 wood; G -4.6 0.9 4.6 1.9 0.8 1.8 darkwood; W -4.6 0.2 5.22 1.3 0.6 2 1 white
    B 4.4 0 4.6 1.3 0.8 1.1 wood; G 4.4 0.8 4.6 1.7 0.7 1.6 darkwood; W 4.4 0.2 5.17 1.1 0.5 2 1 white
    T -6.4 3.4 0.6 pine; T 6.2 3.2 0.7 pine; T -2.6 6 0.45 pine; T 2.4 6.1 0.5 pine; T -6.8 -2 0.8 pine; T 6.8 -2 0.8 pine`,
  alhambra: `ground none
    M 0 0 -0.5 7 2.6 redrock foot=jungle flat=0.8 rough=0.5 seed=2
    B 0 2.2 -0.6 10.6 2.6 0.8 redstone; L 16 0.68 0 0 B -5.1 4.8 -0.4 0.4 0.4 0.3 redstone
    B -3.9 2.2 0 2.4 5.6 2.4 redstone cor=0.08; Q -3.9 5.4 0 2.1 1.6 2.4 2 1 2 pale arch=1
    L 4 0.62 0 0 B -4.83 7.8 1.05 0.36 0.42 0.3 redstone; L 4 0.62 0 0 B -4.83 7.8 -1.05 0.36 0.42 0.3 redstone
    B 0.4 2.2 0.2 3.2 6.8 3 redstone cor=0.08; Q 0.4 5.6 0.2 2.7 2 3 3 1 3 pale arch=1; L 5 0.68 0 0 B -0.96 9 1.55 0.4 0.42 0.3 redstone; L 5 0.68 0 0 B -0.96 9 -1.15 0.4 0.42 0.3 redstone
    N 0.4 2.2 1.72 1 2 pale; B 4 2.2 0 2.6 3.8 2.4 ochre cor=0.08; P 4 6 0 2.9 1 2.7 redtile; W 4 2.6 1.22 2.2 1.8 3 1 marble arch=1 tall=0.85
    B 0 2 3.2 4.4 0.25 1.3 marble; B 0 2.12 3.2 4 0.16 0.9 lagoon; X L 4 0 0 0 V -2.5 2.2 2.4 0.08 1.2 marble
    T -5.8 3 0.6 pine; T -2.2 5 0.42 pine; T 2.6 5 0.42 pine; T 6 3 0.6 pine; T 5 -4.6 0.9 broad`,
  belem: `ground none
    C 0 0 0 6.4 6.4 0.06 water; M 0 0 0 5.4 0.7 limestone rough=0.8 flat=1 seed=3
    B 0 0.4 1.4 5 2.6 4.6 pale cor=0.12; Q 0 1 1.4 4.6 1.2 4.6 4 1 4 marble arch=1; L 7 0.76 0 0 B -2.28 3 3.6 0.5 0.6 0.18 pale; X L 6 0 0 0.76 B -2.42 3 -0.3 0.18 0.6 0.5 pale
    B 0 0.4 -1.6 3.6 8 3.2 pale cor=0.12; Q 0 3.6 -1.6 3 4 3.2 3 2 3 marble arch=1 tall=0.75; B 0 5 0.2 2.8 0.2 0.8 marble; L 6 0.5 0 0 V -1.25 5.2 0.5 0.06 1 marble; B 0 6.2 0.2 3 0.2 0.8 marble
    L 6 0.62 0 0 B -1.55 8.4 -0.1 0.42 0.55 0.18 pale; B 0 8.4 -1.7 2.4 1.9 2.1 pale cor=0.1; Q 0 8.7 -1.7 2 1.1 2.1 2 1 2 marble arch=1; L 5 0.55 0 0 B -1.1 10.3 -0.75 0.36 0.4 0.16 pale
    X C -2.4 2.2 3.6 0.42 0.3 1.3 pale; X D -2.4 3.5 3.6 0.46 pale; X C -2.4 2.2 -0.7 0.42 0.3 1.3 pale; X D -2.4 3.5 -0.7 0.46 pale
    X C -1.75 7.2 -0.1 0.38 0.25 1.4 pale; X D -1.75 8.6 -0.1 0.42 pale; X C -1.75 7.2 -3.1 0.38 0.25 1.4 pale; X D -1.75 8.6 -3.1 0.42 pale
    B 0 0.4 4.4 1.2 0.3 1.8 wood; N 0 0.5 3.74 0.8 1.4 marble`,
  hallgrimskirkja: `B 0 0 1 2.3 14 2 concrete; B 0 14 1 1.7 1 1.5 concrete; P 0 15 1 1.7 3.2 1.5 concrete surf=stone; B 0 18.1 1 0.08 0.8 0.08 steel; B 0 18.5 1 0.45 0.08 0.08 steel
    W 0 4 2.02 1.2 9 2 5 concrete point=1 tall=0.8; N 0 0 2.02 1.2 2.6 concrete point=1; Q 0 13 1 1.9 1 2 2 1 2 concrete point=1
    X B -1.42 0 1.1 0.48 11.5 1.7 concrete; X B -1.92 0 1.1 0.48 9.6 1.6 concrete; X B -2.42 0 1.05 0.48 7.9 1.5 concrete; X B -2.92 0 1 0.48 6.3 1.4 concrete; X B -3.42 0 0.95 0.48 4.9 1.3 concrete; X B -3.92 0 0.9 0.48 3.7 1.2 concrete; X B -4.42 0 0.85 0.48 2.7 1.1 concrete; X B -4.92 0 0.8 0.48 1.9 1 concrete
    X L 7 -0.5 0 0 I -1.66 0 1.98 -1.66 1.9 1.98 0.05 concrete
    B 0 0 -2.6 3.8 5 5.2 white cor=0.08; G 0 5 -2.6 5.4 2.2 4 slate ry=90; X W 1.92 0.8 -2.6 4.8 3.6 5 1 concrete point=1 ry=90 tall=0.9
    E 0 1 4.6 2 bronze; B 0 0 4.6 1.2 1 1.2 granite`,
};
