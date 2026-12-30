/** Shape scripts (components/scene/shapeKit.ts) for the places of Oceania. */
export const OCEANIA_SHAPES: Record<string, string> = {
  opera: `ground none
    B 0 0 2 13 0.06 9 water; B 0 0 -0.4 11.4 1.3 6.2 #b98d72 surf=block cor=0.1; L 7 0 0.18 -0.3 B 0 0 3.9 8 0.18 0.35 #c79c80 surf=stone; W 0 0.3 2.72 10.6 0.7 16 1 white
    shells 0 0 0 1 white`,
  uluru: `ground none
    C 0 0 0 6.6 6.7 0.05 #b5683f surf=rock
    M 0 0 -0.6 6.8 5 #a9512f surf=rock flat=1 rough=0.45 seed=6 sz=0.62; M 1.8 0 -0.4 4.4 5.5 #a9512f surf=rock flat=1 rough=0.45 seed=9 sz=0.7
    s -4.4 0.15 3.6 0.35 redrock sy=0.6; s 3.2 0.15 4.2 0.45 redrock sy=0.6
    R 9 5.2 o=14 tuft 0 0 1 0.6 #9a8f4e; L 7 1.3 0 0.2 tuft -4.2 0 3.6 0.48 #a89a58
    T -5.4 3.4 0.5 acacia; T 5 3.6 0.55 acacia; T 1.2 5.2 0.4 acacia`,
  barrierreef: `ground none
    C 0 0 0 6.6 6.6 0.05 lagoon seg=40; M -2.4 0 -2.2 3 0.9 #e8dcb8 rough=0.3 flat=0.9 seed=3 foot=#e8dcb8; C 2.2 0.02 1.2 3 3 0.05 #7fd6cc surf=water
    R 9 1.4 s 2.6 0.2 1.6 0.4 #d9745f sy=0.7 surf=rock; R 6 2.3 o=20 s 2.6 0.15 1.6 0.5 #c9a04c sy=0.6 surf=rock; R 7 2.9 s 2.2 0.1 1.2 0.35 #8f5fa0 sy=0.8 surf=rock
    R 5 0.7 O 2.6 0.1 1.6 #e08a94 0.1:0 0.14:0.4 0.5:0.8 0.55:0.86 seg=10
    I -3 0.1 2.6 -3.3 1 2.6 0.09 #d9745f; I -3 0.1 2.6 -2.6 0.9 2.8 0.08 #d9745f; I -3 0.1 2.6 -3 0.8 2.2 0.07 #d9745f; I -3.2 0.6 2.6 -3.6 0.9 2.8 0.06 #d9745f; s -4 0.15 1.4 0.5 #6f9f5a sy=0.6 surf=rock; O -1.4 0.1 3.4 #c98fb4 0.08:0 0.12:0.5 0.6:0.9 0.62:0.95 seg=12
    s 0.2 0.4 -0.2 0.55 #3f6b52 sy=0.5 sz=1.25; s 0.2 0.45 0.6 0.2 #7d8f58
    s 0 0.25 4.8 0.5 white sx=3.4 sy=0.6; B -0.2 0.45 4.8 1.6 0.5 0.8 white; W -0.2 0.5 5.22 1.5 0.35 4 1 white; B -0.2 1 4.8 1.8 0.07 1 white
    T -3 -2.6 0.8 palm; T -1.8 -2 0.7 palm; T -3.4 -1.4 0.65 palm`,
  harbourbridge: `ground none
    B 0 0 0 13 0.06 8 water
    X B -5.4 0 1.3 1.5 7 1.1 ashlar cor=0.1; X B -5.4 0 -1.3 1.5 7 1.1 ashlar cor=0.1; X B -5.4 0 0 2.4 2.6 4.2 ashlar cor=0.1
    B 0 2.9 0 13 0.3 2.5 grey; B 0 3.2 1.2 13 0.4 0.08 steel; B 0 3.2 -1.2 13 0.4 0.08 steel; L 20 0.62 0 0 B -5.9 3.2 0 0.4 0.03 0.06 white
    arch 0 0 1 1 #6d757a; arch 0 0 -1 1 #6d757a
    s 2.4 0.2 3 0.35 white sx=3 sy=0.6; B 2.2 0.4 3 1.2 0.35 0.5 #3f7a58; B 2.2 0.75 3 1.4 0.05 0.6 cream; I -2.6 0.1 2.6 -2.6 2 2.6 0.03 white; K -2.45 0.35 2.6 0.45 1.6 white seg=3; s -2.6 0.15 2.6 0.2 white sx=2.6 sy=0.7`,
  hobbiton: `ground none
    D -2.7 0 -0.8 3.6 lawn sy=1.02; D 2.8 0 -1.1 3.9 lawn sy=1.06; D 0 0 0.6 6.4 lawn sy=0.14 surf=leaf
    C -2.6 1.5 0.8 1.1 1.1 1.6 cream rx=90; C -2.6 1.5 2.55 0.72 0.72 0.12 #3f7a4b surf=wood rx=90; t -2.6 1.5 2.72 0.76 0.1 wood rx=0; s -2.6 1.5 2.72 0.07 gold
    C -1 1.6 1.6 0.36 0.36 0.9 pane rx=90; t -1 1.6 2.05 0.38 0.07 wood rx=0; C -4.1 1.6 1.4 0.32 0.32 0.9 pane rx=90; t -4.1 1.6 1.86 0.34 0.07 wood rx=0; B -2.9 3.3 -0.8 0.45 1.1 0.45 brick cor=0.06
    C 2.8 1.6 1.3 1 1 1.4 cream rx=90; C 2.8 1.6 2.68 0.66 0.66 0.12 #a8452f surf=wood rx=90; t 2.8 1.6 2.84 0.7 0.1 wood rx=0; s 2.8 1.6 2.84 0.07 gold; C 4.2 1.7 1.4 0.32 0.32 1 pane rx=90; t 4.2 1.7 1.92 0.34 0.07 wood rx=0; B 3.4 3.8 -1.2 0.45 1 0.45 brick cor=0.06
    L 7 0 -0.12 0.45 B -2.6 0.85 3 1 0.1 0.36 grey; L 6 0 -0.12 0.45 B 2.8 0.8 2.9 1 0.1 0.36 grey; L 9 0.45 0 0 B -5.6 0.4 4.2 0.08 0.8 0.08 wood; B -3.8 0.95 4.2 3.8 0.07 0.05 wood; L 7 0.45 0 0 B 3.6 0.3 4.1 0.08 0.8 0.08 wood; B 4.95 0.85 4.1 2.9 0.07 0.05 wood
    L 8 0.5 0 0 s -5.3 0.75 3.9 0.17 #c9708a; L 6 0.5 0 0 s 3.7 0.7 3.8 0.17 #d8a43a; L 6 0.5 0 0 s -5 0.7 3.6 0.2 jungle; T 0.2 -3.6 1.1 broad; T -5.8 -2.4 0.8 broad; T 0.4 2.8 0.45 broad`,
  milford: `ground none
    C 0 0 0 6.6 6.6 0.06 #2d6070 surf=water seg=40
    M 0.4 0 -2.8 3.3 12 #5f665e surf=rock snow=0.2 foot=jungle rough=0.8 seed=6 sharp=0.95; M -4.4 0 -1.2 2.6 8.6 #5f665e surf=rock foot=jungle rough=0.8 seed=11 sharp=0.75; M 4.7 0 -0.8 2.3 7 #5f665e surf=rock foot=jungle rough=0.8 seed=19 sharp=0.75
    B -3.1 0.1 0.6 0.35 4.2 0.2 falls rx=-14; B -3.05 0 1.1 0.8 0.25 0.6 snow; B 3.6 0.1 0.9 0.22 3 0.16 falls rx=-14
    s 0.6 0.3 3.4 0.42 white sx=3.2 sy=0.65; B 0.4 0.5 3.4 1.8 0.45 0.65 white; W 0.4 0.55 3.74 1.7 0.35 6 1 white; B 0.2 0.95 3.4 1.2 0.35 0.5 white; C -0.2 1.3 3.4 0.09 0.09 0.35 signal
    T -5.2 1.6 0.5 pine; T 5.4 1.6 0.5 pine; T -4.4 2.4 0.4 pine`,
  skytower: `B 0 0 0 6.4 2 5 glass cor=0.08 trim=white; B 2.4 2 -0.4 1.6 2 3 glass; O 0 0 0 concrete 1:0 0.75:1.6 0.62:4 0.6:12 0.95:12.6 seg=20; R 8 0 I 1.7 2 0 0.62 4.4 0 0.13 concrete
    O 0 12.5 0 white 0.9:0 1.9:0.7 2:0.9; C 0 13.4 0 1.9 1.9 0.6 glass seg=28; C 0 14 0 2.1 2.1 0.16 white seg=28; C 0 14.16 0 1.6 1.7 0.55 glass seg=28; C 0 14.7 0 1.75 1.75 0.12 white seg=28; O 0 14.8 0 white 1.3:0 0.7:0.7 0.55:1 0.5:1.5 seg=20; C 0 16.3 0 0.8 0.8 0.14 white; C 0 16.4 0 0.22 0.34 2 steel; C 0 18.4 0 0.1 0.16 1.6 signal; C 0 20 0 0.03 0.06 1.2 white
    T -5 2 0.8 broad; T 5.4 2 0.8 palm; T -4.6 -3.6 0.9 broad`,
  twelveapostles: `ground none
    C 0 0 0 6.6 6.6 0.06 #3d8a98 surf=water seg=40; M 0 0 -4.6 7 5.4 #cfa66a surf=rock cap=lawn snow=0.16 flat=1 rough=0.7 sz=0.3 seed=7; M -3.4 0 -4.8 3.6 4.8 #cfa66a surf=rock cap=lawn snow=0.16 flat=1 rough=0.8 sz=0.5 seed=2; C 0 0.02 -3 5 5 0.08 #dcc596 surf=rock sz=0.4
    M -3.4 0 -0.6 1.25 5 #cfa66a surf=rock flat=1 rough=0.9 seed=3; M -0.6 0 0.6 1 4.2 #cfa66a surf=rock flat=1 rough=0.9 seed=5; M 2 0 -0.8 1.35 5.6 #cfa66a surf=rock flat=1 rough=0.9 seed=8; M 4.4 0 1 0.95 3.6 #cfa66a surf=rock flat=1 rough=0.9 seed=13; M -4.7 0 2.2 0.7 2 #cfa66a surf=rock flat=1 rough=0.9 seed=16; M 1.4 0 3 0.5 1.3 #cfa66a surf=rock flat=1 rough=0.9 seed=20
    t -3.4 0.07 -0.6 1.5 0.06 snow; t -0.6 0.07 0.6 1.25 0.06 snow; t 2 0.07 -0.8 1.6 0.06 snow; t 4.4 0.07 1 1.2 0.06 snow; t -4.7 0.07 2.2 0.9 0.05 snow; t 1.4 0.07 3 0.7 0.05 snow`,
  borabora: `ground none
    C 0 0 0 6.7 6.7 0.05 lagoon seg=40; C 0 0.01 1.6 4.2 4.2 0.06 #7fd6cc surf=water
    M 0.6 0 -3 3.8 6.8 #5b5f50 surf=rock foot=jungle rough=0.8 seed=9 sharp=1.1; M -2 0 -3 3.2 3 #5b5f50 surf=rock foot=jungle rough=0.7 seed=4; C 0 0 -2.6 5 5.2 0.16 #ecdcb2 surf=rock sz=0.55
    B 0 0.55 2.4 0.7 0.09 7 wood; L 8 0 0 0.95 X C -0.32 0 -0.9 0.05 0.05 0.95 darkwood
    X B -1.9 0.55 1 3.2 0.09 0.6 wood; X B -1.9 0.55 3.6 3.2 0.09 0.6 wood
    X B -3.6 0.55 1 2 0.12 2 wood; X B -3.6 0.67 1 1.5 0.95 1.5 wood; X K -3.6 1.55 1 1.55 1.6 thatch seg=8; X N -3.6 0.7 1.77 0.55 0.8 cream sq=1; X R 4 1 o=45 C -3.6 0 1 0.07 0.07 0.6 darkwood
    X B -3.6 0.55 3.6 2 0.12 2 wood; X B -3.6 0.67 3.6 1.5 0.95 1.5 wood; X K -3.6 1.55 3.6 1.55 1.6 thatch seg=8; X N -3.6 0.7 4.37 0.55 0.8 cream sq=1; X R 4 1 o=45 C -3.6 0 3.6 0.07 0.07 0.6 darkwood
    T -3.8 -1.6 0.7 palm; T 3.8 -1.6 0.75 palm; T -0.6 -0.9 0.6 palm; T 1.8 -1 0.65 palm`,
};
