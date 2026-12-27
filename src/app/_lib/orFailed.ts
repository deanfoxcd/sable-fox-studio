import { unstable_rethrow } from 'next/navigation';

// For calling a server action from a form: the request itself can fail,
// e.g. when the visitor is offline
export async function orFailed<T>(
  action: () => Promise<T>
): Promise<T | 'failed'> {
  try {
    return await action();
  } catch (error) {
    // An action redirects by throwing, so let that through
    unstable_rethrow(error);
    return 'failed';
  }
}
