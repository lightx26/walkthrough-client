import type { FileChange } from "@/types/github";

export interface FileTreeNode {
  name: string;
  path: string;
  children: FileTreeNode[];
  file?: FileChange;
}

export function buildFileTree(files: FileChange[]): FileTreeNode[] {
  const root: FileTreeNode = { name: "", path: "", children: [] };

  for (const file of files) {
    const parts = file.filename.split("/");
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const path = parts.slice(0, i + 1).join("/");

      let child = current.children.find((c) => c.name === part);
      if (!child) {
        child = { name: part, path, children: [] };
        if (isFile) child.file = file;
        current.children.push(child);
      }
      current = child;
    }
  }

  sortTree(root.children);
  return flattenSingleChildDirs(root.children);
}

function sortTree(nodes: FileTreeNode[]) {
  nodes.sort((a, b) => {
    const aIsDir = !a.file;
    const bIsDir = !b.file;
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const node of nodes) {
    if (node.children.length > 0) sortTree(node.children);
  }
}

function flattenSingleChildDirs(nodes: FileTreeNode[]): FileTreeNode[] {
  return nodes.map((node) => {
    if (!node.file && node.children.length === 1 && !node.children[0].file) {
      const child = node.children[0];
      const merged: FileTreeNode = {
        name: `${node.name}/${child.name}`,
        path: child.path,
        children: child.children,
        file: child.file,
      };
      // Continue flattening recursively
      const [flattened] = flattenSingleChildDirs([merged]);
      return flattened;
    }
    return {
      ...node,
      children:
        node.children.length > 0 ? flattenSingleChildDirs(node.children) : [],
    };
  });
}
