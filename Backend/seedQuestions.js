import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import mongoose from "mongoose";
import TestModel from "./Model/test.model.js";      // -> 'questions' collection (MCQ)
import FtoFModel from "./Model/ftof.model.js";     // -> 'ftof' collection (face-to-face)

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  throw new Error("MONGO_URI not found in .env");
}

/* -------------------------------------------------------------------------- */
/*  SAMPLE MCQ QUESTIONS  ->  'questions' collection (test.model.js)          */
/*  Schema: category(String), question(String), options([String]),            */
/*          answer(String), explanation(String)                               */
/* -------------------------------------------------------------------------- */
const mcqQuestions = [
  {
    category: "JavaScript",
    question: "Which keyword is used to declare a block-scoped variable in JavaScript?",
    options: ["var", "let", "function", "class"],
    answer: "let",
    explanation: "`let` declares a block-scoped local variable, whereas `var` is function-scoped."
  },
  {
    category: "JavaScript",
    question: "What is the output of `typeof null` in JavaScript?",
    options: ["null", "object", "undefined", "number"],
    answer: "object",
    explanation: "Due to a long-standing bug in JavaScript, `typeof null` returns \"object\"."
  },
  {
    category: "JavaScript",
    question: "Which method adds one or more elements to the end of an array and returns the new length?",
    options: ["push()", "pop()", "shift()", "unshift()"],
    answer: "push()",
    explanation: "`push()` appends elements to the end of an array and returns the new array length."
  },
  {
    category: "JavaScript",
    question: "Which operator performs strict equality comparison (value AND type) in JavaScript?",
    options: ["==", "===", "!=", "="],
    answer: "===",
    explanation: "`===` compares both value and type without type coercion."
  },
  {
    category: "JavaScript",
    question: "Which of the following is NOT a JavaScript data type?",
    options: ["String", "Boolean", "Float", "Undefined"],
    answer: "Float",
    explanation: "JavaScript has a single `Number` type; there is no separate `Float` type."
  },
  {
    category: "React",
    question: "Which React Hook is used to manage state in a functional component?",
    options: ["useEffect", "useState", "useRef", "useContext"],
    answer: "useState",
    explanation: "`useState` lets you add React state to functional components."
  },
  {
    category: "React",
    question: "What is the purpose of the `key` prop in React lists?",
    options: [
      "To style the element",
      "To help React identify which items changed",
      "To make the component reusable",
      "To pass data to child components"
    ],
    answer: "To help React identify which items changed",
    explanation: "Keys help React identify which items have changed, are added, or are removed."
  },
  {
    category: "React",
    question: "Which Hook runs side effects after render in React?",
    options: ["useState", "useEffect", "useMemo", "useCallback"],
    answer: "useEffect",
    explanation: "`useEffect` accepts an imperative, possibly effectful function for side effects."
  },
  {
    category: "Node.js",
    question: "Which built-in module is used to create a web server in Node.js?",
    options: ["fs", "path", "http", "url"],
    answer: "http",
    explanation: "The `http` module allows Node.js to transfer data over HTTP and create servers."
  },
  {
    category: "Node.js",
    question: "What does `npm` stand for in the Node.js ecosystem?",
    options: [
      "Node Package Manager",
      "Node Project Manager",
      "Node Packaged Modules",
      "None of the above"
    ],
    answer: "Node Package Manager",
    explanation: "`npm` is the default package manager for Node.js, standing for Node Package Manager."
  },
  {
    category: "HTML/CSS",
    question: "Which CSS property is used to change the text color of an element?",
    options: ["color", "background-color", "text-color", "font-color"],
    answer: "color",
    explanation: "The `color` property sets the foreground text color of an element."
  },
  {
    category: "HTML/CSS",
    question: "Which HTML element is used to define the largest heading?",
    options: ["<h6>", "<h1>", "<heading>", "<head>"],
    answer: "<h1>",
    explanation: "`<h1>` defines the most important (largest) heading; `<h6>` is the least important."
  },
  {
    category: "Database",
    question: "Which SQL statement is used to retrieve data from a database?",
    options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
    answer: "SELECT",
    explanation: "`SELECT` is used to query and retrieve data from one or more tables."
  },
  {
    category: "Database",
    question: "Which NoSQL database is this application built on?",
    options: ["MySQL", "PostgreSQL", "MongoDB", "Redis"],
    answer: "MongoDB",
    explanation: "This project uses MongoDB (Mongoose) as its database."
  },
  {
    category: "Java",
    question: "Which keyword is used to inherit a class in Java?",
    options: ["extends", "implements", "import", "super"],
    answer: "extends",
    explanation: "`extends` is used to inherit from a superclass; `implements` is for interfaces."
  },
  {
    category: "Python",
    question: "Which keyword is used to define a function in Python?",
    options: ["def", "function", "func", "define"],
    answer: "def",
    explanation: "`def` is the keyword used to define a function in Python."
  }
];

/* -------------------------------------------------------------------------- */
/*  SAMPLE FACE-TO-FACE QUESTIONS  ->  'ftof' collection (ftof.model.js)      */
/*  Schema: question(String), answer(String), keywords([String]),             */
/*          difficulty("easy"|"medium"|"hard"), topic(String)                 */
/* -------------------------------------------------------------------------- */
const ftofQuestions = [
  {
    question: "Explain the difference between `let`, `const`, and `var` in JavaScript.",
    answer: "`var` is function-scoped and can be redeclared and updated. `let` is block-scoped, can be updated but not redeclared in the same scope. `const` is block-scoped and cannot be updated or redeclared.",
    keywords: ["block-scoped", "function-scoped", "redeclare", "update", "const"],
    difficulty: "easy",
    topic: "JavaScript Fundamentals"
  },
  {
    question: "What is a closure in JavaScript, and give a practical use case?",
    answer: "A closure is a function that remembers variables from its outer lexical scope even after the outer function has returned. Practical use cases include data privacy (module pattern), function factories, and maintaining state in asynchronous callbacks.",
    keywords: ["closure", "lexical scope", "outer function", "data privacy", "callback"],
    difficulty: "medium",
    topic: "JavaScript Advanced"
  },
  {
    question: "How does React's virtual DOM improve performance?",
    answer: "React maintains a lightweight virtual representation of the real DOM. On state change, React diffs the virtual DOM against the previous version and applies only the necessary updates to the real DOM, minimizing expensive DOM manipulations.",
    keywords: ["virtual DOM", "diffing", "reconciliation", "DOM manipulation", "performance"],
    difficulty: "medium",
    topic: "React Internals"
  },
  {
    question: "What are Promises in JavaScript and how do they handle asynchronous operations?",
    answer: "A Promise is an object representing the eventual completion (or failure) of an asynchronous operation. It can be in one of three states: pending, fulfilled, or rejected, and provides `.then()`, `.catch()`, and `.finally()` methods.",
    keywords: ["Promise", "pending", "fulfilled", "rejected", "async", "await"],
    difficulty: "easy",
    topic: "JavaScript Asynchronous"
  },
  {
    question: "Explain REST API principles and common HTTP methods.",
    answer: "REST (Representational State Transfer) is an architectural style using stateless communication over HTTP. Common methods: GET (retrieve), POST (create), PUT/PATCH (update), DELETE (remove). Resources are identified by URLs and typically exchanged in JSON.",
    keywords: ["REST", "stateless", "GET", "POST", "PUT", "DELETE", "JSON", "HTTP"],
    difficulty: "medium",
    topic: "Web APIs"
  },
  {
    question: "What is Node.js and what is the event loop?",
    answer: "Node.js is a JavaScript runtime built on Chrome's V8 engine. The event loop is a mechanism that allows Node.js to perform non-blocking I/O operations by offloading tasks to the system kernel and executing callbacks when operations complete.",
    keywords: ["Node.js", "V8", "event loop", "non-blocking", "I/O", "callback"],
    difficulty: "easy",
    topic: "Node.js Internals"
  },
  {
    question: "What is the difference between SQL and NoSQL databases?",
    answer: "SQL databases are relational, table-based, use structured query language, and follow ACID with fixed schemas. NoSQL databases are non-relational, document/key-value/graph-based, have dynamic schemas, and scale horizontally more easily.",
    keywords: ["SQL", "NoSQL", "relational", "schema", "ACID", "horizontal scaling"],
    difficulty: "easy",
    topic: "Databases"
  },
  {
    question: "Describe the CSS box model and its components.",
    answer: "The CSS box model consists of content, padding, border, and margin. The total width/height of an element is calculated from these four areas, affecting layout and spacing on the page.",
    keywords: ["content", "padding", "border", "margin", "box model"],
    difficulty: "easy",
    topic: "CSS"
  },
  {
    question: "What is JWT authentication and how does it work?",
    answer: "JSON Web Token (JWT) is a compact, URL-safe means of representing claims. The server issues a signed token after login; the client sends it in the Authorization header on subsequent requests, and the server verifies the signature to authenticate.",
    keywords: ["JWT", "token", "Authentication", "Authorization header", "signature", "stateless"],
    difficulty: "medium",
    topic: "Authentication"
  },
  {
    question: "Explain CORS and how to handle it in a web application.",
    answer: "CORS (Cross-Origin Resource Sharing) is a browser security feature that restricts cross-origin HTTP requests. Servers opt in by sending `Access-Control-Allow-Origin` headers, and browsers enforce preflight OPTIONS requests for certain requests.",
    keywords: ["CORS", "cross-origin", "Access-Control-Allow-Origin", "preflight", "browser security"],
    difficulty: "medium",
    topic: "Web Security"
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(" MongoDB connected for seeding");

    // Clear existing question collections so re-running gives a fresh seed
    const deletedMCQ = await TestModel.deleteMany({});
    const deletedFtoF = await FtoFModel.deleteMany({});
    console.log(` Cleared ${deletedMCQ.deletedCount} MCQ questions`);
    console.log(` Cleared ${deletedFtoF.deletedCount} face-to-face questions`);

    // Insert sample questions
    const insertedMCQ = await TestModel.insertMany(mcqQuestions);
    const insertedFtoF = await FtoFModel.insertMany(ftofQuestions);
    console.log(` Inserted ${insertedMCQ.length} MCQ questions into 'questions' collection`);
    console.log(` Inserted ${insertedFtoF.length} face-to-face questions into 'ftof' collection`);

    // Verify counts
    const mcqCount = await TestModel.countDocuments({});
    const ftofCount = await FtoFModel.countDocuments({});
    console.log(`\n Verification: 'questions' = ${mcqCount} docs, 'ftof' = ${ftofCount} docs`);

    // Print a sample of each to confirm schema/types
    console.log("\n Sample MCQ:", JSON.stringify(insertedMCQ[0], null, 2));
    console.log("\n Sample FtoF:", JSON.stringify(insertedFtoF[0], null, 2));

    await mongoose.connection.close();
    console.log("\n Seeding complete. Connection closed.");
  } catch (error) {
    console.error(" Seeding error:", error);
    process.exit(1);
  }
}

seed();
