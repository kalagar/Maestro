const { rebrand } = require("./rebrand.ts");

/** The rebrand plugin for Metro. List it last, so GT hashes the original messages first. */
module.exports = ({ types: t }) => {
  const swap = (node, key) => {
    const next = typeof node[key] === "string" ? rebrand(node[key]) : node[key];
    if (next === node[key]) return;
    node[key] = next;
    delete node.extra;
  };
  const text = {
    StringLiteral: ({ node }) => {
      if (node.value === "T3") node.value = "FA";
      else swap(node, "value");
      if (node.extra && node.extra.rawValue !== node.value) delete node.extra;
    },
    JSXText: ({ node }) => {
      if (node.value.trim() === "T3") node.value = node.value.replace("T3", "FA");
      else swap(node, "value");
      delete node.extra;
    },
    TemplateElement: ({ node }) => {
      swap(node.value, "raw");
      swap(node.value, "cooked");
    },
  };
  // GT looks translations up by a hash of upstream's English source.
  const hash = {
    CallExpression({ node }) {
      if (!t.isIdentifier(node.callee, { name: "utf8ToBytes" })) return;
      if (!t.isIdentifier(node.arguments[0], { name: "string" })) return;
      node.arguments[0] = t.callExpression(
        t.memberExpression(node.arguments[0], t.identifier("replace")),
        [t.regExpLiteral("FA([ -])Code", "g"), t.stringLiteral("T3$1Code")],
      );
    },
  };
  return {
    name: "foobar-rebrand",
    visitor: {
      Program: {
        exit(path, state) {
          const file = state.filename ?? "";
          if (!/[\\/]node_modules[\\/]/.test(file)) path.traverse(text);
          else if (/[\\/]generaltranslation[\\/]/.test(file)) path.traverse(hash);
        },
      },
    },
  };
};
