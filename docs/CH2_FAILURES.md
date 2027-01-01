# Chapter 2 failures

This is a **report-only log, not a publish gate**. Entries here never block publishing by themselves. The release gate decides whether Chapter 2 checks run and block according to `docs/RELEASE_CHECKLIST.md` section 3.4a.

| Date | Check | Location | Failure | Status |
|---|---|---|---|---|
| 2027-01-01 | room_snapshot_check door `lk_depot` | Chapter 2 depot | After exiting, the interior SAFE ROOM plaque (`i.lplaq.dpsafe`) remains visible in the overworld. | Open; observed on main `fccca780` |
