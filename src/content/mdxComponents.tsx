import { Pip } from "./Pip";
import { Checkpoint } from "./Checkpoint";
import { Predict } from "./Predict";
import { DigDeeper } from "./DigDeeper";
import { Term } from "./Glossary";
import { RecapCard } from "./RecapCard";
import { Quiz } from "./Quiz";
import { GardenReward } from "./GardenReward";
import {
  Matrix,
  SequenceView,
  TreeCanvas,
  Plot,
  SequencePairCompare,
  JCCurvePlot,
  DistanceMatrixBuilder,
  BootstrapRunner,
  TreeCompare,
} from "@/widgets";
import { UpgmaPlayground } from "../../lessons/phylogenetic-trees/widgets/UpgmaPlayground";
import { NjPlayground } from "../../lessons/phylogenetic-trees/widgets/NjPlayground";
import { RateVariationLab } from "../../lessons/phylogenetic-trees/widgets/RateVariationLab";
import { TreeGuessBoard } from "../../lessons/phylogenetic-trees/widgets/TreeGuessBoard";
import { EvolutionSimulatorLite } from "../../lessons/phylogenetic-trees/widgets/EvolutionSimulatorLite";

/**
 * Global component registry passed to MDXProvider, so every lesson MDX file
 * can write `<Pip say="..." />`, `<UpgmaPlayground dataset="..." />`, etc.
 * without an explicit import — matching the authoring example in PLAN.md 5.4.
 */
export const mdxComponents = {
  Pip,
  Checkpoint,
  Predict,
  DigDeeper,
  Term,
  RecapCard,
  Quiz,
  GardenReward,
  Matrix,
  SequenceView,
  TreeCanvas,
  Plot,
  SequencePairCompare,
  JCCurvePlot,
  DistanceMatrixBuilder,
  BootstrapRunner,
  TreeCompare,
  UpgmaPlayground,
  NjPlayground,
  EvolutionSimulatorLite,
  RateVariationLab,
  TreeGuessBoard,
};
