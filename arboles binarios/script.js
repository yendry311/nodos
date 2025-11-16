class Node {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.x = 0;
    this.y = 0;
  }
}

class BST {
  constructor() {
    this.root = null;
  }

  insert(value) {
    const newNode = new Node(value);
    if (!this.root) {
      this.root = newNode;
      return;
    }
    let cur = this.root;
    while (true) {
      if (value === cur.value) return; // no duplicates
      if (value < cur.value) {
        if (!cur.left) { cur.left = newNode; return; }
        cur = cur.left;
      } else {
        if (!cur.right) { cur.right = newNode; return; }
        cur = cur.right;
      }
    }
  }

  search(value) {
    let cur = this.root;
    while (cur) {
      if (value === cur.value) return cur;
      cur = value < cur.value ? cur.left : cur.right;
    }
    return null;
  }

  delete(value) {
    this.root = this._deleteRec(this.root, value);
  }

  _deleteRec(node, value) {
    if (!node) return null;
    if (value < node.value) node.left = this._deleteRec(node.left, value);
    else if (value > node.value) node.right = this._deleteRec(node.right, value);
    else {
      // node found
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      // two children: replace with inorder successor
      let succ = this._minNode(node.right);
      node.value = succ.value;
      node.right = this._deleteRec(node.right, succ.value);
    }
    return node;
  }

  _minNode(node) {
    while (node.left) node = node.left;
    return node;
  }

  inorder() { return this._inorder(this.root, []); }
  _inorder(node, acc) { if (!node) return acc; this._inorder(node.left, acc); acc.push(node.value); this._inorder(node.right, acc); return acc; }

  preorder() { return this._preorder(this.root, []); }
  _preorder(node, acc) { if (!node) return acc; acc.push(node.value); this._preorder(node.left, acc); this._preorder(node.right, acc); return acc; }

  postorder() { return this._postorder(this.root, []); }
  _postorder(node, acc) { if (!node) return acc; this._postorder(node.left, acc); this._postorder(node.right, acc); acc.push(node.value); return acc; }
}

// Visualización
const svg = document.getElementById('treeSvg');
const status = document.getElementById('status');
const inorderEl = document.getElementById('inorder');
const preorderEl = document.getElementById('preorder');
const postorderEl = document.getElementById('postorder');

const tree = new BST();

function updateTraversals() {
  inorderEl.textContent = tree.inorder().join(', ');
  preorderEl.textContent = tree.preorder().join(', ');
  postorderEl.textContent = tree.postorder().join(', ');
}

function layoutTree() {
  let x = 0;
  function dfs(node, depth) {
    if (!node) return;
    dfs(node.left, depth + 1);
    node.x = x * 80 + 40; // spacing
    node.y = depth * 80 + 40;
    x++;
    dfs(node.right, depth + 1);
  }
  dfs(tree.root, 0);
}

function clearSvg() { while (svg.firstChild) svg.removeChild(svg.firstChild); }

function render(foundValue = null) {
  clearSvg();
  if (!tree.root) return;
  layoutTree();

  // draw edges
  function drawEdges(node) {
    if (!node) return;
    if (node.left) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', node.x);
      line.setAttribute('y1', node.y);
      line.setAttribute('x2', node.left.x);
      line.setAttribute('y2', node.left.y);
      line.setAttribute('class', 'edge');
      svg.appendChild(line);
    }
    if (node.right) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', node.x);
      line.setAttribute('y1', node.y);
      line.setAttribute('x2', node.right.x);
      line.setAttribute('y2', node.right.y);
      line.setAttribute('class', 'edge');
      svg.appendChild(line);
    }
    drawEdges(node.left);
    drawEdges(node.right);
  }
  drawEdges(tree.root);

  // draw nodes
  function drawNode(node) {
    if (!node) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
    g.setAttribute('class', 'node');

    if (foundValue !== null && node.value === foundValue) g.classList.add('found');

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('r', 20);
    g.appendChild(circle);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.textContent = String(node.value);
    g.appendChild(text);

    svg.appendChild(g);
    drawNode(node.left);
    drawNode(node.right);
  }
  drawNode(tree.root);
}

// UI hooks
document.getElementById('insertBtn').addEventListener('click', () => {
  const v = Number(document.getElementById('valueInput').value);
  if (!Number.isFinite(v)) { status.textContent = 'Estado: introduce un número válido'; return; }
  tree.insert(v);
  status.textContent = `Estado: insertado ${v}`;
  updateTraversals();
  render();
});

document.getElementById('deleteBtn').addEventListener('click', () => {
  const v = Number(document.getElementById('valueInput').value);
  if (!Number.isFinite(v)) { status.textContent = 'Estado: introduce un número válido'; return; }
  tree.delete(v);
  status.textContent = `Estado: eliminado ${v}`;
  updateTraversals();
  render();
});

document.getElementById('searchBtn').addEventListener('click', () => {
  const v = Number(document.getElementById('valueInput').value);
  if (!Number.isFinite(v)) { status.textContent = 'Estado: introduce un número válido'; return; }
  const found = tree.search(v);
  if (found) {
    status.textContent = `Estado: encontrado ${v}`;
    render(v);
  } else {
    status.textContent = `Estado: ${v} no encontrado`;
    render();
  }
});

document.getElementById('clearBtn').addEventListener('click', () => {
  tree.root = null;
  status.textContent = 'Estado: árbol limpio';
  updateTraversals();
  render();
});

// optional: add some initial nodes for demo
[50, 30, 70, 20, 40, 60, 80].forEach(n => tree.insert(n));
updateTraversals();
render();
