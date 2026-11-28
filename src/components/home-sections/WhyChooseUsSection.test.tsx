import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  WhyChooseUsSection,
  sectionHeading,
  sectionSubheading,
  whyChooseUsItems,
} from './WhyChooseUsSection';

// A value other than 15, so the test fails unless the text is built from the constant
vi.mock('@/lib/constants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/constants')>()),
  YEARS_EXPERIENCE: 99,
}));

describe('WhyChooseUsSection', () => {
  it('Quotes the shared years of experience', () => {
    expect(sectionSubheading).toContain('99 years');
    const experience = whyChooseUsItems.find(({ id }) => id === 'experience');
    expect(experience?.title).toBe('99+ Years of Experience');
    expect(experience?.description).toContain('Over 99 years');
  });

  it('Renders the section heading and subheading', () => {
    render(<WhyChooseUsSection />);
    expect(
      screen.getByRole('heading', { name: sectionHeading }),
    ).toBeInTheDocument();
    expect(screen.getByText(sectionSubheading)).toBeInTheDocument();
  });

  it('Renders every USP item title', () => {
    render(<WhyChooseUsSection />);
    whyChooseUsItems.forEach(({ title }) => {
      expect(screen.getByText(title)).toBeInTheDocument();
    });
  });

  it('Renders every USP item description', () => {
    render(<WhyChooseUsSection />);
    whyChooseUsItems.forEach(({ description }) => {
      expect(screen.getByText(description)).toBeInTheDocument();
    });
  });

  it('Renders one decorative icon per item', () => {
    const { container } = render(<WhyChooseUsSection />);
    const icons = container.querySelectorAll('svg[aria-hidden="true"]');
    expect(icons).toHaveLength(whyChooseUsItems.length);
  });

  // The cards do nothing when activated, so they must not be tab stops
  it('Makes no item a tab stop', async () => {
    const user = userEvent.setup();
    render(<WhyChooseUsSection />);

    await user.tab();

    expect(document.body).toHaveFocus();
  });

  it('Gives every item a level-3 title', () => {
    render(<WhyChooseUsSection />);
    whyChooseUsItems.forEach(({ title }) => {
      expect(
        screen.getByRole('heading', { level: 3, name: title }),
      ).toBeInTheDocument();
    });
  });

  it('Renders the items as one list', () => {
    render(<WhyChooseUsSection />);
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(
      whyChooseUsItems.length,
    );
  });
});
