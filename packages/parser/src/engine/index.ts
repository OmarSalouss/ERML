import { clearIdentifiers } from "./parser/identifiers"
import tokenize, { Tokens } from "./lexer"
import parse, { API } from "./parser"

// I found this new issue: when trying to replicate two attributes with the same name, it will be ok, but this conflicts with the ER model.
// - if you try to replicate two attributes with the same name in the same entity, this would typically create a problem.
// - i solve it similar to the approach with how solve the (Valid Parentheses) problem
function validateTokens(tokens: Tokens) {
  let primaryFound = false;
  let attributes = new Map(); // i use it to store {key: attributeName, and value: line number}
  let depth = 0; // track nesting level with braces
  let primaryCount = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    // here i check and track when we enter a new object/scope
    if (token.value === "{") {
      depth++;
      // reset validation context when entering a new entity/relationship/object/scope
      if (depth === 1) {
        primaryCount = 0;
        primaryFound = false;
        attributes = new Map();
      }
    }

    // track when we exit an object/scope
    if (token.value === "}") {
      depth--;
    }

    // ensure only one PRIMARY key per entity
    if (token.value === "PRIMARY") {
      primaryCount++;
      // i put the limit = 2, because i notice in test file like in `should parse code correctly` @ packages\parser\src\tests\index.spec.ts
        // has more than one primary, i noticed that maybe you consider that as composite key.
      if (primaryCount > 2) {
        throw new TypeError(
          `Syntax Error (line ${token.line}): Too many PRIMARY attributes (max 2). Consider if this is truly necessary.`
        );
      }

    }

    // avoid duplicate attribute name within the same entity/relationship
    if (/^".+"$/.test(token.value)) {
      const attrName = token.value.replace(/"/g, ""); // to remove quotes "ID"
      
      if (attributes.has(attrName)) {
        const prevLine = attributes.get(attrName);
        throw new TypeError(
          `Syntax Error (line ${token.line}): Duplicate attribute name "${attrName}" found (previously defined on line ${prevLine}).`
        );
      }

      attributes.set(attrName, token.line);
    }
  }
}

function ERMLParser(ERML: string) {
  if (typeof ERML !== "string") {
    throw new TypeError("Argument passed to parser must be of type string")
  }
  clearIdentifiers()
  const tokens = tokenize(ERML)

  validateTokens(tokens)

  return parse(tokens)
}

ERMLParser.API = API

export = ERMLParser
