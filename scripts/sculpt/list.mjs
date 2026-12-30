import { elephant, giraffe, hippo, rhino, zebra } from "./animals-big.mjs";
import { cheetah, lion, tiger } from "./animals-cats.mjs";
import { bear, kangaroo, panda, rabbit, wolf } from "./animals-forest.mjs";
import { crocodile, flamingo, flamingoBaby, gorilla, koala, monkey, penguin, penguinBaby, seal, sealBaby } from "./animals-more.mjs";
import { ankylo, brachio, diplodocus, parasauro, pteranodon, stego, styraco, triceratops } from "./dinos-four-legs.mjs";
import { allosaurus, carnotaurus, dilophosaurus, gallimimus, pachy, raptor, spino, therizino, trex } from "./dinos-two-legs.mjs";

/** Every animal that can be made, by the name of its file. */
export const CREATURES = {
  ...{ lion, tiger, cheetah, elephant, rhino, hippo, giraffe, zebra, bear, panda, wolf, kangaroo, rabbit, monkey, gorilla, koala, penguin, flamingo, seal, crocodile },
  // young that wear another coat than their parents
  ...{ "penguin-baby": penguinBaby, "flamingo-baby": flamingoBaby, "seal-baby": sealBaby },
  ...{ trex, triceratops, brachio, stego, raptor, ankylo, spino, pteranodon, parasauro, pachy, gallimimus, therizino, allosaurus, carnotaurus, dilophosaurus, diplodocus, styraco },
};
