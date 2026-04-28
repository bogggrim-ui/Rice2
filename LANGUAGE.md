# Architectural Language

## Glossary

- **Module**: Anything with an interface and an implementation (function, class, package, slice).
- **Interface**: Everything a caller must know to use the module: types, invariants, error modes, ordering, config.
- **Implementation**: The code inside a module.
- **Depth**: Leverage at the interface: a lot of behaviour behind a small interface. **Deep** = high leverage. **Shallow** = interface nearly as complex as the implementation.
- **Seam**: Where an interface lives; a place behaviour can be altered without editing in place (e.g., dependency injection).
- **Adapter**: A concrete implementation satisfying an interface at a seam.
- **Leverage**: What callers get from depth (high impact for low interface complexity).
- **Locality**: What maintainers get from depth: change, bugs, and knowledge concentrated in one place.

## Core Principles

- **The interface is the test surface**: Tests should focus on the module's public interface, not its internals.
- **One adapter = hypothetical seam. Two adapters = real seam**: Only create interfaces where you actually need multiple implementations or strict decoupling for tests.
- **Delete pass-throughs**: If a module just forwards calls without adding value (shallow), consider merging or deleting it.
- **Favour Depth**: Aim for modules that handle complex tasks (like "Fulfillment") through a single, simple command.
