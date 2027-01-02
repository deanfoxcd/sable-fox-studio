// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { redirect } from 'next/navigation';
import { Component, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useAction } from './useAction';

const action = vi.fn<() => Promise<string>>();

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function Harness() {
  const { outcome, pending, run } = useAction('lost');
  return (
    <>
      <button onClick={() => run(action)}>Button</button>
      <form action={() => run(action)}>
        <input
          aria-label='Uncontrolled'
          name='text'
        />
        <button type='submit'>Form</button>
      </form>
      <p role='status'>
        {pending && 'pending'}
        {outcome}
      </p>
    </>
  );
}

// Stands in for Next's redirect boundary and for error.tsx
class Boundary extends Component<{ children: ReactNode }> {
  state = { caught: '' };
  static getDerivedStateFromError(error: { digest?: string }) {
    return { caught: error.digest ?? 'no digest' };
  }
  render() {
    return this.state.caught || this.props.children;
  }
}

const status = () => screen.getByRole('status').textContent;
const click = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });

// Both ways of starting an action behave the same
describe.each(['Button', 'Form'])('useAction from a %s', (name) => {
  it('is pending until the action answers, then gives its outcome', async () => {
    let answer!: (outcome: string) => void;
    action.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    render(<Harness />);
    expect(status()).toBe('');

    await click(name);
    expect(status()).toBe('pending');

    await act(async () => answer('saved'));
    expect(status()).toBe('saved');
  });

  it('gives the lost outcome when the request never arrives', async () => {
    action.mockRejectedValue(new Error('offline'));
    render(<Harness />);
    await click(name);

    expect(status()).toBe('lost');
  });

  it('hides the last outcome while running again', async () => {
    action.mockResolvedValueOnce('first');
    render(<Harness />);
    await click(name);
    expect(status()).toBe('first');

    let answer!: (outcome: string) => void;
    action.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await click(name);
    expect(status()).toBe('pending');

    await act(async () => answer('second'));
    expect(status()).toBe('second');
  });

  it('lets a redirect through', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    action.mockImplementation(async () => redirect('/login'));
    const { container } = render(
      <Boundary>
        <Harness />
      </Boundary>
    );
    await click(name);

    expect(container.textContent).toContain('NEXT_REDIRECT');
    expect(container.textContent).toContain('/login');
  });
});

it('resets a form only once the action has answered', async () => {
  let answer!: (outcome: string) => void;
  action.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  render(<Harness />);
  const field = screen.getByLabelText<HTMLInputElement>('Uncontrolled');
  fireEvent.change(field, { target: { value: 'typed' } });

  await click('Form');
  expect(field.value).toBe('typed');
  await act(async () => answer('saved'));
  expect(field.value).toBe('');
});

it('gives its outcome while another action is still running', async () => {
  let answerOther!: (outcome: string) => void;
  action
    .mockReturnValueOnce(new Promise((resolve) => (answerOther = resolve)))
    .mockResolvedValueOnce('saved');
  render(
    <>
      <Harness />
      <Harness />
    </>
  );
  const [other, own] = screen.getAllByRole('button', { name: 'Button' });
  await act(async () => {
    fireEvent.click(other);
  });
  await act(async () => {
    fireEvent.click(own);
  });

  expect(screen.getAllByRole('status')[1].textContent).toContain('saved');
  await act(async () => answerOther('done'));
  expect(
    screen.getAllByRole('status').map((element) => element.textContent)
  ).toEqual(['done', 'saved']);
});
