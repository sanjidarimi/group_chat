# Tasks: Shared Message Input Validation

- [x] T1 - Export shared `messageContentSchema` and `createMessageSchema` in `src/app/modules/message/message.validation.ts` and verify
  - Completion: `messageContentSchema`, `createMessageSchema`, and `sendMessagePayloadSchema` share the 1–1000 char trimmed validation rule, and `npm run check` passes.
