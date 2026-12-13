export interface TreeNode {
  id: string;
  members: string[]; // leaf taxa under this node
  height: number; // distance from leaves (ultrametric for UPGMA; branch length for NJ)
  children?: [TreeNode, TreeNode];
  branchLengths?: [number, number]; // NJ: length of each child's edge
}

export function leaf(taxon: string): TreeNode {
  return { id: taxon, members: [taxon], height: 0 };
}
