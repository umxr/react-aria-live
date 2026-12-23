---
'@umxr/react-aria-live': patch
---

Fix the test utilities in `@umxr/react-aria-live/test`. Nothing recorded the announcements, so `getAnnouncements()` and the other helpers returned an empty result in every earlier release. They now report each message that goes through `announce()`, `<Announce>` or `useLiveRegion()`. The README example now includes the provider that it needs.
