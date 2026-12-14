/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Ownership", "Every value has exactly one variable responsible for it.", "A compile-time discipline: one owner per value, ownership may move, and the value is dropped when its owner goes out of scope.", "main owns orders until it moves it into archive()."),
    g("Move", "Handing a value to a new owner; the old name can no longer use it.", "Transfer of ownership by assignment, argument passing or return; a bitwise copy of the value's stack representation, with the source marked uninitialised.", "let n = archive(orders);"),
    g("Copy", "Small types that are duplicated instead of moved.", "A marker trait for types whose bitwise copy is a valid independent value; requires no Drop and no owned heap data.", "let y = x; for an i64 leaves both usable."),
    g("Clone", "An explicit, possibly expensive copy.", "A trait with fn clone(&self) -> Self; for Vec and String it allocates and copies the heap contents (deep copy).", "orders.clone(): +140 MB, about 110 ms."),
    g("Borrow / reference", "Lending a value without giving it away.", "A pointer type &T or &mut T, checked so that it never outlives its referent.", "summarize(&orders)."),
    g("Shared reference &T", "A read-only loan; many can exist at once.", "An immutable, Copy pointer; while any exist, the value cannot be mutated (except through interior mutability, Module 6).", "for o in &orders."),
    g("Mutable reference &mut T", "The only key: one writer, no readers.", "An exclusive pointer; no other reference to the value may be used while it is alive.", "dedupe(&mut orders)."),
    g("Borrow checker", "The part of the compiler that checks the ownership and borrowing rules.", "A static analysis in rustc over the MIR that computes the region each borrow is live and rejects conflicting accesses.", "E0382, E0499, E0502, E0505."),
    g("Non-lexical lifetimes (NLL)", "A borrow ends at its last use, not at the closing brace.", "Since the 2018 edition, borrow regions are computed from the control-flow graph rather than lexical scopes.", "removed = dedupe(&mut orders); then orders is readable at once."),
    g("Lifetime", "How long a reference is valid.", "A region annotation such as 'a relating the validity of references; usually inferred (elided).", "summarize<'a>(&'a [Order]) -> HashMap<&'a str, i64>."),
    g("Scope", "The block in which a variable is alive.", "The lexical region between a binding and the end of its enclosing block.", "archive's parameter is in scope until archive's closing brace."),
    g("Drop", "Freeing a value when its owner is done with it.", "The Drop trait's fn drop(&mut self), run automatically at scope end in reverse declaration order; RAII.", "Vec drops each Order, then frees its buffer."),
    g("Stack", "Fast, fixed-size memory for a function's local values.", "Per-thread LIFO memory; frames are pushed on call and popped on return; sizes known at compile time.", "orders' 24-byte header in main's frame."),
    g("Heap", "Flexible memory for data whose size is known only at run time.", "Memory obtained from an allocator; in safe Rust, owned by a type such as Box, Vec or String that frees it on drop.", "The 84 MB Vec buffer."),
    g("Vec<T>", "A growable list stored on the heap.", "A (ptr, len, cap) triple owning a contiguous heap buffer of cap × size_of::<T>() bytes; amortised O(1) push.", "Vec<Order> with cap 2,097,152."),
    g("String vs &str", "Owned growable text vs borrowed text.", "String owns UTF-8 bytes on the heap (ptr, len, cap); &str is a (ptr, len) view into UTF-8 bytes owned elsewhere.", "country: String; path: &str."),
    g("Slice &[T]", "A borrowed view of part or all of a sequence.", "A fat pointer (ptr, len) to contiguous Ts; &Vec<T> coerces to it.", "fn summarize(orders: &[Order])."),
    g("Use after free", "Reading memory after it was freed.", "Undefined behaviour in C and C++; impossible in safe Rust because references cannot outlive their referent.", "What E0382 and E0505 prevent.")
  ];

  M.flashcards = [
    { q: "The three ownership rules?", a: "One owner per value; one owner at a time (ownership can move); value dropped when the owner goes out of scope." },
    { q: "The borrowing rule?", a: "Any number of &T, or exactly one &mut T, never both; and no reference outlives its value." },
    { q: "What does moving a Vec copy?", a: "Its 24-byte header (ptr, len, cap). The heap buffer stays put." },
    { q: "Which types are Copy?", a: "Integers, floats, bool, char, &T, and tuples or arrays of Copy types. Not String, Vec or &mut T." },
    { q: "size_of Vec<T>, &[T], &T on 64-bit?", a: "24, 16 and 8 bytes." },
    { q: "When is a value dropped?", a: "When its owner goes out of scope, in reverse order of declaration. Or earlier with drop(x)." },
    { q: "for o in v vs for o in &v?", a: "The first consumes v (into_iter). The second borrows it; o is &T." },
    { q: "E0382?", a: "Borrow of moved value: you used a name after its value moved away." },
    { q: "E0502?", a: "Cannot borrow as mutable because it is also borrowed as immutable: a & borrow is still in use when a &mut starts." },
    { q: "E0505?", a: "Cannot move out of a value because it is borrowed: a reference into it is still used later." },
    { q: "Parameter types: read, change, consume?", a: "&T or &[T] / &str; &mut T; T by value." },
    { q: "Why can't String be Copy?", a: "Two bitwise copies would own the same heap buffer, and both would free it: double free." }
  ];

  M.summary = [
    "Rust frees memory without a garbage collector: every value has one owner and is dropped at the end of the owner's scope, at a line the compiler knows.",
    "A Vec or String is a 24-byte header (pointer, length, capacity) plus a heap buffer. Ownership forms a tree: Vec owns Orders, each Order owns its String.",
    "Assigning, passing or returning a non-Copy value moves it: the header is copied, the heap data is not, and the old name can no longer be used.",
    "Copy types (integers, floats, bool, char, &T) are duplicated instead. Clone is the explicit deep copy, and you pay for it.",
    "Borrowing: many & readers or one &mut writer, never both. Borrows end at their last use.",
    "Signatures document ownership: &[T] to read, &mut Vec<T> to change, Vec<T> to consume.",
    "The compiler stops use-after-move (E0382), read-while-mutate (E0502) and move-while-borrowed (E0505) before the program runs.",
    "Cloning to silence the compiler compiles, but doubles memory and time; in Lab 1, 2 M rows went from about 140 MB to about 280 MB."
  ];

  M.cheatsheet = [
    "let b = a;  // String, Vec: MOVE (a unusable)   i64, f64, bool, char, &T: COPY",
    "f(x)        // takes ownership     f(&x)  // shared borrow     f(&mut x)  // exclusive borrow",
    "fn read(v: &[T])   fn change(v: &mut Vec<T>)   fn consume(v: Vec<T>)   fn label(s: &str)",
    "Many &T  OR  one &mut T.  Never both.  No reference outlives its value.",
    "Borrow ends at last use (NLL), not at }",
    "for x in &v (borrow)   for x in &mut v (change items)   for x in v (consume)",
    "size_of: Vec<T> 24 · String 24 · &[T] 16 · &str 16 · &T 8 bytes (64-bit)",
    "Drop: at end of scope, reverse declaration order; drop(x) to free early",
    "E0382 use after move → borrow, reorder, or use the return value",
    "E0502 / E0499 borrow conflict → copy the small value out, or reorder",
    "E0505 move while borrowed → finish using the borrow first, or make the result owned",
    "Clone last, not first. cargo clippy flags redundant clones."
  ];

  M.checklist = [
    { kind: "Explain", text: "the three ownership rules and the borrowing rule, with the orders Vec as the example" },
    { kind: "Explain", text: "what a move copies and what it does not, using the stack header and heap buffer picture" },
    { kind: "Explain", text: "why holding &v[0] across v.push() is rejected, and what it would do in C++" },
    { kind: "Do", text: "choose T, &T or &mut T for a function from what it needs to do" },
    { kind: "Do", text: "build and run the Lab 1 orders CLI and read its size_of and timing output" },
    { kind: "Debug", text: "fix E0382, E0502, E0505 and E0507 without cloning the big collection" }
  ];

  M.teachBack = "In chat, explain in your own words: in the healthy flow, who owns the orders at steps 4, 5, 7 and 10, and on which exact line is the memory freed? Then, from the 'Read while mutating' replay, why would let first = &orders[0] become dangerous after orders.push(), even though first never changes?";

  M.whatChanged = "What changed: one 2-million-row Vec was created, lent out twice and handed over once, then freed at an exact line, with one copy of the data at peak and no garbage collector. Moves copied 24 bytes, borrows copied a pointer, and the compiler refused three bugs (use after move, read while mutating, move while borrowed) that in C would compile and fail later.";

  M.progressNote = "PROGRESS NOTE · Rust course\nDone: Module 1 (ownership, moves, Copy vs Clone, & and &mut, drop, stack vs heap, E0382 / E0502 / E0505)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy Lab 1 output: load [__] ms · dedupe [__] ms · clone [__] ms · archive [__] ms\nMy B errors: move.rs [code] · borrow.rs [code]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Structs, enums and pattern matching",
    text: "We model the order properly. country: String becomes a 1-byte enum Country (and you will measure the memory drop from about 140 MB), a missing discount becomes Option<i64> instead of a null, and match makes the compiler check that every case is handled. The scene follows one CSV row being parsed into a typed Order, with a What-breaks replay for an unhandled new country code.",
    how: "Run Lab 1, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };
})();
