# PanelAttack Implementation Roadmap

## Current Direction

The next implementation work should harden Phase 1 before adding Firestore. The board rules, request flow, undo behavior, and import/export format are the domain contract. Once those are stable and tested, Firebase can be added behind service boundaries without rewriting the UI.

## Near-Term Order

1. Keep extracting pure game rules from React state.
2. Add tests for every board operation that changes ownership, reveal state, score, or requests.
3. Split local persistence and future remote persistence behind service modules.
4. Replace mock room credentials with explicit local room settings.
5. Add seeded board generation so a board can be reproduced from the same panel set, size, and seed.
6. Add the Firestore data shape only after the local rule engine is reliable.

## Backend Boundary To Preserve

- UI reads view state from hooks/context.
- UI calls command functions such as `submitRequest`, `approveRequest`, `manualAcquire`, and `undoLast`.
- Commands delegate rule calculation to pure logic modules.
- Persistence is handled by services, currently LocalStorage and later Firestore/API.

## MVP Completion Target

The first production-facing milestone is not full real-time play. It is a reliable local GM-led game loop:

- Room creation
- Team and player setup
- Panel input
- Board generation
- GM manual acquisition
- Surrounding 8-panel reveal
- Capture flipping
- Score update
- Log
- Undo

Player requests and real-time approval can follow after this loop is stable.

## First Online Milestone

The first online milestone should prove the lowest-risk real-time path:

1. GM changes the board.
2. `publicState/current` is updated.
3. Player screens receive the updated board in real time.

At this point, player requests can still be manual or partially mocked. The first data to sync should be:

- `publicState/current`
- `revealedPanelDetails`
- public events

## Decisions To Keep Open

- Tie-break rules
- Concrete bonus effects
- Initial reveal rule and seed strategy
- Penalty severity and effects
- Whether user PINs are included in the first online version
- GM key reset/reissue behavior
- Room archive/delete behavior
- Discord Bot scope
- Whether evidence images are stored in PanelAttack or only linked from Discord

## Framework Choices To Revisit

The current prototype intentionally uses plain CSS, a small custom router, and React Context. The overview document lists Tailwind CSS, React Router, and Zustand as likely production choices. Decide whether to migrate before the screen count and state surface grow further.
