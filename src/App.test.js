import { render, screen } from '@testing-library/react';
import App from './App';

test('renders auth gate', () => {
  render(<App />);
  expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
});
