-- Optional: nobody can add balance through the browser any more (the Deposit page no longer calls it).
-- Balances then change only by betting/winning, or by you from the SQL Editor.
revoke execute on function public.pg_top_up() from authenticated, anon, public;
