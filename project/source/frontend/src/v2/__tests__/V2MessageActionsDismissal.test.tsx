import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import V2MessageActions from '../components/V2MessageActions';
import type { V2Message } from '../hooks/useV2PodDetail';

const message = { id: '17', content: 'Disposable reaction target' } as V2Message;
function Fixture({ react }: { react: (emoji: string, mine: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return <><V2MessageActions message={message} author="QA" canInteract pickerOpen={open} reactions={[]} onTogglePicker={() => setOpen(x => !x)} onToggleReaction={react} /><input aria-label="Outside input" /></>;
}

test('Escape dismisses the reaction picker without reacting and restores its trigger focus', () => {
  const react = jest.fn(); render(<Fixture react={react} />);
  const trigger = screen.getByRole('button', { name: 'Add reaction' });
  trigger.focus(); fireEvent.click(trigger); expect(screen.getByRole('menu')).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus(); expect(react).not.toHaveBeenCalled();
  fireEvent.click(trigger); expect(screen.getByRole('menu')).toBeInTheDocument();
});

test('outside pointer dismisses the reaction picker without stealing input focus or reacting', () => {
  const react = jest.fn(); render(<Fixture react={react} />);
  fireEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
  const outside = screen.getByRole('textbox', { name: 'Outside input' });
  fireEvent.pointerDown(outside); outside.focus();
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  expect(outside).toHaveFocus(); expect(react).not.toHaveBeenCalled();
});
