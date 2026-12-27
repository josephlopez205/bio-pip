import { Dig, Move } from "./Dig";
import { Pick } from "./Pick";
import { Pip } from "./Pip";
import { Checkpoint } from "./Checkpoint";
import { DigDeeper } from "./DigDeeper";
import { Term } from "./Glossary";
import { RecapCard } from "./RecapCard";
import {
  AlignedSequences,
  Matrix,
  Plot,
  TreeCanvas,
  TreeCompare,
  SequencePairCompare,
  JCCurvePlot,
  DistanceMatrixBuilder,
  BootstrapRunner,
} from "@/widgets";
import { RTasks, RWatch } from "@/widgets/RTasks";
import { WakeR } from "@/widgets/WakeR";
import { Notebook } from "../../lessons/r-first-words/widgets/Notebook";
import { UpgmaDig } from "../../lessons/phylogenetic-trees/widgets/UpgmaDig";
import { NjDig } from "../../lessons/phylogenetic-trees/widgets/NjDig";
import { RateVariationLab } from "../../lessons/phylogenetic-trees/widgets/RateVariationLab";
import { TreeGuessBoard } from "../../lessons/phylogenetic-trees/widgets/TreeGuessBoard";
import { EvolutionSimulatorLite } from "../../lessons/phylogenetic-trees/widgets/EvolutionSimulatorLite";

/**
 * Global component registry passed to MDXProvider, so every lesson MDX file
 * can write `<Pip say="..." />`, `<UpgmaDig dataset="..." />`, etc.
 * without an explicit import.
 */
export const mdxComponents = {
  Dig,
  Move,
  Pick,
  Pip,
  Checkpoint,
  DigDeeper,
  Term,
  RecapCard,
  AlignedSequences,
  Matrix,
  Plot,
  TreeCanvas,
  TreeCompare,
  SequencePairCompare,
  JCCurvePlot,
  DistanceMatrixBuilder,
  BootstrapRunner,
  UpgmaDig,
  NjDig,
  EvolutionSimulatorLite,
  RateVariationLab,
  TreeGuessBoard,
  RTasks,
  RWatch,
  WakeR,
  Notebook,
};
