import { unstable_rethrow } from 'next/navigation';
import { useOptimistic, useState, useTransition } from 'react';

// Runs a server action from a form or a button and holds what came of it: a
// result code or a message, whichever the caller shows. `lost` is the outcome
// when the request itself fails, e.g. when the visitor is offline. The action
// may still have gone through by then.
export function useAction<Outcome>(lost: Outcome) {
  const [result, setResult] = useState<{ outcome: Outcome } | null>(null);
  // The last run's result, hidden during the next one. Plain state would only
  // change once the action is over when a form calls `run`. Hiding by `pending`
  // would hold back a new result, as React keeps that true until every action
  // on the page is over.
  const [stale, setStale] = useOptimistic<typeof result>(null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<Outcome>) =>
    startTransition(async () => {
      setStale(result);
      try {
        setResult({ outcome: await action() });
      } catch (error) {
        // An action redirects by throwing, so let that through
        unstable_rethrow(error);
        setResult({ outcome: lost });
      }
    });

  const outcome = result && result !== stale ? result.outcome : null;
  return { outcome, pending, run };
}
