/** Shape scripts (components/scene/shapeKit.ts) for the places of South America. */
export const SAMERICA_SHAPES: Record<string, string> = {
  christ: `ground none
    M 0 0 -0.4 6.8 5.6 rock foot=jungle rough=0.7 seed=5 sharp=0.8; C 0 4.6 0 1.7 1.9 0.6 concrete; t 0 5.6 0 1.65 0.05 white; B 0 5.1 0 1.5 1.2 1.3 granite cor=0.08
    E 0 6.3 0 8.4 statue arms=1; X B -1.7 10.9 0 2.6 1.3 0.5 statue; X I -1 12.4 0.35 -1.1 10.7 0.42 0.12 statue; X I -1.9 12.3 0.3 -2 10.8 0.36 0.1 statue; X I -0.4 12 0.72 -0.55 6.6 1.05 0.1 statue; I 0.05 12 0.75 0.05 6.6 1.15 0.1 statue
    L 8 0.05 0.3 -0.28 B 0.4 2.4 3.9 1.5 0.12 0.32 grey
    T -4 3 0.7 broad; T 4 3 0.7 broad; T -5.6 0.4 0.8 broad; T 5.6 0.4 0.75 palm; T -2 4.8 0.55 palm; T 2.6 4.8 0.5 broad; T -4.6 -4 0.9 broad; T 4.6 -4 0.9 broad`,
  machu: `ground none
    M 0 0 -4 3.8 11.4 #6a6b5e surf=rock foot=jungle rough=0.8 seed=9 sharp=0.8; M -3.6 0 -3.6 2.8 5.6 #6a6b5e surf=rock foot=jungle rough=0.8 seed=14; M 0 0 0.4 6.8 2 rock foot=jungle flat=1 rough=0.5 seed=3
    L 5 0 0.42 -0.5 B 0 0 4.9 9.4 0.5 0.5 grey; L 5 0 0.42 -0.5 B 0 0.42 4.6 9.2 0.1 0.7 lawn
    B 0 1.9 -0.4 9 0.25 4 lawn
    A -3.2 2.1 0.8 2 1.3 1.4 grey n=2 o=0.4 oh=0.8 sq=1; G -3.2 3.4 0.8 1.6 0.8 2 grey ry=90 surf=block; A -0.8 2.1 1.1 1.8 1.2 1.3 grey n=2 o=0.36 oh=0.75 sq=1; G -0.8 3.3 1.1 1.7 0.9 2 thatch ry=90; A 1.7 2.1 0.8 2 1.3 1.4 grey n=2 o=0.4 oh=0.8 sq=1; G 1.7 3.4 0.8 1.6 0.8 2 grey ry=90 surf=block; B 3.9 2.1 0.4 1.5 1.2 1.3 grey; G 3.9 3.3 0.4 1.6 0.8 1.8 thatch ry=90; N 3.9 2.1 1.07 0.4 0.8 grey sq=1
    B -2.4 2.1 -1.6 3 0.8 1.4 grey; W -2.4 2.2 -0.88 2.6 0.55 4 1 grey pane=dark; B 1.6 2.1 -1.7 3.2 0.9 1.4 grey; W 1.6 2.2 -0.98 2.8 0.6 4 1 grey pane=dark; C 3.8 2 -1.8 0.9 1 1.5 grey; L 9 0 0.2 -0.24 B 0.4 0.1 5.2 0.7 0.2 0.3 pale
    s 0.6 2.4 2.1 0.24 statue sx=1.5; I 0.85 2.5 2.1 0.95 2.95 2.1 0.07 statue; s 1.02 3 2.1 0.1 statue sx=1.5; T -5.4 1.6 0.4 broad; T 5.4 1.4 0.4 broad`,
  iguazu: `ground none
    C 0 0 1 6.4 6.5 0.1 #4f9088 surf=water seg=40
    B 0 0 -4 12.4 5.4 3.4 basalt; M -5 0 -1.2 2.5 5.4 basalt foot=jungle flat=1 rough=0.9 seed=4; M 5 0 -1.2 2.5 5.4 basalt foot=jungle flat=1 rough=0.9 seed=8; B 0 0 -2 9 2.6 1.6 basalt; B 0 5.35 -4 9.6 0.14 3.4 #5d9a90 surf=water
    B -3.1 2.6 -2.25 1.5 2.9 0.2 falls; B -1.2 2.6 -2.25 1.4 2.9 0.2 falls; B 0.8 2.6 -2.25 1.9 2.9 0.2 falls; B 2.9 2.6 -2.25 1.4 2.9 0.2 falls; B -2.4 0 -1.12 2.2 2.7 0.2 falls; B 0.4 0 -1.12 2.4 2.7 0.2 falls; B 2.9 0 -1.12 1.3 2.7 0.2 falls
    B 0 2.55 -1.7 8.6 0.12 1.1 #5d9a90 surf=water; L 6 1.8 0 0 s -4.3 5.4 -2.5 0.45 jungle; L 5 1.9 0 0.05 s -3.6 2.7 -1.25 0.36 jungle; L 10 0.85 0 0 s -3.8 0.15 -0.6 0.5 snow sy=0.6
    B 0 0.6 3 9 0.1 0.6 steel; L 10 1 0 0 C -4.5 0 3 0.05 0.05 1.2 steel; B 0 1.15 3.28 9 0.05 0.05 steel
    T -5.6 -3.4 0.9 palm; T 5.6 -3.4 0.9 broad; T -5.8 1.6 0.7 palm; T 5.8 1.6 0.7 palm; T -4.6 3.6 0.5 broad`,
  angelfalls: `ground none
    M 0 0 -2 5.6 14 #a3694a cap=jungle snow=0.1 surf=rock flat=1 rough=0.75 seed=6 sz=0.72; M -3.6 0 -1.6 3 10.6 #a3694a cap=jungle snow=0.12 surf=rock flat=1 rough=0.9 seed=11; M 3.8 0 -1.8 2.9 11.8 #a3694a cap=jungle snow=0.12 surf=rock flat=1 rough=0.9 seed=16; M 0 0 1 5.6 2.6 rock foot=jungle rough=0.7 seed=21
    B 0.1 3 1.8 0.6 9.6 0.3 falls; B 0.5 6 1.75 0.25 6.4 0.3 falls; B 0.1 0.2 2.9 1.1 3 0.22 falls rx=-26; L 4 0.45 0 0.1 s -0.6 2.5 2.4 0.42 snow sy=0.8; C 0 0 4.4 1.9 2 0.1 #4f7d78 surf=water sz=0.7
    L 6 0.5 0 0 s -1.2 0.12 5.4 0.22 rock; T -3.6 3.4 0.7 broad; T 3.6 3.4 0.7 palm; T -5 1.8 0.8 palm; T 5 1.8 0.8 broad; T -2.4 4.8 0.5 broad; T 2.8 5 0.5 palm`,
  sugarloaf: `ground none
    C 0 0 0.6 6.6 6.6 0.06 #3a7f8e surf=water seg=40; M 1.2 0 -1.4 3.4 10.4 #8a7f70 surf=rock foot=jungle rough=0.32 seed=3 sharp=0.42; M -3.6 0 -0.8 2.8 4.4 #8a7f70 surf=rock foot=jungle rough=0.45 seed=7 sharp=0.5; M 0 0 -2.6 6 1.4 rock foot=jungle rough=0.5 seed=9 flat=0.8
    B 1.2 10 -1.4 1.2 0.5 0.9 white cor=0.05; W 1.2 10.05 -0.93 1.1 0.35 4 1 white; B -3.6 4.2 -0.8 1.1 0.5 0.9 white cor=0.05; W -3.6 4.25 -0.33 1 0.35 4 1 white; J -3.6 4.8 -0.8 1.2 10.5 -1.4 0.35 0.035 black; J -3.6 4.8 -0.6 1.2 10.5 -1.2 0.35 0.035 black; J -3.6 4.8 -0.8 -6.4 0.8 0.8 0.3 0.035 black; B -1.2 6.6 -0.95 0.75 0.5 0.45 #c5402b surf=metal; W -1.2 6.68 -0.7 0.7 0.34 3 1 white
    C 0.4 0.02 3 4.2 4.2 0.08 #e6d5a8 surf=rock sz=0.35; s -2.6 0.18 4.6 0.26 white sx=2.6 sy=0.6; K -2.5 0.3 4.6 0.35 1.5 white seg=3; s 3.4 0.15 4.8 0.2 white sx=2.6 sy=0.6
    T -1.6 2.6 0.5 palm; T 0.6 2.8 0.5 palm; T 2.6 2.7 0.5 palm; T 4.6 1.4 0.6 palm; T -5.6 1 0.6 broad`,
  uyuni: `ground none
    C 0 0 0 6.6 6.7 0.08 #e9ecee surf=plaster seg=48; hex 0 0.085 0 6 0.75 #d3dade; C 2.2 0.09 2.6 2.4 2.4 0.03 #9fc4d4 surf=water sz=0.6
    K -4 0.05 -1.4 0.95 1.1 snow; K -2.2 0.05 -2.6 1.05 1.25 snow; K -0.2 0.05 -3.4 1.1 1.3 snow; K 1.9 0.05 -2.8 1 1.2 snow; K 3.9 0.05 -1.6 0.95 1.1 snow; K -4.8 0.05 0.8 0.8 0.9 snow
    M -3.6 0 -4 2.6 2.6 #9a6e4c surf=rock foot=#a08a5c rough=0.7 seed=5; L 5 0.7 0 0.1 cactus -4.9 0.9 -3 1.6; cactus -3.4 1.9 -3.4 1.9
    B 0.6 0.4 0.6 2.4 0.75 1.05 #a8452f surf=metal; B 0.35 1.15 0.6 1.5 0.65 0.95 #a8452f surf=metal; Q 0.35 1.2 0.6 1.45 0.5 0.96 2 1 1 black fill=0.85 tall=0.8; C -0.2 0.36 1.08 0.32 0.32 0.2 black rx=90; C 1.4 0.36 1.08 0.32 0.32 0.2 black rx=90; C -0.2 0.36 -0.05 0.32 0.32 0.2 black rx=90; C 1.4 0.36 -0.05 0.32 0.32 0.2 black rx=90; B 0.35 1.8 0.6 1.4 0.2 0.8 darkwood`,
  galapagos: `ground none
    C 0 0 0 6.6 6.6 0.06 lagoon seg=40; M -1.2 0 -2 4.6 4.6 basalt foot=#75803f rough=0.7 seed=5 sharp=1; M 2.8 0 -2.6 3 6.4 basalt foot=#75803f rough=0.8 seed=12 sharp=0.55; C 0 0.02 0.8 5 5.2 0.14 #dcc596 surf=rock sz=0.55
    D -0.8 0.55 2 1.05 #6b6142 surf=rock sy=0.85 sx=1.15; t -0.8 0.6 2 1.1 0.12 #59513a sx=1.15 surf=rock; C -1.6 0.1 2.6 0.22 0.27 0.6 #7d7356; C 0 0.1 2.6 0.22 0.27 0.6 #7d7356; C -1.6 0.1 1.4 0.22 0.27 0.6 #7d7356; C 0 0.1 1.4 0.22 0.27 0.6 #7d7356; I 0.3 0.8 2 1 1.35 2.1 0.15 #8a7f5e; s 1.12 1.45 2.12 0.24 #8a7f5e sx=1.3; s 1.25 1.5 2.32 0.035 dark
    B 2.8 0.3 2.4 1.5 0.24 0.35 #3c3b38 surf=rock ry=20; I 3.4 0.42 2.2 4.1 0.3 1.9 0.07 #3c3b38; s 2 0.48 2.7 0.2 #3c3b38 sx=1.4; s -3.4 0.3 2.2 0.6 basalt sy=0.6; s 4.2 0.3 1.2 0.7 basalt sy=0.6; cactus -3.6 0.3 1 1.6; cactus 1.8 0.3 0.6 1.3; cactus 3.4 0.4 0.4 1.8
    T -4.4 -0.4 0.6 palm`,
  torresdelpaine: `ground none
    M -1.6 0 -2.6 2 13 #a9a096 surf=rock snow=0.1 rough=0.55 seed=5 sharp=0.42; M 0.9 0 -3 1.9 14 #a9a096 surf=rock snow=0.1 rough=0.55 seed=9 sharp=0.42; M 3.2 0 -2.4 1.8 11.4 #a9a096 surf=rock snow=0.1 rough=0.55 seed=13 sharp=0.42
    M 0 0 -2.2 6.8 5.4 #6b6a68 surf=rock snow=0.3 foot=#8a8449 rough=0.8 seed=17; M -4.6 0 -1.4 2.6 6.4 #6b6a68 surf=rock snow=0.35 foot=#8a8449 rough=0.8 seed=21
    C 0 0.02 3.2 4.2 4.3 0.1 #4fa5ad surf=water sz=0.6 seg=36; X s -4.4 0.2 2.6 0.5 rock sy=0.7; s -2.4 0.15 5.4 0.35 rock sy=0.7; s 2 0.15 5.5 0.3 rock sy=0.7
    T -5.6 2.4 0.5 autumn; T 5.4 2 0.6 autumn; T 5.8 0 0.6 autumn; T -6.2 0.6 0.6 pine`,
  nazca: `ground none
    M 0 0 -3.4 7 5.2 #a8794f surf=rock flat=1 rough=0.6 seed=5 sz=0.5; B 0 0.2 0.4 11.6 0.6 7.4 #a8794f surf=rock rx=34; B 0 0.2 0.4 10.8 0.62 6.8 #b88a5c surf=stone rx=34; C 0 0 0 6.4 6.6 0.06 #b88a5c surf=rock
    bird 0.2 0.72 0.75 1.45 #f3e8cd rx=34
    Z 5.6 0 2.6 0.7 0.45 3.4 3 0.06 steel curve=1; B 5.6 3.4 2.6 1.5 0.1 1.5 steel; t 5.6 3.9 2.6 0.75 0.03 steel seg=4; s -4.6 0.2 3.8 0.4 rock sy=0.6`,
  moai: `ground none
    C 0 0 0 6.5 6.6 0.06 lawn; B 0 0 -0.4 11.4 0.9 2.6 darkstone; B 0 0 1.4 11 0.4 1.4 rock
    moai -4.3 0.9 -0.4 3.6; moai -2.15 0.9 -0.4 4.3 hat=1; moai 0 0.9 -0.4 4.9 hat=1; moai 2.2 0.9 -0.4 4.1; moai 4.3 0.9 -0.4 3.7 hat=1
    s -3.4 0.15 3 0.35 rock sy=0.6; s 2.8 0.15 3.4 0.45 rock sy=0.6; s 0.4 0.1 4.4 0.25 rock sy=0.6; T -5.8 -3.6 0.75 palm; T 5.8 -3.6 0.75 palm`,
  obelisco: `B 0 0 0 5 0.35 5 granite cor=0.06; B 0 0.35 0 3.4 0.5 3.4 pale cor=0.06; P 0 0.8 0 2.4 13.6 2.4 pale t=0.62; P 0 14.4 0 1.5 1.3 1.5 pale surf=block; N 0 0.85 1.2 0.6 1.3 granite sq=1; W 0 13 0.8 0.5 0.6 1 1 granite
    R 4 3 o=45 B 0 0 0 1.6 0.45 0.9 jungle surf=leaf; X C -4 0 3.6 0.05 0.07 3.6 black; X s -4 3.7 3.6 0.18 white
    C -2.6 0 3.4 0.04 0.05 3 steel; B -2.1 2.3 3.4 0.95 0.2 0.03 #7fb2d9 surf=paint; B -2.1 2.5 3.4 0.95 0.2 0.03 white; B -2.1 2.7 3.4 0.95 0.2 0.03 #7fb2d9 surf=paint
    B -4.8 0 -3.4 2.8 4.6 2.4 cream cor=0.1; Q -4.8 0.4 -3.4 2.5 3.8 2.4 4 4 3 white; P -4.8 4.6 -3.4 3 1 2.6 slate t=0.7; B 4.8 0 -3.4 2.8 5.2 2.4 cream cor=0.1; Q 4.8 0.4 -3.4 2.5 4.4 2.4 4 5 3 white; P 4.8 5.2 -3.4 3 1 2.6 slate t=0.7
    T -6 1 0.7 broad; T 6 1 0.7 broad`,
  brasilia: `C 0 0 0 5.4 5.6 0.2 concrete seg=40; C 0 0.2 0 5 5 0.06 lagoon seg=40; C 0 0.2 0 3.9 3.9 0.2 concrete seg=40
    O 0 0.4 0 glass 3.5:0 2.9:1.4 2.2:3.2 1.65:5 1.45:6.4 1.6:7.4 seg=32 surf=glass
    R 16 0 rib 0 0.3 0 1 white; t 0 6.6 0 1.6 0.14 white; I 0 7 0 0 9.8 0 0.06 white; B 0 9.1 0 0.9 0.09 0.09 white
    X E -4.4 0 4.4 2.3 bronze; E -2.6 0 5.5 2.3 bronze; E 2.6 0 5.5 2.3 bronze; X B -4.4 0 4.4 0.8 0.2 0.8 concrete; O 5 0 -2.6 concrete 0.3:0 0.36:4 0.6:5.2 seg=10; B 5 5 -2.6 2 0.12 0.3 concrete`,
  peritomoreno: `ground none
    C 0 0 0.6 6.6 6.6 0.06 #5f9fae surf=water seg=40; M -4 0 -4 3.4 8.4 #6b6a68 surf=rock snow=0.5 foot=#6f7a45 rough=0.8 seed=6; M 4 0 -4 3.4 9.4 #6b6a68 surf=rock snow=0.5 foot=#6f7a45 rough=0.8 seed=12
    glacier 0 0 -2 10 4.6 5 ice
    s -2.4 0.15 2.8 0.7 ice sy=0.5; s 1.4 0.12 3.4 0.5 ice sy=0.6; s 3.6 0.12 2.2 0.6 ice sy=0.5; K -0.4 0.05 2.2 0.4 0.7 ice seg=5; L 8 1 0 0 s -3.6 0.05 0.7 0.35 snow sy=0.4
    s 0.4 0.22 4.9 0.35 white sx=3 sy=0.6; B 0.3 0.4 4.9 1.4 0.4 0.5 white; W 0.3 0.45 5.16 1.3 0.3 5 1 white; T -5.8 1.4 0.5 autumn; T 5.8 1.6 0.5 autumn`,
  titicaca: `ground none
    C 0 0 0 6.6 6.6 0.06 #2f6f96 surf=water seg=40; M -3.4 0 -4.4 3.4 4.4 #8a7a58 surf=rock snow=0.25 foot=#8a8449 rough=0.7 seed=5; M 2 0 -4.6 4 5.2 #8a7a58 surf=rock snow=0.3 foot=#8a8449 rough=0.7 seed=9
    C -1.6 0 0.4 3.3 3.4 0.35 #b99f5a surf=leaf seg=26; O -3 0.35 0 thatch 0.85:0 0.8:0.8 0.05:2.1 seg=14; O -1.2 0.35 -1 thatch 0.95:0 0.9:0.9 0.05:2.3 seg=14; O 0.4 0.35 0.2 thatch 0.8:0 0.75:0.75 0.05:2 seg=14; N -3 0.35 0.78 0.42 0.8 wood; N -1.2 0.35 -0.1 0.42 0.85 wood; N 0.4 0.35 0.95 0.42 0.75 wood
    Z -3.6 0.35 1.6 0.4 0.3 2.2 2 0.05 wood curve=1; K -3.6 2.5 1.6 0.55 0.6 thatch seg=8; E -1.6 0.35 1.6 0.95 #b5452f; E -0.8 0.35 1.9 0.9 #3f6fa0
    reedboat 3.2 0.05 2.8 1 thatch; L 11 0.32 0 0.08 tuft 1.8 0 -1.8 1.5 #7f8f45; L 9 0.32 0 0.05 tuft -5.2 0 3.6 1.4 #7f8f45`,
};
