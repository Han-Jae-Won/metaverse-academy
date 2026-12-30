/** Shape scripts (components/scene/shapeKit.ts) for the places of Asia. */
export const ASIA_SHAPES: Record<string, string> = {
  namsan: `ground none
    M 0 0 0 7 3.4 rock foot=jungle rough=0.7 seed=2 flat=0.35
    C 0 2.9 0 2.3 2.5 0.4 concrete; C 0 3.2 0 1.7 1.8 1 glass; C 0 4.2 0 2 2 0.2 white; O 0 4.3 0 concrete 0.85:0 0.6:1 0.52:4 0.5:7.4 0.9:8.2
    O 0 12.4 0 white 0.9:0 1.75:0.5 1.85:0.75; C 0 13.1 0 1.75 1.75 0.6 glass; C 0 13.7 0 1.95 1.95 0.16 white; C 0 13.85 0 1.55 1.6 0.55 glass; C 0 14.4 0 1.7 1.7 0.14 white; O 0 14.5 0 white 1.4:0 0.7:0.5 0.5:0.6
    C 0 15 0 0.32 0.4 1 steel; Z 0 16 0 0.28 0.16 1.6 3 0.05 signal; Z 0 17.6 0 0.16 0.08 1.6 3 0.04 white; C 0 19.2 0 0.03 0.05 1.4 signal
    B 3.4 1.9 2.4 1.7 0.9 1.3 white cor=0.05 ry=-30; H 3.4 2.9 2.4 2.5 0.7 2 tile ry=-30 up=0.2; J 5.6 0.4 3.4 1.2 3.6 1 0.2 0.03 black; B 4.3 1.35 2.7 0.4 0.4 0.3 signal
    T -4 3.6 0.6 broad; T -5.6 0.6 0.7 autumn; T 3.4 -4 0.8 broad; T -3.4 -4.2 0.8 pine; T 0.6 5.6 0.55 autumn; T 5.4 -0.6 0.6 pine`,
  greatwall: `ground none
    M -3 0 0 5.4 3.2 rock foot=jungle rough=0.7 seed=3 flat=0.2; M 3.4 0 -0.8 5 4.6 rock foot=jungle rough=0.8 seed=7; M 0.4 0 1 5.6 1.8 rock foot=lawn rough=0.5 seed=5 flat=0.5
    B -5.4 1 0.4 2.7 2.4 1.5 grey rz=9; B -2.9 1.6 0.5 2.7 2.2 1.5 grey rz=4; B 0 1.4 0.6 2.6 2.4 1.5 grey; B 2.2 2 0.4 2.6 2.6 1.5 grey rz=16; B 4.4 3.2 -0.1 2.6 2.4 1.5 grey rz=22
    L 6 0.45 0.07 0 B -6.5 3.3 1.05 0.26 0.32 0.2 grey; L 6 0.45 0.03 0 B -4 3.75 1.18 0.26 0.32 0.2 grey; L 6 0.45 0.13 0 B 1.1 4.35 1.1 0.26 0.32 0.2 grey; L 6 0.42 0.17 0 B 3.3 5.2 0.55 0.26 0.32 0.2 grey
    B -1.4 1.3 0.6 2.4 4.6 2.3 grey cor=0.08; A -1.4 4 1.8 2.2 1.3 0.12 grey n=3 o=0.42 oh=0.85; L 5 0.5 0 0 B -2.4 5.9 1.68 0.3 0.4 0.2 grey; L 5 0.5 0 0 B -2.4 5.9 -0.48 0.3 0.4 0.2 grey; B -1.4 5.9 0.6 1.3 0.8 1.1 grey; H -1.4 6.8 0.6 2 0.6 1.7 tile up=0.15
    M 5.2 0 -0.8 3 5.6 rock foot=jungle rough=0.7 seed=11 flat=0.4; B 5.6 2.6 -0.6 2 5.2 2 grey cor=0.08; A 5.6 6 0.45 1.9 1.2 0.12 grey n=3 o=0.36 oh=0.8; L 4 0.5 0 0 B 4.85 7.8 0.32 0.3 0.4 0.2 grey
    T -4.6 4 0.6 pine; T 2.6 4.4 0.6 autumn; T 4.8 3.6 0.6 pine; T -1.2 5 0.5 autumn; T -6 -3.4 0.8 pine; T 0.2 -4.6 0.9 autumn`,
  taj: `B 0 0 -0.6 11.4 0.9 9.4 marble cor=0.12; W 0 0 4.12 11 0.75 14 1 white arch=1 tall=0.75 pane=grey
    B 0 0.9 -0.8 6.2 4.6 6.2 marble cor=0.12
    X B -2.62 0.9 1.82 1.5 4.6 1.5 marble ry=45; X B -2.62 0.9 -3.42 1.5 4.6 1.5 marble ry=45
    B 0 0.9 2.35 2.6 5.3 0.4 marble cor=0.06; N 0 1 2.56 1.7 4.2 cream point=1 in=#8f8a84; N 0 1 2.68 0.7 1.8 marble point=1
    X W -2.1 1.1 2.33 1.1 4.2 1 2 cream point=1 tall=0.86 fill=0.75 pane=#8f8a84; W 3.12 1.1 -0.8 5.4 4.2 3 2 cream point=1 ry=90 tall=0.86 pane=#8f8a84; W -3.12 1.1 -0.8 5.4 4.2 3 2 cream point=1 ry=-90 tall=0.86 pane=#8f8a84
    X C -2.55 5.5 2.4 0.09 0.11 0.9 marble; X K -0.95 6.2 2.45 0.1 0.7 marble
    O 0 5.5 -0.8 marble 1.75:0 1.72:1 1.95:1.5 2.1:2.2 1.95:3 1.5:3.8 0.85:4.5 0.3:5 0.12:5.4 seg=32; O 0 10.8 -0.8 gold 0.2:0 0.24:0.15 0.06:0.35 0.14:0.55 0.03:0.8 0.02:1.3 seg=10; t 0 6.6 -0.8 1.78 0.07 cream
    X R 6 0.52 V -1.95 5.5 0.9 0.06 0.9 marble; X C -1.95 6.4 0.9 0.68 0.68 0.1 marble; X O -1.95 6.5 0.9 marble 0.56:0 0.62:0.35 0.4:0.85 0.05:1.15 seg=16; X R 6 0.52 V -1.95 5.5 -2.5 0.06 0.9 marble; X C -1.95 6.4 -2.5 0.68 0.68 0.1 marble; X O -1.95 6.5 -2.5 marble 0.56:0 0.62:0.35 0.4:0.85 0.05:1.15 seg=16
    X C -5.1 0.9 3.5 0.3 0.42 7.4 marble; X C -5.1 0.9 -4.7 0.3 0.42 7.4 marble; X L 3 0 2.4 0 C -5.1 3.2 3.5 0.55 0.36 0.24 marble; X L 3 0 2.4 0 C -5.1 3.2 -4.7 0.55 0.36 0.24 marble
    X R 6 0.32 V -5.1 8.2 3.5 0.04 0.7 marble; X O -5.1 8.9 3.5 marble 0.5:0 0.42:0.1 0.42:0.35 0.05:0.8 seg=14; X R 6 0.32 V -5.1 8.2 -4.7 0.04 0.7 marble; X O -5.1 8.9 -4.7 marble 0.5:0 0.42:0.1 0.42:0.35 0.05:0.8 seg=14
    T -4.4 5.6 0.34 pine; T 4.4 5.6 0.34 pine; T -2.9 6.2 0.32 pine; T 2.9 6.2 0.32 pine`,
  fuji: `ground none
    M 0 0 -0.6 7.6 11.4 #59606e surf=rock snow=0.42 foot=jungle rough=0.32 seed=4 sharp=1.4 crop=0.9
    B 0 0 5.4 11.6 0.05 2 water
    B -2.7 0 4 1.5 1.3 1.4 lacquer; H -2.7 1.4 4 2.6 0.7 2.4 tile up=0.2; B -2.7 1.9 4 1.1 0.9 1 white; H -2.7 2.9 4 2 0.6 1.9 tile up=0.2; B -2.7 3.3 4 0.8 0.8 0.75 lacquer; H -2.7 4.2 4 1.6 0.8 1.5 tile up=0.2; C -2.7 4.9 4 0.03 0.05 1 gold
    T -5 3.8 0.6 blossom; T 3.4 4 0.65 blossom; T 5.4 3.4 0.75 blossom; T -4.2 5.4 0.4 blossom; T 1.6 3.6 0.45 blossom`,
  angkor: `ground none
    B 0 0 4.6 12.4 0.08 2.6 water; B 0 0.05 4.6 1.6 0.35 2.8 grey; X L 6 0 0 0.45 B -0.85 0.4 3.4 0.1 0.35 0.1 grey
    B 0 0 -1.2 11 0.9 7.6 #a3947a surf=block cor=0.14; B 0 0.9 -1.2 8.6 1.4 6 #a3947a surf=block cor=0.12; W 0 1 1.82 8.2 1.1 11 1 grey tall=0.8; B 0 2.3 -1.2 5.4 1.8 4.4 #a3947a surf=block cor=0.12; W 0 2.5 1.02 5 1.2 7 1 grey
    B 0 0 2.7 3 2.6 1.6 #a3947a surf=block cor=0.1; G 0 2.6 2.7 2 1.1 3.2 #8b8375 surf=block ry=90; N 0 0.4 3.5 0.8 1.7 grey sq=1; X G -3 0.9 2.5 3.6 0.7 1.3 grey
    L 12 0 0.19 -0.12 B 0 0.9 2.4 1.2 0.2 0.2 grey
    O 0 4 -1.2 #a3947a surf=block 1.35:0 1.3:1.1 1.42:1.2 1.2:2 1.3:2.1 1.05:3 1.12:3.1 0.8:4 0.85:4.1 0.5:4.9 0.2:5.6 0.05:6.2 seg=12; R 8 1.2 K 0 5.1 -1.2 0.16 0.6 #a3947a surf=block seg=5; R 8 1.05 K 0 6 -1.2 0.15 0.55 #a3947a surf=block seg=5; R 4 1.32 N 0 4 -1.2 0.5 1 grey sq=1
    X O -2.7 2.9 0.6 #a3947a surf=block 0.95:0 0.92:0.8 1:0.9 0.82:1.5 0.88:1.6 0.65:2.2 0.7:2.3 0.4:2.9 0.05:3.8 seg=12; X O -2.7 2.9 -3 #a3947a surf=block 0.95:0 0.92:0.8 1:0.9 0.82:1.5 0.88:1.6 0.65:2.2 0.7:2.3 0.4:2.9 0.05:3.8 seg=12
    X R 8 0.85 K -2.7 3.8 0.6 0.12 0.45 #a3947a surf=block seg=5; X R 8 0.7 K -2.7 4.5 0.6 0.11 0.4 #a3947a surf=block seg=5
    T -5.9 2.2 0.75 palm; T 5.9 2.2 0.75 palm; T -6.2 -5 1 broad; T 6.2 -5 1 broad`,
  petronas: `B 0 0 0 9 1.6 5 glass; B 0 1.6 0 9.3 0.14 5.3 steel
    X C -2.5 1.6 0 1.55 1.6 9.4 glass seg=16; X R 8 1.5 C -2.5 1.6 0 0.42 0.42 9.2 glass seg=8; X L 12 0 0.78 0 t -2.5 2 0 1.72 0.055 steel seg=24
    X C -2.5 11 0 1.3 1.32 2.8 glass seg=16; X R 8 1.22 C -2.5 11 0 0.32 0.32 2.6 glass seg=8; X L 4 0 0.7 0 t -2.5 11.3 0 1.44 0.05 steel seg=24
    X C -2.5 13.8 0 1 1.02 2 glass seg=16; X R 8 0.95 C -2.5 13.8 0 0.22 0.22 1.8 glass seg=8; X C -2.5 15.8 0 0.7 0.75 1.2 glass seg=16; X t -2.5 15.8 0 1 0.06 steel; X t -2.5 17 0 0.7 0.05 steel
    X O -2.5 17 0 steel 0.55:0 0.4:0.5 0.22:0.9 0.08:1.4 0.04:3.6 seg=12; X s -2.5 18.6 0 0.15 steel
    B 0 7.2 0 2.4 0.7 0.7 glass; I -0.2 6.9 0 -1.2 4.6 0 0.08 steel; I 0.2 6.9 0 1.2 4.6 0 0.08 steel
    X C -4.9 0 1.6 0.8 0.8 5 glass seg=14; X t -4.9 5 1.6 0.8 0.06 steel; B 0 0 3.2 3.6 0.1 1.6 water`,
  marinabay: `ground none
    B 0 0 3.6 12.6 0.06 4.6 water; B 0 0 -1.6 13 0.7 5.4 concrete cor=0.08; B 0 0.1 1.3 12.4 1 0.5 glass
    X B -4.2 0.6 -1.2 2.2 9.8 0.7 glass rx=3; X B -4.2 0.6 -2.2 2.2 9.8 0.7 glass rx=-5; X B -4.2 9.6 -1.6 2.3 0.7 1.6 white
    B 0 0.6 -1.2 2.2 9.8 0.7 glass rx=3; B 0 0.6 -2.2 2.2 9.8 0.7 glass rx=-5; B 0 9.6 -1.6 2.3 0.7 1.6 white
    X L 9 0 1.05 0 B -4.2 1.4 -0.95 2.24 0.05 0.75 white; L 9 0 1.05 0 B 0 1.4 -0.95 2.24 0.05 0.75 white
    s 0 10.5 -1.5 1 white sx=6.7 sy=0.42 sz=1.15; B 0.4 10.6 -1.5 11.4 0.32 1.9 white; B 0.6 10.93 -1.1 8 0.03 0.7 lagoon; L 9 1.1 0 0 s -4.4 11.1 -1.9 0.24 jungle; L 9 1.1 0 0 C -4.4 10.8 -1.9 0.03 0.04 0.3 wood
    C 4 0.05 3 1.5 1.2 0.4 white; I 4 0.4 3 4 0.4 3 0.1 white; R 9 0.8 s 4 0.9 3 0.4 white sy=2 sz=0.5
    T -5.8 1.9 0.45 palm; T -2.2 1.8 0.45 palm; T 1.4 1.8 0.45 palm; T 6.2 1.6 0.45 palm`,
  forbidden: `B 0 0 0 11.6 0.6 8 marble cor=0.1; B 0 0.6 -0.3 10.6 0.6 6.6 marble cor=0.1; B 0 1.2 -0.5 9.8 0.5 5.6 marble cor=0.1
    X L 9 0.62 0 0 B -5.6 0.6 3.9 0.1 0.45 0.1 marble; X B -3.4 0.95 3.9 4.7 0.07 0.07 marble; X L 8 0.62 0 0 B -5.1 1.2 2.9 0.1 0.45 0.1 marble; X B -3.1 1.55 2.9 4.2 0.07 0.07 marble
    L 9 0 0.19 -0.32 B 0 0 4.9 2.4 0.2 0.4 marble; B 0 0.72 3.2 0.8 0.3 3 cream rx=30
    B 0 1.7 -0.5 8.2 2.7 3.8 lacquer; L 8 1.13 0 0 C -3.96 1.7 1.8 0.17 0.18 2.8 vermilion; W 0 1.8 1.42 7.6 2.2 7 1 gold tall=0.85 fill=0.8 pane=#5a2a1c
    B 0 4.4 -0.5 8.8 0.4 4.4 bluetile surf=wood; H 0 4.9 -0.5 11 1.3 6.6 goldtile r=8 up=0.4 under=#3f6b63; B 0 6 -0.5 7.4 0.8 2.9 lacquer; B 0 6.6 -0.5 7.6 0.25 3.2 bluetile surf=wood; H 0 6.95 -0.5 9.8 2.1 5 goldtile r=6.4 up=0.45 under=#3f6b63
    X s -1.9 1.1 4.7 0.3 bronze; X B -1.9 0 4.7 0.5 0.8 0.5 marble; X C -4.4 0.6 3.4 0.3 0.24 0.6 bronze`,
  heaven: `C 0 0 0 5.8 5.9 0.7 marble seg=40; C 0 0.7 0 4.8 4.9 0.7 marble seg=40; C 0 1.4 0 3.9 4 0.7 marble seg=40
    R 40 5.65 B 0 0.7 0 0.1 0.4 0.1 marble; t 0 1.12 0 5.65 0.05 marble seg=48; R 34 4.65 B 0 1.4 0 0.1 0.4 0.1 marble; t 0 1.82 0 4.65 0.05 marble seg=48; R 28 3.75 B 0 2.1 0 0.1 0.4 0.1 marble; t 0 2.52 0 3.75 0.05 marble seg=48
    L 10 0 0.21 -0.27 B 0 0 5.9 1.8 0.22 0.35 marble
    C 0 2.1 0 2.4 2.4 2.7 lacquer seg=24; R 12 2.5 C 0 2.1 0 0.13 0.14 2.7 vermilion; R 12 2.43 o=15 W 0 2.3 0 0.9 2 1 1 gold tall=0.9 fill=0.8 pane=#5a2a1c; C 0 4.7 0 2.7 2.5 0.35 greentile surf=wood
    O 0 5 0 bluetile 3.7:0 3.1:0.35 2.5:0.85 2.1:1.35 seg=40 surf=roof; C 0 6.2 0 1.95 1.95 0.7 #3f6b63 surf=wood; O 0 6.8 0 bluetile 2.9:0 2.4:0.35 1.9:0.8 1.5:1.3 seg=40 surf=roof; C 0 8 0 1.4 1.4 0.6 #3f6b63 surf=wood; O 0 8.5 0 bluetile 2.2:0 1.7:0.4 1.1:1 0.5:1.7 0.3:2 seg=36 surf=roof; O 0 10.5 0 gold 0.32:0 0.4:0.3 0.2:0.6 0.26:0.8 0.05:1.2 seg=14
    t 0 5.02 0 3.68 0.07 gold seg=40; t 0 6.82 0 2.88 0.06 gold seg=40; t 0 8.52 0 2.18 0.06 gold seg=36`,
  tokyotower: `Y B 3 0 3 1.3 0.6 1.3 concrete
    Z 0 0.5 0 3 1.2 6.4 4 0.17 signal curve=1.5 legs; B 0 0 0 3.6 1.9 3 white cor=0.08; Q 0 0.3 0 3.2 1.3 3 5 1 4 white
    B 0 6.8 0 3 0.3 3 signal; B 0 7.1 0 2.9 0.9 2.9 white; Q 0 7.15 0 2.8 0.75 2.9 7 1 7 white fill=0.85 tall=0.7; B 0 8 0 3 0.3 3 signal
    Z 0 8.2 0 1.05 0.72 2.4 3 0.11 white curve=1; Z 0 10.6 0 0.72 0.45 2.4 4 0.09 signal curve=1; C 0 13 0 0.85 0.85 0.7 white; C 0 13.15 0 0.88 0.88 0.35 glass; Z 0 13.7 0 0.36 0.2 2.2 4 0.06 white curve=1; Z 0 15.9 0 0.2 0.1 2 4 0.05 signal curve=1; C 0 17.9 0 0.04 0.07 2 white
    T -6.4 -2 0.9 broad; T 6.4 -2 0.9 blossom; T -5 -5 0.9 pine`,
  skytree: `C 0 0 0 3 3.2 1.4 glass seg=24; C 0 1.4 0 3.2 3.2 0.16 steel seg=24
    C 0 1 0 0.55 0.85 11.6 #b9c6cf surf=metal; R 9 0 I 1.9 0 0 0.78 12 0 0.09 #dfe7ec
    R 3 0 I 1.95 1.2 0 0.75 6.5 0.9 0.06 white; R 3 0 I 1.95 1.2 0 0.75 6.5 -0.9 0.06 white; R 6 0 I 1.35 5.5 0 0.6 11.5 0.6 0.05 white; R 6 0 I 1.35 5.5 0 0.6 11.5 -0.6 0.05 white; t 0 4 0 1.6 0.06 white; t 0 6.5 0 1.33 0.06 white; t 0 9 0 1.06 0.05 white
    O 0 12 0 white 0.8:0 1.7:0.7 1.8:1; C 0 13 0 1.75 1.75 0.6 glass seg=28; C 0 13.6 0 1.85 1.85 0.14 white seg=28; C 0 13.7 0 1.2 1.3 0.5 glass; C 0 14.2 0 0.55 0.6 2 steel; O 0 16 0 white 0.6:0 1.15:0.45 1.2:0.6; C 0 16.6 0 1.12 1.12 0.4 glass; C 0 17 0 0.95 1.1 0.2 white
    C 0 17.2 0 0.26 0.3 1.8 steel; C 0 19 0 0.15 0.2 1.6 white; C 0 20.6 0 0.05 0.09 1.4 steel`,
  fushimi: `ground earth
    L 9 0 0 -1 X C -1.75 0 3.4 0.15 0.19 3.4 vermilion; L 9 0 0 -1 X C -1.75 0 3.4 0.23 0.25 0.45 black; L 9 0 0 -1 B 0 2.75 3.4 3.5 0.2 0.16 vermilion
    L 9 0 0 -1 B 0 3.35 3.4 4.4 0.18 0.24 vermilion; L 9 0 0 -1 B 0 3.52 3.4 4.8 0.14 0.32 black; L 9 0 0 -1 B 0 2.95 3.48 0.3 0.4 0.08 black
    B 0 0 -0.6 2.4 0.08 10 grey
    X B -3.4 0 4.2 0.9 1 0.9 grey cor=0.08; X s -3.4 1.35 4.2 0.26 statue sy=1.5; X s -3.4 1.85 4.35 0.17 statue; X K -3.5 1.95 4.3 0.06 0.22 statue; X I -3.4 1.1 3.9 -3.4 1.9 3.7 0.07 statue; X B -3.4 1.35 4.48 0.18 0.16 0.05 #b5342a
    X V -3.4 0 1.4 0.14 1.1 grey; X B -3.4 1.1 1.4 0.5 0.45 0.5 grey; X H -3.4 1.6 1.4 1 0.35 1 grey up=0.1 surf=stone
    T -4.6 -1.6 0.9 pine; T 4.6 -1.6 0.9 pine; T -4.4 -4.6 1 autumn; T 4.4 -4.6 1 pine; T -5.8 1 0.8 pine; T 5.8 1 0.8 autumn`,
  kinkakuji: `ground none
    C 0 0 0.4 6.5 6.6 0.06 water; M 0 0 -3 5.4 0.7 rock foot=lawn flat=1 seed=5; X s -4.6 0.1 2.6 0.45 rock sy=0.7; s -3.2 0.1 3.8 0.35 rock sy=0.7; s 2.6 0.1 3.6 0.5 rock sy=0.6
    B 0 0.35 -1 6 0.35 4.8 grey; B 0 0.7 -1 4.6 1.6 3.6 white; L 6 1 0 0 B -2.5 0.7 1.1 0.14 1.7 0.14 darkwood; X L 5 0 0 -0.95 B -2.5 0.7 0.9 0.14 1.7 0.14 darkwood; B 0 0.7 1.15 5.4 0.14 0.5 darkwood; W 0 0.8 0.82 4.4 1.3 5 1 darkwood pane=#4a3a2a
    H 0 2.4 -1 6.8 0.6 5.6 thatch r=3 up=0.25 under=darkwood
    B 0 2.7 -1 4.5 1.5 3.5 gold; B 0 2.7 -1 5.6 0.12 4.6 gold; L 12 0.5 0 0 B -2.75 2.8 1.25 0.05 0.4 0.05 gold; B 0 3.15 1.25 5.6 0.05 0.05 gold; W 0 2.9 0.77 4.2 1.2 5 1 gold pane=#5a4020; L 6 1 0 0 B -2.5 2.8 0.95 0.1 1.5 0.1 gold
    H 0 4.35 -1 6.4 0.9 5.4 thatch r=1.6 up=0.35 under=gold; B 0 5.1 -1 2.7 1.3 2.7 gold; B 0 5.1 -1 3.5 0.1 3.5 gold; W 0 5.2 0.37 2.4 1 3 1 gold arch=1 pane=#5a4020; H 0 6.5 -1 4.4 1.2 4.4 thatch r=0 up=0.35 under=gold; O 0 7.7 -1 gold 0.16:0 0.2:0.2 0.05:0.5 0.16:0.7 0.02:1.1 seg=8; X I 0 8.5 -1 -0.4 8.9 -1 0.05 gold
    T -4.4 -3 0.9 pine; T 4.4 -3 0.95 pine; T -5.8 0.4 0.55 pine; T 5.6 0.6 0.5 autumn; T 1 -5.6 1 autumn`,
  himeji: `ground none
    P 0 0 0 11 3.2 9.6 grey t=0.78; P 0 0 0 11.03 3.2 9.63 grey t=0.78
    B 0 3.2 -0.4 6.4 2.2 5 white; Q 0 3.7 -0.4 5.8 1.3 5 7 1 5 white pane=#4a4a48; H 0 5.4 -0.4 8.2 1 6.8 tile r=5 up=0.35 under=white; G 0 5.5 2.1 1.5 1.2 2.6 tile ry=90; B 0 6 -0.4 5.2 1.7 4 white; Q 0 6.5 -0.4 4.8 1 4 6 1 4 white pane=#4a4a48; H 0 7.7 -0.4 6.8 0.9 5.6 tile r=4 up=0.35 under=white; X G -1.4 7.8 1.6 1.2 1 1.7 tile ry=90
    B 0 8.2 -0.4 4 1.6 3.1 white; Q 0 8.6 -0.4 3.6 0.9 3.1 5 1 3 white pane=#4a4a48; H 0 9.8 -0.4 5.4 0.8 4.5 tile r=3 up=0.35 under=white; G 0 9.9 1.4 1 0.8 1.4 tile ry=90; B 0 10.2 -0.4 2.9 1.5 2.2 white; Q 0 10.5 -0.4 2.6 0.9 2.2 4 1 3 white pane=#4a4a48; H 0 11.7 -0.4 4.2 1.4 3.4 tile r=2.6 up=0.35 under=white; X s -1.35 13.5 -0.4 0.16 gold sy=2
    B -4 3.2 1.8 2.2 2 2 white; Q -4 3.8 1.8 2 1 2 3 1 3 white pane=#4a4a48; H -4 5.2 1.8 3.2 0.9 2.9 tile up=0.25 under=white; B -4 5.8 1.8 1.4 1.1 1.2 white; H -4 6.9 1.8 2.3 0.8 2 tile up=0.25 under=white
    B 1.6 3.2 3.5 6.6 1 0.5 white; G 1.6 4.2 3.5 6.8 0.4 1 tile; L 7 0.9 0 0 N -1 3.5 3.75 0.2 0.35 white sq=1
    T -5.8 4.4 0.6 blossom; T 5.6 4.6 0.65 blossom; T 2.6 5.6 0.5 blossom; T -6.4 0.4 0.7 pine; T 6.4 0.4 0.7 pine`,
  gyeongbok: `ground slabs
    B 0 0 -0.6 11 0.55 7.8 granite cor=0.1; B 0 0.55 -0.9 9.6 0.55 6.2 granite cor=0.1
    X L 7 0.62 0 0 B -5.2 0.55 3.1 0.1 0.45 0.1 granite; X B -3.35 0.95 3.1 4 0.08 0.1 granite; X L 6 0.62 0 0 B -4.6 1.1 2 0.1 0.42 0.1 granite; X B -3 1.48 2 3.4 0.08 0.1 granite
    L 6 0 0.19 -0.34 B 0 0 4 2.4 0.2 0.4 granite; B 0 0.3 3.3 0.7 0.28 1.8 statue rx=28
    B 0 1.1 -0.9 7 2.6 3.7 lacquer; L 6 1.44 0 0 C -3.6 1.1 1.05 0.2 0.22 2.9 lacquer; X L 4 0 0 -1.3 C -3.6 1.1 1.05 0.2 0.22 2.9 lacquer; W 0 1.25 0.98 6.9 2.2 5 1 greentile tall=0.92 fill=0.84 pane=#4c5a3e; B 0 3.7 -0.9 7.6 0.45 4.4 #3f7a68 surf=wood; L 13 0.6 0 0 B -3.6 3.85 1.4 0.24 0.3 0.24 #c86a3c surf=wood
    H 0 4.35 -0.9 10.4 1.4 7 tile r=6.4 up=0.55 under=#3f7a68; B 0 5.5 -0.9 5.6 1.1 2.7 lacquer; W 0 5.6 0.47 5.4 0.8 6 1 greentile fill=0.84 pane=#4c5a3e; B 0 6.4 -0.9 6 0.35 3.2 #3f7a68 surf=wood; H 0 6.85 -0.9 8.6 2 5.4 tile r=5.2 up=0.55 under=#3f7a68; B 0 5.7 1.25 1.2 0.5 0.1 black
    X s -4.9 1.35 3.1 0.24 statue; X B -4.9 1 3.1 0.35 0.2 0.35 granite; X L 3 0 0 0.8 B -1.7 0 4.4 0.22 0.55 0.12 granite
    X C -4.6 0 4.8 0.05 0.06 3.4 lacquer; X B -4.25 1.7 4.8 0.6 1.6 0.03 #2f5a8c surf=paint; X K -4.6 3.4 4.8 0.08 0.3 gold
    T -6.2 -4.2 0.95 pine; T 6.2 -4.2 0.95 pine; T -6.6 -1 0.7 autumn; T 6.6 -1 0.7 autumn`,
  cheomseongdae: `ground earth
    C 0 0 0 5.4 5.5 0.05 lawn
    B 0 0 0 5 0.4 5 granite cor=0.05; B 0 0.4 0 4.6 0.35 4.6 granite
    O 0 0.75 0 grey 2.15:0 2.12:1.2 1.95:2.6 1.7:4 1.45:5.2 1.36:6 1.4:7 1.42:7.6 seg=28
    N 0 4.1 1.62 0.95 1 grey sq=1; B 0 8.3 0 2.7 0.32 2.7 granite; B 0 8.6 0 2.4 0.32 2.4 granite; X B -1.05 8.3 0 0.3 0.62 3 granite
    X I -0.35 0.7 3.6 -0.35 4.2 1.75 0.06 wood; L 8 0 0.42 -0.225 I -0.35 0.95 3.45 0.35 0.95 3.45 0.045 wood
    s -3.9 0.15 2.4 0.3 rock sy=0.6; s 3.7 0.12 -2.6 0.4 rock sy=0.6
    T -5.4 -3 0.9 blossom; T 5.4 -3 0.9 pine; T -6.4 1.4 0.7 blossom`,
  lotte: `B 0 0 1 11 2 7 glass; B 0 2 1 11.3 0.18 7.3 white; B -3.4 2 1 3.6 0.8 4.6 glass; W 0 0.1 4.52 10 1.6 9 1 white fill=0.85
    P 0 2 0 4.6 16.6 4.6 glass t=0.42; Y I 2.32 2 2.32 0.98 18.6 0.98 0.09 white; I 0 2 2.36 0 18.6 1 0.07 white; I 0 2 -2.36 0 18.6 -1 0.07 white
    X P -0.62 18.4 0 0.75 2.4 1.95 glass t=0.55; X I -0.98 18.6 0.98 -0.55 20.9 0.5 0.06 white; X I -0.98 18.6 -0.98 -0.55 20.9 -0.5 0.06 white; B 0 18.6 0 1.7 0.12 1.7 steel; I -0.6 19.8 0 0.6 19.8 0 0.07 white
    T -5.4 5.6 0.6 broad; T 5.4 5.6 0.6 autumn; T -3 6.1 0.45 broad; T 3 6.1 0.45 broad`,
  bulguksa: `ground earth
    B 0 0 -1.6 12 2.2 6 grey cor=0.08; A 0 0 1.5 11.6 2 0.3 granite n=7 o=1 oh=1.5; B 0 2.2 -1.6 12.2 0.14 6.2 granite
    L 11 0 0.2 -0.26 B 0 0 4.2 2.1 0.22 0.3 granite; X B -1.2 0.4 2.9 0.24 0.3 3.4 granite rx=38; A 0 0 2.9 2.3 1.4 1.4 granite o=1.1 oh=1
    X L 6 0.85 0 0 V -5.8 2.3 1.2 0.05 0.5 granite; X B -3.7 2.7 1.2 4.4 0.07 0.07 granite
    B 0 2.3 0.3 2.6 1.7 1.6 lacquer; N 0 2.3 1.12 1.3 1.5 greentile sq=1; H 0 4.1 0.3 4.2 1.1 3 tile up=0.4 under=#3f7a68
    X C -4.4 2.3 0.4 0.12 0.14 1.7 lacquer; X C -3 2.3 0.4 0.12 0.14 1.7 lacquer; X C -4.4 2.3 -0.7 0.12 0.14 1.7 lacquer; X C -3 2.3 -0.7 0.12 0.14 1.7 lacquer; X H -3.7 4.1 -0.15 2.9 0.9 2.5 tile up=0.35 under=#3f7a68
    B 0 2.3 -3.2 5.4 2 2.2 lacquer; W 0 2.4 -2.08 5 1.7 5 1 greentile fill=0.85 pane=#4c5a3e; H 0 4.5 -3.2 7.6 1.8 4.2 tile up=0.5 under=#3f7a68
    X B -2 2.3 -1.2 0.9 0.35 0.9 granite; B -2 2.65 -1.2 0.5 0.8 0.5 granite; B -2 3.45 -1.2 0.85 0.12 0.85 granite; B -2 3.57 -1.2 0.4 0.55 0.4 granite; B -2 4.1 -1.2 0.7 0.1 0.7 granite; K -2 4.2 -1.2 0.1 0.8 granite; C 2 2.65 -1.2 0.34 0.36 0.7 granite seg=8; C 2 3.35 -1.2 0.5 0.5 0.1 granite seg=8; C 2 3.45 -1.2 0.26 0.28 0.6 granite; C 2 4.05 -1.2 0.42 0.42 0.1 granite seg=8; K 2 4.15 -1.2 0.12 0.8 granite
    T -6 2.8 0.6 pine; T 6 2.8 0.6 autumn; T -5.8 -5.6 1 pine; T 5.8 -5.6 1 autumn; T -3.4 3.6 0.4 autumn`,
  taipei101: `B 0 0 0 5.6 2.4 5.6 glassdark cor=0.12 trim=steel; B 3.9 0 0.6 2.6 1.7 4.6 glass; P 0 2.4 0 4.2 2.8 4.2 glassdark t=0.8
    L 8 0 1.42 0 P 0 6.35 0 4.0 -1.3 4.0 #5f8f86 surf=glass t=0.72; L 8 0 1.42 0 B 0 6.3 0 4.14 0.12 4.14 steel; L 8 0 1.42 0 Y B 2 5.95 2 0.3 0.4 0.3 steel; R 4 2.05 L 8 0 1.42 0 B 0 5.95 0 0.5 0.35 0.12 gold
    R 4 2.28 C 0 5.1 0 0.5 0.5 0.12 gold rx=90
    B 0 16.4 0 2.6 0.9 2.6 #5f8f86 surf=glass; B 0 17.3 0 1.9 0.7 1.9 #5f8f86 surf=glass; B 0 17.25 0 2.7 0.1 2.7 steel; B 0 18 0 1.3 0.7 1.3 steel; C 0 18.7 0 0.16 0.3 0.7 steel; C 0 19.4 0 0.04 0.12 2 steel
    T -5.4 4 0.7 broad; T 5.4 5 0.6 broad`,
  pearl: `C 0 0 0 4.6 4.8 0.8 glass seg=30; C 0 0.8 0 4.8 4.8 0.14 white seg=30
    R 3 1.05 C 0 0.8 0 0.36 0.4 12.4 concrete; R 3 0 I 3.7 0.6 0 1.4 5 0 0.34 concrete
    s 0 4.6 0 1.95 #a4486a surf=glass; t 0 4.6 0 1.98 0.12 steel; t 0 4 0 1.88 0.07 steel; L 4 0 1.4 0 s 0 7.4 0 0.62 #a4486a surf=glass
    s 0 13.4 0 1.4 #a4486a surf=glass; t 0 13.4 0 1.43 0.1 steel; C 0 14.6 0 0.34 0.42 2 concrete; s 0 16.9 0 0.55 #a4486a surf=glass; C 0 17.3 0 0.12 0.2 1.8 steel; C 0 19.1 0 0.04 0.08 1.8 signal
    R 3 3.8 s 0 1.2 0 0.7 #a4486a surf=glass`,
  potala: `ground none
    M 0 0 -0.8 7 3.6 limestone foot=#8a8455 flat=0.7 rough=0.8 seed=14; M 0 0 1.4 6.4 2.2 limestone foot=#8a8455 rough=0.8 seed=9
    P 0 1.6 0.4 11 4 5 white t=0.88; W 0 2.6 2.75 9.6 2.6 13 3 darkwood tall=0.5 fill=0.4; P -3.6 5 -0.4 3.4 2 3.4 white t=0.9; W -3.6 5.4 1.22 3 1.4 4 2 darkwood tall=0.55; P 3.6 5 -0.4 3.4 1.7 3.4 white t=0.9; W 3.6 5.3 1.22 3 1.2 4 2 darkwood tall=0.55
    P 0 3.6 0 4.4 5 4 #7d2f27 surf=plaster t=0.88; W 0 4.6 1.98 3.6 3.4 5 4 gold tall=0.5 fill=0.45; B 0 8.4 0 4 0.35 3.6 #54221c surf=wood; B 0 8.75 0 3.8 0.1 3.4 gold; X B -3.6 6.95 -0.4 3.1 0.22 3.1 #54221c surf=wood
    X H -1 9.1 -0.2 1.7 0.7 1.6 gold up=0.25 under=gold; H 0 9.2 0.6 1.6 0.7 1.4 gold up=0.25 under=gold; X C -1.8 8.8 1.5 0.12 0.12 0.6 gold
    X L 12 0.42 0.2 -0.02 B -5.6 1 3.4 0.5 0.25 0.7 white; X L 11 0.42 0.19 0 B -5.5 1.3 3.72 0.44 0.35 0.08 white
    T -5.6 4.6 0.5 broad; T 5.6 4.6 0.5 broad; T 0 6 0.4 broad`,
  borobudur: `ground earth
    B 0 0 0 11 0.7 11 darkstone cor=0.1; B 0 0.7 0 9.8 0.8 9.8 darkstone cor=0.1; B 0 1.5 0 8.6 0.8 8.6 darkstone cor=0.1; B 0 2.3 0 7.4 0.8 7.4 darkstone cor=0.1; B 0 3.1 0 6.2 0.5 6.2 darkstone cor=0.1
    R 4 4.9 L 9 1.05 0 0 N -4.2 0.7 0 0.4 0.6 darkstone; R 4 4.3 L 8 1.05 0 0 N -3.7 1.5 0 0.4 0.6 darkstone; R 4 3.7 L 7 1.05 0 0 N -3.1 2.3 0 0.4 0.6 darkstone
    R 4 4.75 L 9 1.1 0 0 K -4.4 1.5 0 0.16 0.45 darkstone seg=6; R 4 4.15 L 8 1.05 0 0 K -3.7 2.3 0 0.16 0.45 darkstone seg=6; R 4 3.55 L 7 1.05 0 0 K -3.1 3.1 0 0.16 0.45 darkstone seg=6
    C 0 3.6 0 2.9 2.9 0.35 darkstone; C 0 3.95 0 2.2 2.2 0.35 darkstone; C 0 4.3 0 1.5 1.5 0.35 darkstone; R 16 2.6 O 0 3.95 0 darkstone 0.3:0 0.34:0.25 0.2:0.6 0.07:0.7 0.05:1.1 seg=8; R 11 1.85 O 0 4.3 0 darkstone 0.28:0 0.32:0.25 0.2:0.55 0.07:0.65 0.05:1 seg=8; O 0 4.65 0 darkstone 1.05:0 1.1:0.5 0.95:1.1 0.6:1.6 0.35:1.75 0.3:2 0.12:2.2 0.06:3.6 seg=20
    L 15 0 0.24 -0.2 B 0 0 5.9 1.4 0.26 0.3 grey
    T -6.4 4 0.8 palm; T 6.4 4 0.8 palm; T -6.4 -4 1 broad; T 6.4 -4 1 broad`,
  watarun: `B 0 0 0 9.6 0.6 9.6 cream cor=0.1; B 0 0.6 0 7.6 1 7.6 cream cor=0.12; B 0 1.6 0 6 1.2 6 cream cor=0.12; B 0 2.8 0 4.7 1.2 4.7 cream cor=0.12
    L 6 0 0.18 0 B 0 0.7 0 7.72 0.05 7.72 #4e8a78 surf=paint; L 6 0 0.2 0 B 0 1.7 0 6.12 0.05 6.12 #b8644e surf=paint; L 6 0 0.2 0 B 0 2.9 0 4.82 0.05 4.82 #4e8a78 surf=paint
    L 14 0 0.28 -0.18 B 0 0.6 4.4 1.1 0.3 0.24 cream
    O 0 4 0 cream 2:0 1.7:0.5 1.75:0.7 1.4:1.6 1.45:1.8 1.1:3 1.15:3.2 0.85:5 0.9:5.2 0.62:7 0.6:8.2 0.3:9.2 0.12:9.8 seg=12; t 0 5.8 0 1.42 0.06 #4e8a78; t 0 7.2 0 1.12 0.06 #b8644e; t 0 9.2 0 0.88 0.06 #4e8a78; t 0 11.2 0 0.62 0.05 #b8644e; C 0 13.7 0 0.04 0.12 1.6 gold
    R 4 1.55 N 0 4.6 0 0.6 1.2 #4e8a78 point=1; Y O 3.7 0.6 3.7 cream 0.9:0 0.7:0.6 0.75:0.8 0.5:2 0.54:2.2 0.32:3.6 0.3:4.2 0.05:5 seg=10; Y t 3.7 2.8 3.7 0.52 0.05 #4e8a78; Y C 3.7 5.5 3.7 0.02 0.05 0.7 gold
    T -6.4 3 0.75 palm; T 6.4 3 0.75 palm`,
  shwedagon: `B 0 0 0 11 0.7 11 marble cor=0.12; C 0 0.7 0 4.2 4.4 0.8 gold seg=8; C 0 1.5 0 3.7 3.9 0.8 gold seg=8
    O 0 2.3 0 gold 3.3:0 3.1:0.5 2.8:0.9 2.75:1.3 2.4:1.6 2.3:2.1 2.15:2.9 1.7:3.9 1.25:4.6 1.05:4.9 1.12:5.1 0.8:5.6 0.86:5.8 0.6:6.3 0.66:6.5 0.42:7.2 0.62:7.7 0.4:8.4 0.2:9.4 0.12:10.6 0.3:10.9 0.05:11.8 seg=36
    R 24 4.75 O 0 0.7 0 gold 0.36:0 0.38:0.3 0.24:0.7 0.1:1 0.03:1.8 seg=8; Y O 4.6 0.7 4.6 gold 0.6:0 0.62:0.4 0.4:1 0.15:1.5 0.03:2.8 seg=12
    B 0 0.7 4.6 2 1.4 1.4 lacquer; H 0 2.2 4.6 3 0.6 2.2 gold up=0.3 under=gold; H 0 2.8 4.6 2.2 0.6 1.6 gold up=0.3 under=gold; H 0 3.4 4.6 1.4 1.1 1.1 gold up=0.25 under=gold; N 0 0.7 5.32 1 1.2 gold; X B -4.8 0 5.5 0.7 1 0.7 marble; X s -4.8 1.4 5.5 0.36 statue sy=1.3; X s -4.8 1.95 5.6 0.25 statue
    T -6.8 1.4 0.75 palm; T 6.8 1.4 0.75 palm`,
  halong: `ground none
    C 0 0 0 6.6 6.6 0.06 lagoon seg=36
    M -3 0 -1.6 2.2 7.6 limestone foot=jungle rough=0.8 seed=3 sharp=0.55; M 0.8 0 -3 2.5 9.4 limestone foot=jungle rough=0.8 seed=8 sharp=0.5; M 3.9 0 -0.6 1.9 6 limestone foot=jungle rough=0.8 seed=12 sharp=0.5; M -4.6 0 1.8 1.2 3.4 limestone foot=jungle rough=0.8 seed=17 sharp=0.5; M 2 0 1.2 0.9 2.4 limestone foot=jungle rough=0.8 seed=23 sharp=0.5
    s -0.8 0.15 3 0.4 darkwood sx=3.6 sy=0.7; B -0.8 0.35 3 1.7 0.4 0.55 wood; B -0.8 0.75 3 1.9 0.06 0.7 ochre; I -1.3 0.4 3 -1.3 3 3 0.04 darkwood; I -0.2 0.4 3 -0.2 2.7 3 0.04 darkwood
    B -1.1 0.95 3 0.95 1.9 0.05 #a8452f surf=plaster rz=8; B 0.05 0.95 3 0.8 1.6 0.05 #a8452f surf=plaster rz=8; L 4 0 0.45 0 I -1.6 1.2 3.05 -0.6 1.3 3.05 0.02 darkwood
    s 3.4 0.12 3.4 0.25 darkwood sx=2.6 sy=0.6`,
  burjalarab: `ground none
    C 0 0 0 6.5 6.6 0.06 lagoon seg=36; C 0 0 0 4.6 4.8 0.6 sand seg=30; C 0 0.5 0 4.2 4.3 0.3 concrete seg=30; B 0 0.1 5.2 1.5 0.4 2.6 concrete
    O 0 0.8 -0.6 glass 2.7:0 2.65:3 2.45:6 2.1:9 1.5:12 0.8:14 0.2:15.4 seg=3 py=60 surf=glass; O 0 0.8 -0.6 white 2.2:0 2.4:3 2.5:6 2.1:9 1.4:12 0.6:14 0.1:15.2 seg=18 sz=0.85
    I 0 0.8 -3.4 0 17.6 -2.2 0.16 white; I -2.5 0.8 1 -0.1 16.2 -1.6 0.14 white; I 2.5 0.8 1 0.1 16.2 -1.6 0.14 white; I 0 16.5 -2.2 0 20 -2.2 0.05 steel; L 5 0 2.3 0 B 0 3 -2.9 0.3 0.12 1.4 white
    C 0 14.2 0.8 1.1 0.9 0.16 white; I 0 13.6 0 0 14.2 0.8 0.1 white; B 0 8.6 -3.1 6 0.3 1 white; L 9 0 1.2 0 B 0 2.2 1.1 3.4 0.05 0.1 white
    X C -3 0.8 1.8 0.9 0.9 0.8 glass; T -3.4 2.8 0.5 palm; T 3.4 2.8 0.5 palm; T 2 4 0.45 palm; T -2 4 0.45 palm`,
  burj: `C 0 0 0 5 5.2 0.5 concrete seg=36; C 0 0.45 3.4 2.6 2.6 0.1 lagoon
    R 3 1.5 o=30 C 0 0.5 0 0.95 1 5.4 glass; R 3 2.5 o=30 C 0 0.5 0 0.8 0.85 3.4 glass; R 3 0.8 o=30 C 0 0.5 0 0.95 1 8.4 glass; R 3 0.5 o=90 C 0 0.5 0 0.75 0.8 11 glass
    C 0 0.5 0 0.85 1.3 13.4 glass; C 0 13.9 0 0.55 0.62 2.4 glass; C 0 16.3 0 0.32 0.4 2 glass; C 0 18.3 0 0.14 0.2 1.6 steel; C 0 19.9 0 0.03 0.08 1.9 steel
    R 3 2.5 o=30 t 0 3.9 0 0.82 0.06 steel; R 3 1.5 o=30 t 0 5.9 0 0.97 0.06 steel; R 3 0.8 o=30 t 0 8.9 0 0.97 0.06 steel; R 3 0.5 o=90 t 0 11.5 0 0.77 0.06 steel; t 0 13.9 0 0.86 0.06 steel; t 0 16.3 0 0.56 0.05 steel
    R 3 0 o=30 L 1 0 0 0 I 3.3 0.5 0 3.3 3.9 0 0.04 steel; X L 3 0.7 0 0 K -1.5 0.5 3.9 0.09 1.6 falls
    T -4.4 3.8 0.6 palm; T 4.4 3.8 0.6 palm; T -5.4 0.6 0.6 palm; T 5.4 0.6 0.6 palm`,
  petra: `ground sand
    M -4.6 0 -2 3.4 10.4 redrock rough=0.7 seed=4 sharp=0.35; M 4.6 0 -2 3.4 11.2 redrock rough=0.7 seed=9 sharp=0.35; M 0 0 -4 4.6 12.4 redrock rough=0.6 seed=15 sharp=0.4
    B 0 0 -1.4 6.4 9.6 2 #bd7a55 surf=rock; B 0 0 -0.4 6.2 0.5 1.4 #c98a63 surf=block
    X L 3 1.1 0 0 V -2.85 0.5 0.1 0.24 3.6 #c98a63; B 0 0.5 -0.35 6 3.6 0.3 #a9643f surf=block; N 0 0.5 -0.18 1 2.6 #c98a63 sq=1; X E -2 0.9 -0.1 1.5 #c98a63
    B 0 4.1 -0.2 6.4 0.5 1.2 #c98a63 surf=block cor=0.1; P 0 4.6 0 3.6 0.7 0.8 #c98a63 r=0.1 surf=stone; B 0 5 -0.4 6.2 0.4 0.9 #c98a63 surf=block
    C 0 5.4 0 0.8 0.85 2.2 #c98a63; R 6 0.95 V 0 5.4 0 0.1 2.1 #c98a63; C 0 7.5 0 1.15 1.1 0.2 #c98a63; K 0 7.7 0 1.1 0.9 #c98a63; O 0 8.5 0 #c98a63 0.12:0 0.28:0.3 0.2:0.6 0.08:0.8 seg=10
    X B -2.4 5.4 -0.3 1.5 2.1 0.9 #b8734e surf=block; X V -1.8 5.4 0.2 0.12 2.1 #c98a63; X V -3 5.4 0.2 0.12 2.1 #c98a63; X B -2.4 7.5 -0.1 1.7 0.25 1.1 #c98a63 surf=block; X P -2.4 7.75 -0.1 1.7 0.9 1.1 #c98a63 r=0.1 surf=stone; X E -2.4 5.5 0.25 1.4 #c98a63
    s -2 0.3 3.4 0.4 redrock sy=0.7; s 3.4 0.35 3 0.55 redrock sy=0.7`,
  everest: `ground none
    M 0 0 -0.8 7.4 14 #5d6068 surf=rock snow=0.78 foot=#77705f rough=0.9 seed=31 sharp=1.25; M -4 0 -0.6 3.8 8 #5d6068 snow=0.7 rough=0.95 seed=12 sharp=1.2; M 4.2 0 -0.2 3.7 9 #5d6068 snow=0.7 rough=0.95 seed=26 sharp=1.2
    X K -2.6 0.1 4.9 0.6 0.8 #d08a2c seg=4 surf=plaster py=45; K 0.8 0.1 5.3 0.6 0.8 #b5452f seg=4 surf=plaster py=45; K -0.8 0.1 4.6 0.55 0.75 #3f6fa0 seg=4 surf=plaster py=45
    C 3.6 0 4.6 0.05 0.06 2.4 wood; I 3.6 2.4 4.6 0.4 0.4 5.9 0.015 white; I 3.6 2.4 4.6 5.8 0.4 3.6 0.015 white; I 3.6 2.4 4.6 1.6 0.4 3 0.015 white
    B 3 1.95 4.84 0.3 0.24 0.02 #2f6fb0; B 2.4 1.55 5.08 0.3 0.24 0.02 white; B 1.8 1.17 5.32 0.3 0.24 0.02 #c0392b; B 1.2 0.78 5.56 0.3 0.24 0.02 #3f8a4b; B 4.2 1.8 4.32 0.3 0.24 0.02 gold; B 4.8 1.25 4.05 0.3 0.24 0.02 #c0392b
    X s -4.6 0.2 4 0.5 rock sy=0.7; s 5.4 0.2 3 0.45 rock sy=0.7`,
  gateway: `ground none
    B 0 0 0.2 11 0.4 6.6 grey cor=0.08; B 0 0.4 0 9 0.25 4 ochre
    A 0 0.6 0 4.2 6.6 3.4 #c9a765 o=2.3 oh=5 surf=block point=1; X A -3.1 0.6 0 2.2 5.2 3 #c9a765 o=1.1 oh=3.3 surf=block point=1; B 0 7.2 0 4.5 0.35 3.7 #c9a765 surf=block cor=0.1; X B -3.1 5.8 0 2.4 0.3 3.2 #c9a765 surf=block cor=0.08
    B 0 6.1 1.75 4.3 0.6 0.12 cream; W 0 6.15 1.8 4 0.5 9 1 ochre; X W -3.1 4.4 1.52 1.9 0.9 3 1 cream point=1; B 0 7.5 0 3.6 0.7 2.8 #c9a765 surf=block; D 0 8.2 0 1.35 #c9a765 sy=0.6 surf=stone
    Y C 2.05 0.6 1.65 0.34 0.38 7.4 #c9a765 seg=8 surf=block; Y C 2.05 8 1.65 0.48 0.4 0.2 #c9a765 seg=8; Y R 6 0.3 V 2.05 8.2 1.65 0.04 0.7 cream; Y O 2.05 8.9 1.65 #c9a765 0.48:0 0.42:0.12 0.42:0.35 0.05:0.85 seg=12
    B 0 0 5 11.4 0.06 2.2 water; L 5 0 -0.09 0.26 B 0 0.32 2.6 5 0.1 0.3 grey; s -3.6 0.18 5.2 0.32 white sx=2.6 sy=0.6; B -3.6 0.3 5.2 0.8 0.3 0.4 white`,
};
