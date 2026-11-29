import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Gauge } from 'lucide-react';
import { Navbar } from './Navbar';
import {
  TEL_LANDLINE_LINK,
  PHONE_LANDLINE,
  SHOP_LABEL,
  SHOP_URL,
} from '@/lib/constants';
import type { ServiceCategories } from '@/types/service';
import userEvent from '@testing-library/user-event';

// Use mock services to show
const mockCategories: ServiceCategories = {
  'Remap / Tuning': [
    {
      slug: 'stage-1-tuning',
      title: 'Stage 1 Tuning',
      category: 'Remap / Tuning',
      shortDescription: 'Performance remapping',
      icon: Gauge,
      popular: true,
    },
  ],
};

describe('Navbar', () => {
  it('Renders the logo linking home', () => {
    render(<Navbar categories={mockCategories} />);
    expect(screen.getByRole('link', { name: /logo/i })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('Renders the Services trigger', () => {
    render(<Navbar categories={mockCategories} />);
    expect(
      screen.getByRole('button', { name: 'Services' }),
    ).toBeInTheDocument();
  });

  it('Renders the About link', () => {
    render(<Navbar categories={mockCategories} />);
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/about',
    );
  });

  it('Renders Shop as a same-tab link to the shop after About in the Main nav', () => {
    render(<Navbar categories={mockCategories} />);
    const mainNav = within(screen.getByRole('navigation', { name: 'Main' }));

    const shop = mainNav.getByRole('link', { name: SHOP_LABEL });
    const about = mainNav.getByRole('link', { name: 'About' });

    expect(shop).toHaveAttribute('href', SHOP_URL);
    expect(shop).not.toHaveAttribute('target');
    // Shop follows About in the DOM, so it follows it on screen and in tab order
    expect(about.compareDocumentPosition(shop)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('Renders the CTA with the phone number and correct href', () => {
    render(<Navbar categories={mockCategories} />);
    const cta = screen.getByRole('link', {
      name: new RegExp(`Get a Quote.*${PHONE_LANDLINE}`),
    });
    expect(cta).toHaveAttribute('href', TEL_LANDLINE_LINK);
  });

  it('Renders the mobile menu button', () => {
    render(<Navbar categories={mockCategories} />);
    expect(
      screen.getByRole('button', { name: 'Open menu' }),
    ).toBeInTheDocument();
  });

  it('Passes serializable category data through to MobileMenu', async () => {
    const user = userEvent.setup();
    render(<Navbar categories={mockCategories} />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    // Restrict query to mobile panel
    const mobileNav = within(
      screen.getByRole('navigation', { name: 'Mobile' }),
    );

    expect(mobileNav.getByText('Remap / Tuning')).toBeInTheDocument();
    expect(
      mobileNav.getByRole('link', { name: 'Stage 1 Tuning' }),
    ).toHaveAttribute('href', '/services/stage-1-tuning');
  });
});
