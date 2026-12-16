import { render, screen } from '@testing-library/react';
import { ProjectLinks } from './ProjectLinks';
import { NEW_ISSUE_URL, REPOSITORY_URL } from '../../config/project';

describe('ProjectLinks', () => {
  it('links to the real repository and issue tracker, opening in a new tab', () => {
    render(<ProjectLinks />);

    const source = screen.getByRole('link', { name: /^Source code\s*\(opens in a new tab\)$/ });
    const issue = screen.getByRole('link', { name: /^Report an issue\s*\(opens in a new tab\)$/ });
    expect(source).toHaveAttribute('href', REPOSITORY_URL);
    expect(issue).toHaveAttribute('href', NEW_ISSUE_URL);
    for (const link of [source, issue]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noreferrer');
    }
  });
});
