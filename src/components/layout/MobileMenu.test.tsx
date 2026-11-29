import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { MobileMenu, type MobileMenuCategories } from './MobileMenu';
import {
  TEL_LANDLINE_LINK,
  PHONE_LANDLINE,
  SHOP_LABEL,
  SHOP_URL,
} from '@/lib/constants';

const mockCategories: MobileMenuCategories = {
  'Remap / Tuning': [{ slug: 'stage-1-tuning', title: 'Stage 1 Tuning' }],
  'Auto Security': [
    { slug: 'ghost-immobiliser-ii', title: 'Ghost Immobiliser II' },
  ],
};

// jsdom cannot navigate, so stop link clicks before it logs "Not implemented"
function blockNavigation(event: Event) {
  event.preventDefault();
}

describe('MobileMenu', () => {
  afterEach(() => {
    document.removeEventListener('click', blockNavigation);
  });

  it('Renders closed by default', () => {
    render(<MobileMenu categories={mockCategories} />);

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Marks the panel inert while closed', () => {
    render(<MobileMenu categories={mockCategories} />);

    expect(document.getElementById('mobile-menu-panel')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('Opens on trigger click and reveals top-level links', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
  });

  it('Renders Shop as a same-tab link to the shop after About', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    const shop = screen.getByRole('link', { name: SHOP_LABEL });
    const about = screen.getByRole('link', { name: 'About' });

    expect(shop).toHaveAttribute('href', SHOP_URL);
    expect(shop).not.toHaveAttribute('target');
    expect(about.compareDocumentPosition(shop)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('Closes when the Shop link is clicked', async () => {
    document.addEventListener('click', blockNavigation);
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(screen.getByRole('link', { name: SHOP_LABEL }));

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Renders every category as an accordion summary', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(screen.getByText('Remap / Tuning')).toBeInTheDocument();
    expect(screen.getByText('Auto Security')).toBeInTheDocument();
  });

  it('Renders each service as a link to its slug', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(
      screen.getByRole('link', { name: 'Stage 1 Tuning' }),
    ).toHaveAttribute('href', '/services/stage-1-tuning');
    expect(
      screen.getByRole('link', { name: 'Ghost Immobiliser II' }),
    ).toHaveAttribute('href', '/services/ghost-immobiliser-ii');
  });

  it('Closes when a top-level link is clicked', async () => {
    document.addEventListener('click', blockNavigation);
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(screen.getByRole('link', { name: 'Home' }));

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Closes when a service link is clicked', async () => {
    document.addEventListener('click', blockNavigation);
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(screen.getByRole('link', { name: 'Stage 1 Tuning' }));

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Closes when Escape is pressed', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Closes when the trigger is clicked again while open', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.click(screen.getByRole('button', { name: 'Close menu' }));

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Includes the phone CTA but no WhatsApp link', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(screen.getByText(/Get a Quote/i)).toBeInTheDocument();
    expect(screen.queryByText(/whatsapp/i)).not.toBeInTheDocument();
  });

  it('Dials the landline from the menu call button', async () => {
    const user = userEvent.setup();
    render(<MobileMenu categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    const cta = screen.getByRole('link', { name: /Get a Quote/i });
    expect(cta).toHaveAttribute('href', TEL_LANDLINE_LINK);
    expect(cta).toHaveTextContent(PHONE_LANDLINE);
  });
});
