-- CourtCrowd: let logged-in players read their own check-ins.
-- Paste into Supabase → SQL Editor → New query → Run. (Run it once, after 0001.)
--
-- Why: newer Supabase projects don't give the app access to new tables
-- automatically, so the app got "permission denied" (403) when asking
-- "am I checked in?". This grants READ access only. The security rule from
-- 0001 still limits each player to their OWN rows, and there is still no way
-- to add or change rows except through check_in() / check_out().

grant select on public.check_ins to authenticated;
